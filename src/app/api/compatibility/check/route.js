import {
  evaluateCompatibility,
} from "@/lib/compatibility/engine";
import {
  getActiveCompatibilityRules,
  getCompatibilityProduct,
} from "@/lib/compatibility/queries";
import { getWorkflowForCategory, sanitiseDeviceSpecs } from "@/lib/compatibility/workflows";
import { evaluateSmartHomeCompatibility, getSmartHomeWorkflow } from "@/lib/compatibility/smart-home";
import { getSanityDirectoryProfile } from "@/lib/directory/profile";
import { compatibilityCheckSchema } from "@/lib/compatibility/validation";
import { getCategoryById, getProductTypeById } from "@/lib/products/queries";
import { IS_NAS_SITE } from "@/lib/site-config";
import { evaluateNasStorageCompatibility, getNasStorageWorkflow } from "@/lib/compatibility/nas-storage";
import { getNasCompatibilityProductBySlug } from "@/lib/nas/catalogue";

/**
 * Compatibility check (Phase 6; COMPATIBILITY_ENGINE.md §3).
 *
 * POST { productSlug, deviceSpecs } → { ok, result } (or
 * { ok: false, error }). The handler loads the data — the
 * product's verified specs and the active rule versions — and
 * passes it to the pure engine. Nothing is written to the
 * database and no personal data is stored: the device specs in
 * the request are specification values only, and they are
 * discarded after the check. A shareable link carries the same
 * inputs as query params on /compatibility, so a result can be
 * reproduced without any stored row.
 *
 * Device specs are sanitised against the workflow for the
 * product's category before evaluation: a value that is not one
 * of the field's options, or a number outside the field's range,
 * is dropped, so a bad value degrades to Unknown rather than a
 * wrong verdict.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Request body must be JSON." },
      { status: 400 },
    );
  }
  const parsed = compatibilityCheckSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Please check the product and your answers." },
      { status: 400 },
    );
  }

  const { productSlug, deviceSpecs } = parsed.data;
  // Detailed profiles use the selected site's per-type rules.
  // Sanity directory reads are site-section filtered, so a Smart
  // Home profile cannot be evaluated on NAS or vice versa.
  const profile = await getSanityDirectoryProfile("product", productSlug).catch(() => null);
  if (profile) {
    const workflow = IS_NAS_SITE
      ? getNasStorageWorkflow(profile.productTypeSlug)
      : getSmartHomeWorkflow(profile.productTypeSlug);
    const clean = sanitiseDeviceSpecs(deviceSpecs, workflow);
    const result = IS_NAS_SITE
      ? evaluateNasStorageCompatibility(profile, clean)
      : evaluateSmartHomeCompatibility(profile, clean);
    return Response.json({ ok: true, result });
  }
  if (IS_NAS_SITE) {
    const seed = getNasCompatibilityProductBySlug(productSlug);
    if (seed) {
      const workflow = getNasStorageWorkflow(seed.productTypeSlug);
      const result = evaluateNasStorageCompatibility(seed, sanitiseDeviceSpecs(deviceSpecs, workflow));
      return Response.json({ ok: true, result });
    }
  }
  let loaded;
  try {
    loaded = await getCompatibilityProduct(productSlug);
  } catch (error) {
    console.error("compatibility check product lookup failed:", error);
    return Response.json(
      { ok: false, error: "Could not load that product." },
      { status: 500 },
    );
  }
  if (!loaded) {
    return Response.json(
      { ok: false, error: "Product not found." },
      { status: 404 },
    );
  }
  const { product, productSpecs } = loaded;

  if (IS_NAS_SITE) {
    const productType = await getProductTypeById(product.product_type_id).catch(() => null);
    const productTypeSlug = productType?.slug ?? "nas-device";
    const workflow = getNasStorageWorkflow(productTypeSlug);
    const specs = {};
    for (const [key, entry] of productSpecs.entries()) {
      if (entry?.is_verified) specs[key] = entry.value;
    }
    const result = evaluateNasStorageCompatibility(
      { ...product, productTypeSlug, categorySlug: "nas-storage", specs },
      sanitiseDeviceSpecs(deviceSpecs, workflow),
    );
    return Response.json({ ok: true, result });
  }

  let rules;
  try {
    rules = await getActiveCompatibilityRules();
  } catch (error) {
    console.error("compatibility check rules lookup failed:", error);
    return Response.json(
      { ok: false, error: "Could not load the compatibility rules." },
      { status: 500 },
    );
  }

  // Sanitise the device specs against the workflow for this
  // product's category: only fields the workflow asks for, only
  // values the field allows.
  const category = await getCategoryById(product.category_id);
  const workflow = category
    ? getWorkflowForCategory(category.slug)
    : null;
  const cleanSpecs = sanitiseDeviceSpecs(deviceSpecs, workflow);

  const result = evaluateCompatibility({
    product,
    productSpecs,
    deviceSpecs: cleanSpecs,
    rules,
  });
  return Response.json({ ok: true, result });
}

