import { getSanityClient } from "./client";

/**
 * GROQ queries for editorial content (Sanity).
 * Every query reads published content only. Product references inside
 * editorial content are product slugs (strings) — Sanity never owns
 * product data, so there are no cross-system references to resolve.
 */

/**
 * All published guides, newest first.
 * @returns {Promise<Array<object>>}
 */
export async function getGuides() {
  const client = getSanityClient();
  return client.fetch(
    `*[_type == "guide"] | order(publishedAt desc) {
      _id, title, "slug": slug.current, excerpt,
      categorySlug, publishedAt
    }`,
  );
}

/**
 * One guide by slug, with its portable-text body.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getGuideBySlug(slug) {
  const client = getSanityClient();
  return client.fetch(
    `*[_type == "guide" && slug.current == $slug][0] {
      _id, title, "slug": slug.current, excerpt, body,
      categorySlug, relatedProductSlugs, publishedAt
    }`,
    { slug },
  );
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
