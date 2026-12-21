/**
 * Server-side directory service: the API/page join point.
 *
 * Reads, in parallel where independent:
 * - Supabase published catalogue (existing queries; RLS-enforced)
 * - Sanity detailed profile by slug (published only; optional —
 *   an unconfigured/unreachable Sanity degrades to catalogue-only,
 *   never to invented editorial)
 * - Approved basic listing (migration 0019; absent table degrades
 *   to null so this code is safe before the migration is applied)
 * - Compatibility rules + verified specs for products
 *
 * No writes happen here. Discovery/staging writes belong to an
 * operator-run job using the service role, never to a public route.
 */
import {
  getBrandBySlug,
  getBrandProfileExtras,
  getProductSpecs,
  getProductSources,
  getPublishedProductBySlug,
  getPublishedProducts,
  getSpecDefinitions,
} from "../products/queries.js";
import {
  getActiveCompatibilityRules,
  getVerifiedProductSpecMap,
} from "../compatibility/queries.js";
import { evaluateCompatibility, rulesForProduct } from "../compatibility/engine.js";
import { getSanityClient } from "../sanity/client.js";
import { getSupabasePublicClient } from "../supabase/public.js";
import {
  compatibilitySummary,
  joinBrandDirectory,
  joinCategories,
  joinProductDirectory,
} from "./join.js";
import {
  buildBrandProfileQuery,
  buildCategoriesQuery,
  buildProductProfileQuery,
} from "./sanity-queries.js";
import { isValidSlug } from "./normalize.js";

async function fetchSanityProfile(builder, slug) {
  try {
    const { query, params } = builder(slug);
    return await getSanityClient().fetch(query, params);
  } catch {
    return null;
  }
}

async function fetchBasicListing(entityType, slug) {
  try {
    const supabase = getSupabasePublicClient();
    const { data, error } = await supabase
      .from("directory_basic_listings")
      .select(
        "entity_type, slug, name, brand_name, brand_slug, model, summary, " +
          "product_type_slug, ecosystems, countries, official_website_url, " +
          "sources, status, approved_at",
      )
      .eq("entity_type", entityType)
      .eq("slug", slug)
      .eq("status", "basic-approved")
      .maybeSingle();
    if (error || !data) return null;
    return {
      slug: data.slug,
      name: data.name,
      brandName: data.brand_name,
      brandSlug: data.brand_slug,
      model: data.model,
      summary: data.summary,
      productTypeSlug: data.product_type_slug,
      ecosystems: data.ecosystems ?? [],
      countries: data.countries ?? [],
      officialWebsiteUrl: data.official_website_url,
      sources: data.sources ?? [],
      status: data.status,
    };
  } catch {
    return null;
  }
}

export async function getDirectoryBrand(slug) {
  if (!isValidSlug(slug)) return null;
  const [supabaseBrand, extras, sanityProfile, basicListing] = await Promise.all([
    getBrandBySlug(slug).catch(() => null),
    getBrandProfileExtras(slug).catch(() => null),
    fetchSanityProfile(buildBrandProfileQuery, slug),
    fetchBasicListing("brand", slug),
  ]);
  const brand = supabaseBrand ? { ...supabaseBrand, ...(extras ?? {}) } : null;
  const products = brand
    ? await getPublishedProducts({ brandId: brand.id, limit: 100, sort: "name-asc" }).catch(() => [])
    : [];
  return joinBrandDirectory({
    supabaseBrand: brand,
    sanityProfile,
    basicListing,
    products: products.map((p) => ({
      name: p.name,
      model: p.model,
      slug: p.slug,
      href: `/products/${p.slug}`,
      verificationStatus: p.verification_status,
    })),
  });
}

export async function getDirectoryProduct(slug, { deviceSpecs = null } = {}) {
  if (!isValidSlug(slug)) return null;
  const [supabaseProduct, sanityProfile, basicListing] = await Promise.all([
    getPublishedProductBySlug(slug).catch(() => null),
    fetchSanityProfile(buildProductProfileQuery, slug),
    fetchBasicListing("product", slug),
  ]);
  if (!supabaseProduct && !sanityProfile && !basicListing) return null;

  let specs = [];
  let sources = [];
  let compatibility = compatibilitySummary({});
  if (supabaseProduct) {
    const [definitions, rows, productSources, rules, specMap] = await Promise.all([
      getSpecDefinitions(supabaseProduct.product_type_id).catch(() => []),
      getProductSpecs(supabaseProduct.id).catch(() => []),
      getProductSources(supabaseProduct.id).catch(() => []),
      getActiveCompatibilityRules().catch(() => []),
      getVerifiedProductSpecMap(supabaseProduct.id, supabaseProduct.product_type_id).catch(
        () => new Map(),
      ),
    ]);
    const definitionsById = new Map(definitions.map((d) => [d.id, d]));
    specs = rows
      .map((row) => {
        const definition = definitionsById.get(row.spec_definition_id);
        if (!definition) return null;
        return {
          key: definition.key,
          label: definition.label,
          area: definition.area,
          unit: definition.unit,
          value:
            row.value_display ??
            row.value_text ??
            row.value_number ??
            row.value_boolean ??
            row.value_json ??
            null,
          isVerified: row.is_verified === true,
        };
      })
      .filter(Boolean);
    sources = productSources;
    const applicableRules = rulesForProduct(rules, supabaseProduct);
    const verifiedSpecKeys = [...specMap.entries()]
      .filter(([, entry]) => entry.is_verified)
      .map(([key]) => key);
    compatibility =
      deviceSpecs && typeof deviceSpecs === "object"
        ? compatibilitySummary({
            evaluation: evaluateCompatibility({
              product: supabaseProduct,
              productSpecs: specMap,
              deviceSpecs,
              rules,
            }),
          })
        : compatibilitySummary({ applicableRules, verifiedSpecKeys });
  }

  return joinProductDirectory({
    supabaseProduct,
    sanityProfile,
    basicListing,
    specs,
    sources,
    compatibility,
  });
}

/**
 * Dynamic categories: Sanity smartHomeCategory documents merged
 * over the taxonomy seed. Publishing a category in Studio is the
 * whole act — it appears here and in /api/v1/categories with no
 * code change. Sanity unreachable degrades to the seed taxonomy.
 */
export async function getDirectoryCategories() {
  const { SMART_HOME_TYPES } = await import("../smart-home.js");
  let sanityCategories = [];
  try {
    const { query, params } = buildCategoriesQuery();
    sanityCategories = (await getSanityClient().fetch(query, params)) ?? [];
  } catch {
    sanityCategories = [];
  }
  return joinCategories({
    sanityCategories,
    fallbackTypes: SMART_HOME_TYPES,
  });
}
