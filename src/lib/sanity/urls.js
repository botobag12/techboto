/**
 * Editorial URL builders and labels (Sanity blog posts and guides).
 * Pure helpers — no client, no fetch — so they are unit-testable and
 * reusable from pages, cards and the sitemap.
 */

/** The three editorial blog categories, with their display labels. */
export const POST_CATEGORIES = {
  "buying-guides": "Buying guides",
  explained: "Explained",
  compatibility: "Compatibility",
};

/**
 * @param {string} slug
 * @returns {string}
 */
export function postUrl(slug) {
  return `/blog/${slug}`;
}

/**
 * @param {string} slug
 * @returns {string}
 */
export function guideUrl(slug) {
  return `/guides/${slug}`;
}

/**
 * @returns {string}
 */
export function blogUrl() {
  return "/blog";
}

/**
 * @returns {string}
 */
export function guidesUrl() {
  return "/guides";
}

/**
 * Blog listing URL for one editorial category (or all posts).
 * @param {string} [category] One of the POST_CATEGORIES keys.
 * @param {number} [page] 1-based page; omitted for page 1.
 * @returns {string}
 */
export function blogCategoryUrl(category, page) {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (page && page > 1) query.set("page", String(page));
  const queryString = query.toString();
  return queryString ? `/blog?${queryString}` : "/blog";
}

/**
 * Display label for a blog category value; unknown values pass
 * through unchanged so a future category never renders blank.
 * @param {string} category
 * @returns {string}
 */
export function postCategoryLabel(category) {
  return POST_CATEGORIES[category] || category;
}

/**
 * A published date as readers see it, e.g. "10 December 2026".
 * Invalid or missing input renders as an empty string — never a
 * made-up date.
 * @param {string|null|undefined} isoString
 * @returns {string}
 */
export function formatPublishedDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
