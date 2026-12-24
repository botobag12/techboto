import { facetsFromSpecs } from "./listing-filters.js";
import { brandDisplayName } from "../brands/display.js";

/**
 * Pure transforms from merged directory sources to the serialisable
 * rows the /products and /brands listings filter, sort and render.
 *
 * Rows carry facet fields (for listing-filters) plus only the card
 * fields the grids render — never exact prices, backend targeting,
 * internal notes or full editorial bodies — so a whole dataset can
 * live in the framework data cache and a page of rows can be served
 * by the listing APIs. The transforms mirror the row building the
 * listing pages did inline before the cached-shell optimisation;
 * visible cards, counts and filter semantics are unchanged.
 */

function trimMedia(media) {
  if (!media) return null;
  return {
    storage_path: media.storage_path ?? null,
    alt_text: media.alt_text ?? null,
    caption: media.caption ?? null,
    source_name: media.source_name ?? null,
    licence: media.licence ?? null,
    media_type: media.media_type ?? null,
    attribution_required: media.attribution_required ?? null,
    attribution_text: media.attribution_text ?? null,
    is_ai_generated: media.is_ai_generated ?? null,
    commercial_use_allowed: media.commercial_use_allowed ?? null,
  };
}

function trimProfile(profile) {
  if (!profile) return null;
  return {
    modelNumber: profile.modelNumber ?? null,
    summary: profile.summary ?? null,
    seoTitle: profile.seoTitle ?? null,
    verdict: profile.verdict?.headline
      ? { headline: profile.verdict.headline }
      : null,
    featuredImage: profile.featuredImage ?? null,
    featuredImageProvenance: profile.featuredImageProvenance ?? null,
    verificationStatus: profile.verificationStatus ?? null,
  };
}

function trimBasicListing(listing) {
  return {
    entityType: listing.entityType,
    slug: listing.slug,
    name: listing.name,
    brandName: listing.brandName ?? null,
    brandSlug: listing.brandSlug ?? null,
    model: listing.model ?? null,
    summary: listing.summary ?? null,
    productTypeSlug: listing.productTypeSlug ?? null,
    ecosystems: listing.ecosystems ?? [],
    countries: listing.countries ?? [],
    href: listing.href,
    logo_media: trimMedia(listing.logo_media),
  };
}

/**
 * Product listing rows + brand filter options.
 * @param {object} input
 * @param {object[]} input.brands Catalogue brands (slug/name).
 * @param {{detailed: object[], basic: object[]}} input.directory
 *   mergeProductDirectory result.
 * @param {Map<string, object[]>} input.facetSpecs Verified facet
 *   specs by catalogue product id.
 * @param {Map<string, string>} input.typeSlugById Product type id → slug.
 * @returns {{rows: object[], brandOptions: Array<[string, string]>}}
 */
export function buildProductListingRows({
  brands = [],
  directory,
  facetSpecs = new Map(),
  typeSlugById = new Map(),
}) {
  const brandNameBySlug = new Map(brands.map((b) => [b.slug, brandDisplayName(b.name)]));
  for (const listing of directory.basic) {
    if (listing.brandSlug && !brandNameBySlug.has(listing.brandSlug)) {
      brandNameBySlug.set(listing.brandSlug, brandDisplayName(listing.brandName) || listing.brandSlug);
    }
  }
  for (const entry of directory.detailed) {
    if (entry.brandSlug && !brandNameBySlug.has(entry.brandSlug)) {
      brandNameBySlug.set(entry.brandSlug, brandDisplayName(entry.brandName) || entry.brandSlug);
    }
  }
  const brandOptions = [...brandNameBySlug.entries()].sort((a, b) =>
    a[1].localeCompare(b[1]),
  );

  const detailedRows = directory.detailed.map((entry) => {
    const p = entry.product;
    const profile = entry.profile;
    const facets = p
      ? facetsFromSpecs(facetSpecs.get(p.id))
      : {
          protocols: profile?.protocols ?? [],
          ecosystems: profile?.ecosystems ?? [],
        };
    const brandName = brandDisplayName(entry.brandName) || brandNameBySlug.get(entry.brandSlug) || "";
    return {
      kind: "detailed",
      name: entry.name,
      slug: entry.slug,
      tier: "detailed",
      brandSlug: entry.brandSlug,
      brandName,
      typeSlug:
        entry.typeSlug ?? (p ? typeSlugById.get(p.product_type_id) ?? null : null),
      protocols: facets.protocols,
      ecosystems: facets.ecosystems,
      pricePosition: p?.price_position ?? null,
      countries: profile?.countriesAvailable ?? [],
      searchText: [
        entry.name,
        p?.model,
        profile?.modelNumber,
        p?.tagline,
        profile?.summary,
        entry.brandName,
      ]
        .filter(Boolean)
        .join(" "),
      sortName: entry.name,
      product: p
        ? {
            id: p.id,
            slug: p.slug,
            name: p.name,
            model: p.model ?? null,
            tagline: p.tagline ?? null,
            category_id: p.category_id ?? null,
            product_type_id: p.product_type_id ?? null,
            price_position: p.price_position ?? null,
            verification_status: p.verification_status ?? null,
            brands: p.brands
              ? { name: p.brands.name, slug: p.brands.slug }
              : null,
            primary_media: trimMedia(p.primary_media),
          }
        : null,
      profile: trimProfile(profile),
    };
  });
  const basicRows = directory.basic.map((listing) => ({
    kind: "basic",
    name: listing.name,
    slug: listing.slug,
    tier: "basic",
    brandSlug: listing.brandSlug,
    brandName: brandDisplayName(listing.brandName) ?? "",
    typeSlug: listing.productTypeSlug,
    protocols: listing.ecosystems ?? [],
    ecosystems: listing.ecosystems ?? [],
    pricePosition: null,
    countries: listing.countries ?? [],
    searchText: [listing.name, listing.model, listing.brandName, listing.summary]
      .filter(Boolean)
      .join(" "),
    sortName: listing.name,
    listing: trimBasicListing(listing),
  }));
  return { rows: [...detailedRows, ...basicRows], brandOptions };
}

/**
 * Brand listing rows, with product counts from the merged product
 * directory (detailed + visible basic), exactly as /brands counted
 * them inline.
 * @param {object} input
 * @param {{detailed: object[], basic: object[]}} input.directory
 *   mergeBrandDirectory result.
 * @param {{detailed: object[], basic: object[]}} input.productDirectory
 *   mergeProductDirectory result.
 * @returns {{rows: object[]}}
 */
export function buildBrandListingRows({ directory, productDirectory }) {
  const counts = {};
  for (const entry of [...productDirectory.detailed, ...productDirectory.basic]) {
    if (entry.brandSlug) counts[entry.brandSlug] = (counts[entry.brandSlug] || 0) + 1;
  }
  const detailedRows = directory.detailed.map((brand) => ({
    kind: "detailed",
    name: brandDisplayName(brand.name),
    slug: brand.slug,
    tier: "detailed",
    brandSlug: brand.slug,
    brandName: brandDisplayName(brand.name),
    protocols: brand.ecosystems ?? [],
    ecosystems: brand.ecosystems ?? [],
    pricePosition: null,
    countries: brand.countries ?? [],
    productCount: counts[brand.slug] || 0,
    searchText: [brand.name, brand.description, brand.country_of_origin]
      .filter(Boolean)
      .join(" "),
    sortName: brand.name,
    brand: {
      id: brand.id,
      slug: brand.slug,
      name: brandDisplayName(brand.name),
      description: brand.description ?? null,
      country_of_origin: brand.country_of_origin ?? null,
      logo_media: trimMedia(brand.logo_media),
      sanityLogo: brand.sanityLogo ?? null,
    },
  }));
  const basicRows = directory.basic.map((listing) => ({
    kind: "basic",
    name: brandDisplayName(listing.name),
    slug: listing.slug,
    tier: "basic",
    brandSlug: listing.slug,
    brandName: brandDisplayName(listing.name),
    protocols: listing.ecosystems ?? [],
    ecosystems: listing.ecosystems ?? [],
    pricePosition: null,
    countries: listing.countries ?? [],
    productCount: counts[listing.slug] || 0,
    searchText: [listing.name, listing.summary].filter(Boolean).join(" "),
    sortName: listing.name,
    listing: trimBasicListing(listing),
  }));
  return { rows: [...detailedRows, ...basicRows] };
}
