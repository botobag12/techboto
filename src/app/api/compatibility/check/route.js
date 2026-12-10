import {
  evaluateCompatibility,
} from "@/lib/compatibility/engine";
import {
  getActiveCompatibilityRules,
  getCompatibilityProduct,
} from "@/lib/compatibility/queries";
import { getWorkflowForCategory } from "@/lib/compatibility/workflows";
import { compatibilityCheckSchema } from "@/lib/compatibility/validation";
import { getCategoryById } from "@/lib/products/queries";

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

/**
 * Keep only the device values the workflow asks for, and only
 * values the field allows. Anything else is dropped — the engine
 * then reports that feature as Unknown rather than guessing.
 * @param {Record<string, unknown>} deviceSpecs
 * @param {import("@/lib/compatibility/workflows").CategoryWorkflow|null} workflow
 * @returns {Record<string, unknown>}
 */
function sanitiseDeviceSpecs(deviceSpecs, workflow) {
  if (!workflow) return {};
  const clean = {};
  for (const field of workflow.fields) {
    const value = deviceSpecs[field.key];
    if (value === undefined || value === null || value === "") continue;
    switch (field.type) {
      case "select": {
        if (typeof value === "string" && field.options?.includes(value)) {
          clean[field.key] = value;
        }
        break;
      }
      case "multiselect": {
        if (Array.isArray(value)) {
          const valid = value.filter(
            (item) =>
              typeof item === "string" && field.options?.includes(item),
          );
          if (valid.length > 0) clean[field.key] = valid;
        }
        break;
      }
      case "number": {
        if (typeof value === "number" && Number.isFinite(value)) {
          if (field.min !== undefined && value < field.min) break;
          if (field.max !== undefined && value > field.max) break;
          clean[field.key] = value;
        }
        break;
      }
      case "boolean": {
        if (typeof value === "boolean") clean[field.key] = value;
        break;
      }
      default:
        break;
    }
  }
  return clean;
}
