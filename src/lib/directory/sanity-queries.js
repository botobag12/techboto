/**
 * GROQ builders for detailed directory profiles in Sanity.
 *
 * Publishing a `brandProfile` / `productProfile` document in Studio
 * is the whole publishing act — no code change, no redeploy. These
 * queries read published documents only (the Sanity client is
 * configured for published content; drafts never match because the
 * slug filter excludes the `drafts.` id space via the perspective),
 * and the slug is the join key to Supabase / basic listings.
 */

const BRAND_PROFILE_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  summary, body, history, foundationYear, headquarters, countryOfOrigin,
  countriesServed, officialWebsiteUrl, supportUrl, ecosystems,
  productTypeSlugs, featuredImage, seoTitle, seoDescription,
  lastVerifiedAt, sources`;

const PRODUCT_PROFILE_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  brandSlug, productTypeSlug, summary, body, ecosystems, protocols,
  countriesAvailable, regionalVariants, compatibilityNotes,
  featuredImage, seoTitle, seoDescription, lastVerifiedAt, sources`;

export function buildBrandProfileQuery(slug) {
  return {
    query: `*[_type == "brandProfile" && slug.current == $slug][0] {
      ${BRAND_PROFILE_PROJECTION}
    }`,
    params: { slug },
  };
}

export function buildProductProfileQuery(slug) {
  return {
    query: `*[_type == "productProfile" && slug.current == $slug][0] {
      ${PRODUCT_PROFILE_PROJECTION}
    }`,
    params: { slug },
  };
}

export function buildBrandProfilesQuery({ limit = 100, offset = 0 } = {}) {
  return {
    query: `*[_type == "brandProfile"] | order(title asc) [$offset...$end] {
      ${BRAND_PROFILE_PROJECTION}
    }`,
    params: { offset, end: offset + Math.min(500, Math.max(1, limit)) },
  };
}

export function buildProductProfilesQuery({ brandSlug = null, limit = 100, offset = 0 } = {}) {
  return {
    query: `*[_type == "productProfile" && (!defined($brandSlug) || brandSlug == $brandSlug)]
      | order(title asc) [$offset...$end] {
      ${PRODUCT_PROFILE_PROJECTION}
    }`,
    params: { brandSlug, offset, end: offset + Math.min(500, Math.max(1, limit)) },
  };
}

const CATEGORY_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  summary, body, parentSlug, sortOrder, buyingChecks, ecosystems,
  featuredImage, seoTitle, seoDescription, lastVerifiedAt, sources`;

/** All published smart-home categories from Sanity (dynamic taxonomy). */
export function buildCategoriesQuery() {
  return {
    query: `*[_type == "smartHomeCategory"] | order(sortOrder asc, title asc) {
      ${CATEGORY_PROJECTION}
    }`,
    params: {},
  };
}

export function buildCategoryQuery(slug) {
  return {
    query: `*[_type == "smartHomeCategory" && slug.current == $slug][0] {
      ${CATEGORY_PROJECTION}
    }`,
    params: { slug },
  };
}

/** Slugs + real change dates for sitemap inclusion of detailed pages. */
export function buildDirectorySitemapQuery() {
  return {
    query: `{
      "brands": *[_type == "brandProfile"] { "slug": slug.current, _updatedAt, lastVerifiedAt },
      "products": *[_type == "productProfile"] { "slug": slug.current, _updatedAt, lastVerifiedAt },
      "categories": *[_type == "smartHomeCategory"] { "slug": slug.current, _updatedAt, lastVerifiedAt }
    }`,
    params: {},
  };
}
