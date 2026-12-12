import { getSanityClient } from "./client.js";

/**
 * GROQ queries for editorial content (Sanity).
 * Every query reads published content only. Product references inside
 * editorial content are product slugs (strings) — Sanity never owns
 * product data, so there are no cross-system references to resolve.
 *
 * The `build*Query` helpers are pure: they return the GROQ string and
 * its params without touching the client, so the projection shape,
 * category filter and related-exclusion are unit-testable. The
 * `get*` functions pair a builder with a fetch.
 */

// Listing projection shared by post lists and related posts. The
// featured image is projected whole so the image-URL builder keeps
// its asset._ref; the body is fetched only for detail pages.
const POST_LISTING_PROJECTION = `_id, title, "slug": slug.current, excerpt,
  category, author, publishedAt, seoTitle, seoDescription,
  featuredImage, relatedProductSlugs`;

const POST_DETAIL_PROJECTION = `${POST_LISTING_PROJECTION}, body,
  updatedAt, countryTargeting, primaryKeyword, secondaryKeywords,
  searchIntent, sources,
  "relatedBlogs": relatedBlogs[]->{
    _id, title, "slug": slug.current, excerpt, category
  },
  "relatedGuides": relatedGuides[]->{
    _id, title, "slug": slug.current, excerpt, categorySlug
  }`;

const GUIDE_LISTING_PROJECTION = `_id, title, "slug": slug.current, excerpt,
  categorySlug, publishedAt, seoTitle, seoDescription,
  featuredImage, steps, relatedProductSlugs`;

const GUIDE_DETAIL_PROJECTION = `${GUIDE_LISTING_PROJECTION}, body,
  lastVerifiedAt, targetAudience, buyingConsiderations,
  countryTargeting, primaryKeyword, secondaryKeywords,
  searchIntent, sources,
  "relatedBlogs": relatedBlogs[]->{
    _id, title, "slug": slug.current, excerpt, category
  },
  "relatedGuides": relatedGuides[]->{
    _id, title, "slug": slug.current, excerpt, categorySlug
  }`;

/**
 * Published posts, newest first, optionally filtered by editorial
 * category. Paginated with limit/offset.
 * @param {object} [options]
 * @param {string} [options.category] One of "buying-guides", "explained", "compatibility".
 * @param {number} [options.limit] Default 12.
 * @param {number} [options.offset] Default 0.
 * @returns {{ query: string, params: object }}
 */
export function buildPostsQuery({ category, limit = 12, offset = 0 } = {}) {
  return {
    query: `*[_type == "post" && (!defined($category) || category == $category)]
      | order(publishedAt desc) [$offset...$end] {
      ${POST_LISTING_PROJECTION}
    }`,
    params: {
      category: category ?? null,
      offset,
      end: offset + limit,
    },
  };
}

/**
 * Count of published posts, optionally filtered by editorial category.
 * Used for pagination on the blog listing.
 * @param {object} [options]
 * @param {string} [options.category]
 * @returns {{ query: string, params: object }}
 */
export function buildPostCountQuery({ category } = {}) {
  return {
    query: `count(*[_type == "post" && (!defined($category) || category == $category)])`,
    params: { category: category ?? null },
  };
}

/**
 * One published post by slug, with its portable-text body.
 * @param {string} slug
 * @returns {{ query: string, params: object }}
 */
export function buildPostBySlugQuery(slug) {
  return {
    query: `*[_type == "post" && slug.current == $slug][0] {
      ${POST_DETAIL_PROJECTION}
    }`,
    params: { slug },
  };
}

/**
 * Published posts in the same editorial category, excluding the
 * given slug — the related-articles list for a post page.
 * @param {object} options
 * @param {string} options.slug Slug to exclude.
 * @param {string} options.category Editorial category to match.
 * @param {number} [options.limit] Default 3.
 * @returns {{ query: string, params: object }}
 */
export function buildRelatedPostsQuery({ slug, category, limit = 3 }) {
  return {
    query: `*[_type == "post" && category == $category && slug.current != $slug]
      | order(publishedAt desc) [0...$limit] {
      ${POST_LISTING_PROJECTION}
    }`,
    params: { slug, category, limit },
  };
}

/**
 * All published guides, newest first. Optionally filtered by
 * TechBoto category slug.
 * @param {object} [options]
 * @param {string} [options.categorySlug]
 * @returns {{ query: string, params: object }}
 */
export function buildGuidesQuery({ categorySlug } = {}) {
  return {
    query: `*[_type == "guide" && (!defined($categorySlug) || categorySlug == $categorySlug)]
      | order(publishedAt desc) {
      ${GUIDE_LISTING_PROJECTION}
    }`,
    params: { categorySlug: categorySlug ?? null },
  };
}

/**
 * One published guide by slug, with its portable-text body and steps.
 * @param {string} slug
 * @returns {{ query: string, params: object }}
 */
export function buildGuideBySlugQuery(slug) {
  return {
    query: `*[_type == "guide" && slug.current == $slug][0] {
      ${GUIDE_DETAIL_PROJECTION}
    }`,
    params: { slug },
  };
}

/**
 * Published guides in the same TechBoto category, excluding the
 * given slug — the related-guides list for a guide page.
 * @param {object} options
 * @param {string} options.slug Slug to exclude.
 * @param {string} options.categorySlug TechBoto category slug to match.
 * @param {number} [options.limit] Default 3.
 * @returns {{ query: string, params: object }}
 */
export function buildRelatedGuidesQuery({ slug, categorySlug, limit = 3 }) {
  return {
    query: `*[_type == "guide" && categorySlug == $categorySlug && slug.current != $slug]
      | order(publishedAt desc) [0...$limit] {
      ${GUIDE_LISTING_PROJECTION}
    }`,
    params: { slug, categorySlug, limit },
  };
}

/**
 * Slugs and real change dates for every published post and guide,
 * for the sitemap's `lastModified`. Posts carry `updatedAt` (set on
 * a meaningful update); guides have no such field, so their
 * `publishedAt` is the honest date. Kept separate from the listing
 * projections, which deliberately never fetch detail-only fields.
 * @returns {{ query: string, params: object }}
 */
export function buildSitemapEntriesQuery() {
  return {
    query: `{
      "posts": *[_type == "post"] | order(publishedAt desc) {
        "slug": slug.current, publishedAt, updatedAt
      },
      "guides": *[_type == "guide"] | order(publishedAt desc) {
        "slug": slug.current, publishedAt
      }
    }`,
    params: {},
  };
}

/**
 * Published posts, newest first.
 * @param {object} [options]
 * @param {string} [options.category]
 * @param {number} [options.limit]
 * @param {number} [options.offset]
 * @returns {Promise<Array<object>>}
 */
export async function getPosts(options = {}) {
  const client = getSanityClient();
  const { query, params } = buildPostsQuery(options);
  return client.fetch(query, params);
}

/**
 * Count of published posts for pagination.
 * @param {object} [options]
 * @param {string} [options.category]
 * @returns {Promise<number>}
 */
export async function getPostCount(options = {}) {
  const client = getSanityClient();
  const { query, params } = buildPostCountQuery(options);
  return client.fetch(query, params);
}

/**
 * One published post by slug, with its portable-text body.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getPostBySlug(slug) {
  const client = getSanityClient();
  const { query, params } = buildPostBySlugQuery(slug);
  return client.fetch(query, params);
}

/**
 * Related published posts: same editorial category, excluding the
 * given slug. No category means no related posts — a post without a
 * category has nothing to match on.
 * @param {string} slug Slug to exclude.
 * @param {string} category Editorial category to match.
 * @param {number} [limit] Default 3.
 * @returns {Promise<Array<object>>}
 */
export async function getRelatedPosts(slug, category, limit = 3) {
  if (!category) return [];
  const client = getSanityClient();
  const { query, params } = buildRelatedPostsQuery({ slug, category, limit });
  return client.fetch(query, params);
}

/**
 * All published guides, newest first.
 * @param {object} [options]
 * @param {string} [options.categorySlug]
 * @returns {Promise<Array<object>>}
 */
export async function getGuides(options = {}) {
  const client = getSanityClient();
  const { query, params } = buildGuidesQuery(options);
  return client.fetch(query, params);
}

/**
 * Sitemap entries for published posts and guides (slug + dates).
 * @returns {Promise<{ posts: Array<object>, guides: Array<object> }>}
 */
export async function getSitemapEntries() {
  const client = getSanityClient();
  const { query, params } = buildSitemapEntriesQuery();
  const result = await client.fetch(query, params);
  return { posts: result?.posts ?? [], guides: result?.guides ?? [] };
}

/**
 * One guide by slug, with its portable-text body and steps.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getGuideBySlug(slug) {
  const client = getSanityClient();
  const { query, params } = buildGuideBySlugQuery(slug);
  return client.fetch(query, params);
}

/**
 * Related published guides: same TechBoto category, excluding the
 * given slug. No category means no related guides.
 * @param {string} slug Slug to exclude.
 * @param {string} categorySlug TechBoto category slug to match.
 * @param {number} [limit] Default 3.
 * @returns {Promise<Array<object>>}
 */
export async function getRelatedGuides(slug, categorySlug, limit = 3) {
  if (!categorySlug) return [];
  const client = getSanityClient();
  const { query, params } = buildRelatedGuidesQuery({
    slug,
    categorySlug,
    limit,
  });
  return client.fetch(query, params);
}

/**
 * Category introduction by TechBoto category slug (e.g. "photography").
 * @param {string} categorySlug
 * @returns {Promise<object|null>}
 */
export async function getCategoryIntro(categorySlug) {
  const client = getSanityClient();
  return client.fetch(
    `*[_type == "categoryIntro" && categorySlug == $categorySlug][0] {
      _id, categorySlug, title, intro
    }`,
    { categorySlug },
  );
}

/**
 * The methodology page (a single document).
 * @returns {Promise<object|null>}
 */
export async function getMethodologyPage() {
  const client = getSanityClient();
  return client.fetch(
    `*[_type == "methodologyPage"][0] {
      _id, title, "slug": slug.current, body
    }`,
  );
}

/**
 * One help page by slug.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getHelpPageBySlug(slug) {
  const client = getSanityClient();
  return client.fetch(
    `*[_type == "helpPage" && slug.current == $slug][0] {
      _id, title, "slug": slug.current, body, helpCategory
    }`,
    { slug },
  );
}
