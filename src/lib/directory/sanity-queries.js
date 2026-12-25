/**
 * GROQ builders for detailed directory profiles in Sanity.
 *
 * Publishing a `brandProfile` / `productProfile` /
 * `smartHomeCategory` document in Studio is the whole publishing
 * act — no code change, no redeploy. These queries read published
 * documents only (the Sanity client is configured for published
 * content; drafts never match because the slug filter excludes
 * the `drafts.` id space via the perspective), and the slug is
 * the join key to Supabase / basic listings.
 *
 * Backend-only fields are deliberately NOT projected:
 * `workflowStatus`, `targetMarkets` (UK/US/international editorial
 * targeting) and `internalNotes` must never reach a public
 * surface or render as a public claim, so they never leave
 * Studio through these queries. `listingTier` is projected as
 * editorial intent only — the join derives the authoritative
 * public tier from what is actually published.
 */

import { SITE } from "../site-config.js";

/**
 * Site-section gate for directory profiles. Smart Home keeps its
 * legacy documents (published before siteSection existed); every
 * other site, including NAS, only sees documents explicitly
 * sectioned for it, so Smart Home profiles can never leak across.
 * @param {string} [siteKey]
 * @returns {string} GROQ predicate.
 */
export function siteSectionPredicate(siteKey = SITE.key) {
  return siteKey === "smart-home"
    ? `(!defined(siteSection) || siteSection == "smart-home")`
    : `siteSection == "${siteKey}"`;
}

/** Sanity fields that must never be projected to public surfaces. */
export const BACKEND_ONLY_PROFILE_FIELDS = [
  "workflowStatus",
  "targetMarkets",
  "internalNotes",
];

/**
 * Editorial block shared by brand/product/category profiles:
 * authoritative verdict, strengths/considerations, FAQs,
 * support & warranty, featured image + provenance, editorial
 * verification, SEO and sources. All optional in Sanity, so
 * profiles published before these fields existed project nulls
 * and the join supplies empty defaults.
 */
const EDITORIAL_PROJECTION = `verdict, strengths, considerations, faqs,
  supportAndWarranty, featuredImage, featuredImageProvenance,
  verificationStatus, lastVerifiedAt, listingTier,
  seoTitle, seoDescription, sources`;

const BRAND_PROFILE_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  legalName, aliases, parentCompanyName, parentBrandSlug, brandType,
  summary, body, history, foundationYear, headquarters,
  headquartersCountry, countryOfOrigin, countriesServed,
  officialWebsiteUrl, supportUrl, ecosystems, productTypeSlugs,
  logo, logoProvenance,
  relatedBrandSlugs, relatedProductSlugs, relatedCategorySlugs,
  relatedGuideSlugs,
  ${EDITORIAL_PROJECTION}`;

const PRODUCT_PROFILE_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  brandSlug, productTypeSlug, modelNumber, manufacturerPartNumber,
  gtin, productLine, generation, releaseYear, aliases,
  summary, body, ecosystems, protocols, countriesAvailable,
  regionalVariants, specifications, compatibilityNotes, setupRequirements,
  relatedProductSlugs, alternativeProductSlugs, relatedBrandSlugs,
  relatedCategorySlugs, relatedGuideSlugs,
  ${EDITORIAL_PROJECTION}`;

const CATEGORY_PROJECTION = `_id, _updatedAt, title, "slug": slug.current,
  aliases, parentSlug, sortOrder, productTypeSlugs, iconName,
  summary, body, buyingChecks, ecosystems,
  relatedCategorySlugs, relatedBrandSlugs, relatedProductSlugs,
  relatedGuideSlugs,
  ${EDITORIAL_PROJECTION}`;

/**
 * One published brandProfile by slug.
 * @param {string} slug
 * @returns {{query: string, params: object}}
 */
export function buildBrandProfileQuery(slug, siteKey = SITE.key) {
  return {
    query: `*[_type == "brandProfile" && ${siteSectionPredicate(siteKey)} && slug.current == $slug][0] {
      ${BRAND_PROFILE_PROJECTION}
    }`,
    params: { slug },
  };
}

/**
 * One published productProfile by slug.
 * @param {string} slug
 * @returns {{query: string, params: object}}
 */
export function buildProductProfileQuery(slug, siteKey = SITE.key) {
  return {
    query: `*[_type == "productProfile" && ${siteSectionPredicate(siteKey)} && slug.current == $slug][0] {
      ${PRODUCT_PROFILE_PROJECTION}
    }`,
    params: { slug },
  };
}

/**
 * Published brandProfiles, title order, paged.
 * @param {object} [input]
 * @param {number} [input.limit]
 * @param {number} [input.offset]
 * @returns {{query: string, params: object}}
 */
export function buildBrandProfilesQuery({ limit = 100, offset = 0, siteKey = SITE.key } = {}) {
  return {
    query: `*[_type == "brandProfile" && ${siteSectionPredicate(siteKey)}] | order(title asc) [$offset...$end] {
      ${BRAND_PROFILE_PROJECTION}
    }`,
    params: { offset, end: offset + Math.min(500, Math.max(1, limit)) },
  };
}

/**
 * Published productProfiles, optionally one brand, paged.
 * @param {object} [input]
 * @param {string|null} [input.brandSlug]
 * @param {number} [input.limit]
 * @param {number} [input.offset]
 * @returns {{query: string, params: object}}
 */
export function buildProductProfilesQuery({ brandSlug = null, limit = 100, offset = 0, siteKey = SITE.key } = {}) {
  return {
    query: `*[_type == "productProfile" && ${siteSectionPredicate(siteKey)} && (!defined($brandSlug) || brandSlug == $brandSlug)]
      | order(title asc) [$offset...$end] {
      ${PRODUCT_PROFILE_PROJECTION}
    }`,
    params: { brandSlug, offset, end: offset + Math.min(500, Math.max(1, limit)) },
  };
}

/**
 * Published productProfile summaries for listings: identity fields
 * only, no body — the listing merge needs slug/brand/type/ecosystems
 * to dedupe against catalogue + basic rows, not the full editorial.
 * @param {object} [input]
 * @param {string|null} [input.brandSlug]
 * @param {string[]|null} [input.slugs] - Only these product slugs (card enrichment).
 * @param {number} [input.limit]
 * @param {number} [input.offset]
 * @returns {{query: string, params: object}}
 */
export function buildProductProfileSummariesQuery({ brandSlug = null, slugs = null, limit = 500, offset = 0, siteKey = SITE.key } = {}) {
  return {
    query: `*[_type == "productProfile" && ${siteSectionPredicate(siteKey)} && (!defined($brandSlug) || brandSlug == $brandSlug)
        && (!defined($slugs) || slug.current in $slugs)]
      | order(title asc) [$offset...$end] {
      _id, title, "slug": slug.current, brandSlug, productTypeSlug,
      modelNumber, summary, ecosystems, protocols, countriesAvailable,
      verificationStatus, featuredImage, seoTitle,
      verdict { headline },
      featuredImageProvenance { sourceName, licence, attributionRequired,
        attributionText, isAiGenerated }
    }`,
    params: { brandSlug, slugs, offset, end: offset + Math.min(1000, Math.max(1, limit)) },
  };
}

/**
 * All published smart-home categories from Sanity (dynamic taxonomy).
 * @returns {{query: string, params: object}}
 */
export function buildCategoriesQuery(siteKey = SITE.key) {
  return {
    query: `*[_type == "smartHomeCategory" && ${siteSectionPredicate(siteKey)}] | order(sortOrder asc, title asc) {
      ${CATEGORY_PROJECTION}
    }`,
    params: {},
  };
}

/**
 * One published smartHomeCategory by slug.
 * @param {string} slug
 * @returns {{query: string, params: object}}
 */
export function buildCategoryQuery(slug, siteKey = SITE.key) {
  return {
    query: `*[_type == "smartHomeCategory" && ${siteSectionPredicate(siteKey)} && slug.current == $slug][0] {
      ${CATEGORY_PROJECTION}
    }`,
    params: { slug },
  };
}

/**
 * Slugs + real change dates for sitemap inclusion of detailed pages.
 * @returns {{query: string, params: object}}
 */
export function buildDirectorySitemapQuery(siteKey = SITE.key) {
  const gate = siteSectionPredicate(siteKey);
  return {
    query: `{
      "brands": *[_type == "brandProfile" && ${gate}] { "slug": slug.current, _updatedAt, lastVerifiedAt, verificationStatus },
      "products": *[_type == "productProfile" && ${gate}] { "slug": slug.current, _updatedAt, lastVerifiedAt, verificationStatus },
      "categories": *[_type == "smartHomeCategory" && ${gate}] { "slug": slug.current, _updatedAt, lastVerifiedAt, verificationStatus }
    }`,
    params: {},
  };
}
