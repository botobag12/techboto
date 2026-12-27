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
  getBrandsBySlugs,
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
  buildBrandProfilesQuery,
  buildCategoriesQuery,
  buildProductProfileQuery,
  buildProductProfileSummariesQuery,
} from "./sanity-queries.js";
import { isValidSlug } from "./normalize.js";
import { sanityBrandLogo } from "../sanity/images.js";
import { SITE, getSiteConfig } from "../site-config.js";
import { getNasBrandBySlug, getNasProductBySlug, getNasProductsByBrand } from "../nas/catalogue.js";

async function fetchSanityProfile(builder, slug) {
  try {
    const { query, params } = builder(slug);
    return await getSanityClient().fetch(query, params);
  } catch {
    return null;
  }
}

const BASIC_LISTING_COLUMNS =
  "entity_type, slug, name, brand_name, brand_slug, model, summary, " +
  "product_type_slug, ecosystems, countries, official_website_url, " +
  "sources, status, approved_at";

function safeHttpUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function textList(value) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : [];
}

/**
 * Public shape of one human-approved basic listing (Menu Atlas
 * model): explicitly labelled, source-labelled, never indexable,
 * never in the sitemap, and linked at its /basic/ URL so it can
 * never be mistaken for — or compete with — a detailed profile.
 * Returns null for a row that is not a usable approved listing.
 * @param {object} row directory_basic_listings row (snake_case)
 * @returns {object|null}
 */
export function basicListingSummary(row) {
  const entityType = row?.entity_type;
  if (entityType !== "brand" && entityType !== "product") return null;
  if (row.status !== "basic-approved") return null;
  if (!isValidSlug(row.slug) || typeof row.name !== "string" || !row.name.trim()) return null;
  const sources = (Array.isArray(row.sources) ? row.sources : [])
    .map((source) => {
      const url = safeHttpUrl(source?.url ?? source?.sourceUrl);
      if (!url) return null;
      return {
        title: typeof source.title === "string" && source.title.trim() ? source.title.trim() : null,
        url,
        official: source.official === true || source.source_type === "official",
        accessedAt: source.accessedAt ?? source.accessed_at ?? null,
      };
    })
    .filter(Boolean);
  return {
    entityType,
    slug: row.slug,
    name: row.name.trim(),
    brandName: row.brand_name ?? null,
    brandSlug: isValidSlug(row.brand_slug) ? row.brand_slug : null,
    model: row.model ?? null,
    summary: typeof row.summary === "string" && row.summary.trim() ? row.summary.trim() : null,
    productTypeSlug: row.product_type_slug ?? null,
    ecosystems: textList(row.ecosystems),
    countries: textList(row.countries),
    officialWebsiteUrl: safeHttpUrl(row.official_website_url),
    sources,
    status: row.status,
    tier: "basic",
    label: "Basic listing",
    indexable: false,
    inSitemap: false,
    detailedProfileStatus: "coming-soon",
    siteKey: row.site_key ?? null,
    href: entityType === "brand" ? `/brands/basic/${row.slug}` : `/products/basic/${row.slug}`,
  };
}

/**
 * Merge approved basic listings into a detailed/catalogue list.
 * A slug that already has a detailed or catalogue entry wins and
 * the basic entry is dropped (graduation), so a list never shows
 * the same brand/product twice at two tiers.
 * @param {object[]} existing detailed/catalogue entries
 * @param {object[]} basicListings basicListingSummary entries
 * @returns {object[]} merged list, existing entries first
 */
export function mergeBasicListings(existing, basicListings) {
  const seen = new Set((existing ?? []).map((entry) => entry?.slug).filter(Boolean));
  const merged = [...(existing ?? [])];
  for (const basic of basicListings ?? []) {
    if (!basic?.slug || seen.has(basic.slug)) continue;
    seen.add(basic.slug);
    merged.push(basic);
  }
  return merged;
}

function isMissingSiteKeyColumn(error) {
  const message = String(error?.message ?? "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("site_key") && (message.includes("does not exist") || message.includes("could not find") || message.includes("schema cache")));
}

async function fetchBasicListing(entityType, slug, siteKey = SITE.key) {
  try {
    const supabase = getSupabasePublicClient();
    const run = (withSiteKey) => {
      let query = supabase
        .from("directory_basic_listings")
        .select(BASIC_LISTING_COLUMNS)
        .eq("entity_type", entityType)
        .eq("slug", slug)
        .eq("status", "basic-approved");
      if (withSiteKey) query = query.eq("site_key", siteKey);
      return query.maybeSingle();
    };
    let { data, error } = await run(true);
    if (error && isMissingSiteKeyColumn(error)) {
      // Migration 0023 not applied: legacy rows belong to Smart Home.
      // Another site must see none of them rather than leak them.
      if (siteKey !== "smart-home") return null;
      ({ data, error } = await run(false));
    }
    if (error || !data) return null;
    return basicListingSummary(data);
  } catch {
    return null;
  }
}

/**
 * All approved basic listings of one entity type, name order.
 * Degrades to [] when the table is absent (migration 0019 not yet
 * applied), Supabase is unconfigured, or the read fails — basic
 * listings are an enhancement, never a reason a list 503s.
 * No totals are exposed to callers' public responses.
 * @param {"brand"|"product"} entityType
 * @param {object} [options]
 * @param {number} [options.limit]
 * @param {string} [options.brandSlug] - Products for one brand only.
 * @param {boolean} [options.strict] - Throw instead of degrading to []
 *   (cached listing datasets must not cache a partial failure).
 * @returns {Promise<object[]>} approved basic listings, or []
 */
export async function listBasicListings(entityType, { limit, brandSlug, strict = false, siteKey = SITE.key } = {}) {
  if (entityType !== "brand" && entityType !== "product") return [];
  try {
    const supabase = getSupabasePublicClient();
    // Fetch every approved row in pages: the basic product catalogue
    // is well past one Supabase response (1,000 rows), and a single
    // capped read silently hid every listing after the first page
    // from /products, its filters and the directory API.
    const pageSize = 1000;
    const wanted = limit == null ? Infinity : Math.max(1, limit);
    const rows = [];
    let withSiteKey = true;
    while (rows.length < wanted) {
      const from = rows.length;
      const to = Math.min(from + pageSize, wanted) - 1;
      let query = supabase
        .from("directory_basic_listings")
        .select(BASIC_LISTING_COLUMNS)
        .eq("entity_type", entityType)
        .eq("status", "basic-approved");
      if (withSiteKey) query = query.eq("site_key", siteKey);
      if (brandSlug) query = query.eq("brand_slug", brandSlug);
      const { data, error } = await query
        .order("name", { ascending: true })
        .order("slug", { ascending: true })
        .range(from, to);
      if (error && withSiteKey && isMissingSiteKeyColumn(error)) {
        if (siteKey !== "smart-home") return [];
        withSiteKey = false;
        continue;
      }
      if (error || !Array.isArray(data)) {
        if (strict) throw error ?? new Error("Basic listings unavailable");
        return [];
      }
      rows.push(...data);
      if (data.length < to - from + 1) break;
    }
    return rows.map(basicListingSummary).filter(Boolean);
  } catch (error) {
    if (strict) throw error;
    return [];
  }
}

/**
 * Approved basic brand listings; [] when unavailable.
 * @param {object} [options]
 * @returns {Promise<object[]>}
 */
export function listBasicBrandListings(options) {
  return listBasicListings("brand", options);
}

/**
 * Approved basic product listings; [] when unavailable.
 * @param {object} [options]
 * @returns {Promise<object[]>}
 */
export function listBasicProductListings(options) {
  return listBasicListings("product", options);
}

/**
 * One approved basic brand listing by slug, or null.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getBasicBrandListing(slug, siteKey = SITE.key) {
  return isValidSlug(slug) ? fetchBasicListing("brand", slug, siteKey) : null;
}

/**
 * One approved basic product listing by slug, or null.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getBasicProductListing(slug, siteKey = SITE.key) {
  return isValidSlug(slug) ? fetchBasicListing("product", slug, siteKey) : null;
}

export async function getDirectoryBrand(slug) {
  if (!isValidSlug(slug)) return null;
  const seedBrand = SITE.key === "nas-storage" ? getNasBrandBySlug(slug) : null;
  if (SITE.key === "nas-storage" && !seedBrand) return null;
  const [supabaseBrand, extras, sanityProfile, basicListing] = SITE.key === "nas-storage"
    ? [null, null, null, null]
    : await Promise.all([
        getBrandBySlug(slug).catch(() => null),
        getBrandProfileExtras(slug).catch(() => null),
        fetchSanityProfile(buildBrandProfileQuery, slug),
        fetchBasicListing("brand", slug),
      ]);
  const brand = supabaseBrand ? { ...supabaseBrand, ...(extras ?? {}) } : seedBrand;
  const catalogueProducts = brand && !seedBrand
    ? await getPublishedProducts({ brandId: brand.id, limit: 100, sort: "name-asc" }).catch(() => [])
    : [];
  const products = seedBrand
    ? [...new Map([...catalogueProducts, ...getNasProductsByBrand(slug)].map((p) => [p.slug, p])).values()]
    : catalogueProducts;
  const joined = joinBrandDirectory({
    supabaseBrand: brand,
    sanityProfile,
    basicListing,
    products: products.map((p) => ({
      name: p.name,
      model: p.model,
      slug: p.slug,
      href: `/products/${p.slug}`,
      verificationStatus: p.verification_status ?? p.verificationStatus,
    })),
  });
  return joined && seedBrand ? {
    ...joined,
    tier: "detailed",
    listingTier: "detailed",
    indexable: true,
    inSitemap: true,
    evidenceTier: seedBrand.evidenceTier,
    evidenceLabel: seedBrand.evidenceLabel,
    verificationStatus: seedBrand.verificationStatus,
    revalidationPending: false,
    provenance: { ...joined.provenance, nasBatch1: true },
  } : joined;
}

export async function getDirectoryProduct(slug, { deviceSpecs = null } = {}) {
  if (!isValidSlug(slug)) return null;
  const seedProduct = SITE.key === "nas-storage" ? getNasProductBySlug(slug) : null;
  if (SITE.key === "nas-storage" && !seedProduct) return null;
  const [supabaseProduct, sanityProfile, basicListing] = SITE.key === "nas-storage"
    ? [null, null, null]
    : await Promise.all([
        getPublishedProductBySlug(slug).catch(() => null),
        fetchSanityProfile(buildProductProfileQuery, slug),
        fetchBasicListing("product", slug),
      ]);
  if (!supabaseProduct && !sanityProfile && !basicListing && !seedProduct) return null;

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

  const joined = joinProductDirectory({
    supabaseProduct: supabaseProduct ?? (seedProduct ? { ...seedProduct, status: "published" } : null),
    sanityProfile,
    basicListing,
    specs: specs.length ? specs : seedProduct?.specs ?? [],
    sources: sources.length ? sources : seedProduct?.sources ?? [],
    compatibility,
  });
  return joined && seedProduct ? {
    ...joined,
    tier: "detailed",
    listingTier: "detailed",
    indexable: true,
    inSitemap: true,
    productTypeSlug: seedProduct.productTypeSlug,
    identity: { ...joined.identity, productTypeSlug: seedProduct.productTypeSlug },
    evidenceTier: seedProduct.evidenceTier,
    evidenceLabel: seedProduct.evidenceLabel,
    verificationStatus: seedProduct.verificationStatus,
    revalidationPending: false,
    pricePosition: seedProduct.pricePosition,
    provenance: { ...joined.provenance, nasBatch1: true },
  } : joined;
}

/**
 * Dynamic categories: Sanity smartHomeCategory documents merged
 * over the taxonomy seed. Publishing a category in Studio is the
 * whole act — it appears here and in /api/v1/categories with no
 * code change. Sanity unreachable degrades to the seed taxonomy.
 */
export async function getDirectoryCategories(siteKey = SITE.key) {
  const site = getSiteConfig(siteKey);
  let sanityCategories = [];
  try {
    const { query, params } = buildCategoriesQuery(site.key);
    sanityCategories = (await getSanityClient().fetch(query, params)) ?? [];
  } catch {
    sanityCategories = [];
  }
  return joinCategories({
    sanityCategories,
    fallbackTypes: site.types,
    categorySlug: site.categorySlug,
  });
}

/** Published Sanity brand profiles (detailed tier), [] on failure. */
export async function listSanityBrandProfiles(siteKey = SITE.key) {
  try {
    const { query, params } = buildBrandProfilesQuery({ limit: 500, siteKey });
    const rows = await getSanityClient().fetch(query, params, { next: { revalidate: 2592000 } });
    return (Array.isArray(rows) ? rows : []).filter((r) => isValidSlug(r?.slug) && r?.title);
  } catch { return []; }
}

/**
 * Three-source brand merge — THE listing contract.
 * Catalogue brands (published smart-home products) UNION Sanity
 * detailed brandProfiles UNION approved basic listings, deduped
 * by slug, detailed wins over basic. A Sanity-only brand (no
 * catalogue product yet) is detailed and MUST appear; previously
 * /brands only merged catalogue+basic, so graduated brands showed
 * as basic cards and the visible total capped below the detailed
 * universe (92 instead of 100). Brand rows (logos) enrich by slug
 * only for slugs already in the smart-home set — no cross-site leak.
 */
export function mergeBrandDirectory({ catalogueBrands = [], brandRows = [], sanityProfiles = [], basicListings = [] } = {}) {
  const rowBySlug = new Map(brandRows.map((b) => [b.slug, b]));
  const detailed = new Map();
  for (const brand of catalogueBrands) {
    if (!brand?.slug) continue;
    detailed.set(brand.slug, { ...brand, ecosystems: [], countries: [] });
  }
  for (const profile of sanityProfiles) {
    if (!profile?.slug) continue;
    const row = rowBySlug.get(profile.slug);
    const existing = detailed.get(profile.slug);
    detailed.set(profile.slug, {
      ...(row ?? {}),
      ...(existing ?? {}),
      id: existing?.id ?? row?.id ?? `sanity-${profile.slug}`,
      slug: profile.slug,
      name: profile.title || existing?.name || row?.name,
      description: profile.summary || existing?.description || row?.description || null,
      website_url: profile.officialWebsiteUrl || existing?.website_url || row?.website_url || null,
      country_of_origin: profile.countryOfOrigin || existing?.country_of_origin || row?.country_of_origin || null,
      logo_media: existing?.logo_media ?? row?.logo_media ?? null,
      // Sanity logo rides along for brands whose only logo lives
      // in Studio; gated inside sanityBrandLogo, BrandLogo falls
      // back to it only when no Supabase logo media exists.
      sanityLogo:
        existing?.sanityLogo ??
        sanityBrandLogo(profile, profile.title || existing?.name || row?.name || profile.slug),
      ecosystems: textList(profile.ecosystems),
      countries: textList(profile.countriesServed),
      sanityProfile: true,
    });
  }
  // Basic brands keep their logo too: the brand row was fetched
  // for these slugs already, so enrich by slug (only slugs in the
  // smart-home set — a basic listing is in it by definition).
  // No row / no confirmed logo leaves logo_media null and the
  // card renders the honest initial tile.
  const basic = (basicListings ?? [])
    .filter((b) => b?.slug && !detailed.has(b.slug))
    .map((b) => ({ ...b, logo_media: b.logo_media ?? rowBySlug.get(b.slug)?.logo_media ?? null }));
  return { detailed: [...detailed.values()], basic };
}

/** Fetch + merge all three brand sources for listing surfaces. */
export async function getBrandDirectoryListing(catalogueBrands, { siteKey = SITE.key } = {}) {
  const [sanityProfiles, basicListings] = await Promise.all([
    listSanityBrandProfiles(siteKey),
    listBasicBrandListings({ siteKey }),
  ]);
  const slugs = [...sanityProfiles.map((p) => p.slug), ...basicListings.map((b) => b.slug)];
  const brandRows = await getBrandsBySlugs(slugs).catch(() => []);
  return mergeBrandDirectory({ catalogueBrands, brandRows, sanityProfiles, basicListings });
}

/** Published Sanity product profile summaries (detailed tier), [] on failure. */
export async function listSanityProductProfiles({ brandSlug = null, slugs = null, siteKey = SITE.key } = {}) {
  try {
    const pageSize = 1000;
    const rows = [];
    for (let offset = 0; ; offset += pageSize) {
      const { query, params } = buildProductProfileSummariesQuery({
        brandSlug,
        slugs: Array.isArray(slugs) && slugs.length ? slugs : null,
        limit: pageSize,
        offset,
        siteKey,
      });
      const page = await getSanityClient().fetch(query, params, {
        next: { revalidate: 2592000 },
      });
      if (!Array.isArray(page) || page.length === 0) break;
      rows.push(...page);
      if (page.length < pageSize) break;
    }
    return rows.filter((r) => isValidSlug(r?.slug) && r?.title);
  } catch { return []; }
}

/**
 * Three-source product merge — THE product listing contract,
 * mirroring mergeBrandDirectory. Supabase catalogue products UNION
 * Sanity detailed productProfiles UNION approved basic listings,
 * deduped by slug, detailed wins over basic. Previously /products
 * merged only catalogue+basic: flagship basic rows for Sanity-only
 * detailed products showed as basic, Sanity-only detailed products
 * with no basic row were missing entirely, and the visible total
 * (1,554) matched neither the detailed universe nor the distinct
 * product count. Detailed entries carry `source` ("catalogue" |
 * "sanity") and a normalised brandSlug/typeSlug for filters/counts.
 */
export function mergeProductDirectory({ catalogueProducts = [], sanityProfiles = [], basicListings = [] } = {}) {
  const detailed = new Map();
  for (const product of catalogueProducts) {
    if (!product?.slug) continue;
    detailed.set(product.slug, {
      slug: product.slug,
      name: product.name,
      brandSlug: product.brands?.slug ?? product.brandSlug ?? null,
      brandName: product.brands?.name ?? product.brandName ?? "",
      typeSlug: product.typeSlug ?? null,
      source: "catalogue",
      product,
      profile: null,
    });
  }
  for (const profile of sanityProfiles) {
    if (!profile?.slug) continue;
    const existing = detailed.get(profile.slug);
    detailed.set(profile.slug, {
      slug: profile.slug,
      name: profile.title || existing?.name,
      brandSlug: profile.brandSlug ?? existing?.brandSlug ?? null,
      brandName: existing?.brandName ?? "",
      typeSlug: profile.productTypeSlug ?? existing?.typeSlug ?? null,
      source: existing ? "catalogue" : "sanity",
      product: existing?.product ?? null,
      profile,
    });
  }
  const basic = (basicListings ?? []).filter((b) => b?.slug && !detailed.has(b.slug));
  return { detailed: [...detailed.values()], basic };
}

/** Fetch + merge all three product sources for listing surfaces. */
export async function getProductDirectoryListing(catalogueProducts, { brandSlug = null, siteKey = SITE.key } = {}) {
  const [sanityProfiles, basicListings] = await Promise.all([
    listSanityProductProfiles({ brandSlug, siteKey }),
    listBasicProductListings({ ...(brandSlug ? { brandSlug } : {}), siteKey }),
  ]);
  return mergeProductDirectory({ catalogueProducts, sanityProfiles, basicListings });
}
