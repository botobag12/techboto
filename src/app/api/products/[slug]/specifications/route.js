import {
  getProductSpecs,
  getPublishedProductBySlug,
  getSpecDefinitions,
} from "@/lib/products/queries";
import { formatSpecValues } from "@/lib/products/spec-values";
import { IS_NAS_SITE } from "@/lib/site-config";
import { NAS_SPEC_DEFINITIONS, getNasProductBySlug } from "@/lib/nas/catalogue";

/**
 * Product specifications for the compatibility showcase
 * (src/components/compatibility/SelectedProductShowcase.js).
 *
 * GET /api/products/[slug]/specifications →
 * { ok, product: { slug, name }, definitions, values }
 * (or { ok: false, error }). Read-only: the definitions for the
 * product's type and the product's stored specification rows,
 * formatted with formatSpecValues() — the same pair the product
 * page and the compare page load server-side. Only published
 * products are visible, by policy; nothing is written and no
 * personal data is involved. Route Handlers are not cached by
 * default, so this always reads live data.
 * @param {Request} _request
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<Response>}
 */
export async function GET(_request, { params }) {
  const { slug } = await params;

  let product;
  try {
    product = await getPublishedProductBySlug(slug).catch(() => null);
    if (!product && IS_NAS_SITE) {
      const seed = getNasProductBySlug(slug);
      if (seed) {
        return Response.json({
          ok: true,
          product: { slug: seed.slug, name: seed.displayName },
          definitions: NAS_SPEC_DEFINITIONS,
          values: seed.specDisplayValues,
          evidenceTier: seed.evidenceTier,
          evidenceLabel: seed.evidenceLabel,
          verificationStatus: seed.verificationStatus,
          revalidationPending: true,
        });
      }
    }
  } catch (error) {
    console.error("product specifications product lookup failed:", error);
    return Response.json(
      { ok: false, error: "Specifications could not be loaded." },
      { status: 500 },
    );
  }
  if (!product) {
    return Response.json(
      { ok: false, error: "Product not found." },
      { status: 404 },
    );
  }

  let definitions;
  let specRows;
  try {
    [definitions, specRows] = await Promise.all([
      getSpecDefinitions(product.product_type_id),
      getProductSpecs(product.id),
    ]);
  } catch (error) {
    console.error("product specifications lookup failed:", error);
    return Response.json(
      { ok: false, error: "Specifications could not be loaded." },
      { status: 500 },
    );
  }

  return Response.json({
    ok: true,
    product: { slug: product.slug, name: product.name },
    definitions,
    values: formatSpecValues(definitions, specRows),
  });
}
