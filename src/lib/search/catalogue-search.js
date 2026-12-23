import {
  applyListingFilters,
  parseListingFilters,
} from "../directory/listing-filters.js";

/**
 * Full-catalogue search over the cached listing datasets.
 *
 * The old search queried only Supabase catalogue products, so a
 * brand whose detailed profiles live in Sanity (Aqara: 20 detailed
 * products, 2 catalogue rows) showed 2 results. This searches the
 * same merged, daily-cached rows /products and /brands render —
 * every detailed product and brand — plus the static category
 * taxonomy and published article summaries. Pure transform: the
 * page loads cached datasets, this filters them. Rows carry no
 * exact prices or private fields (see listing-rows).
 */
/** @param {unknown} value @returns {string} */
function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * @param {string} text Haystack.
 * @param {string} query Query words, all must match.
 * @returns {boolean}
 */
function matchesText(text, query) {
  const hay = normalize(text);
  return normalize(query).split(" ").filter(Boolean).every((w) => hay.includes(w));
}

/**
 * @param {object} input
 * @param {object[]} input.productRows merged product listing rows
 * @param {object[]} input.brandRows merged brand listing rows
 * @param {Array<[string,string,string]>} [input.types] [slug,name,blurb]
 * @param {object[]} [input.posts] published article summaries
 * @param {string} input.q query
 * @param {number} [input.page]
 * @param {number} [input.pageSize]
 * @returns {object} Paged products plus brand/category/article matches.
 */
export function searchCatalogue({
  productRows = [],
  brandRows = [],
  types = [],
  posts = [],
  q,
  page = 1,
  pageSize = 12,
}) {
  const filters = parseListingFilters({ q, page, perPage: pageSize });
  const products = applyListingFilters(productRows, filters);
  const brands = applyListingFilters(
    brandRows,
    parseListingFilters({ q, perPage: 8 }),
  );
  const categories = types
    .filter(([slug, name, blurb]) =>
      matchesText(`${name} ${slug.replace(/-/g, " ")} ${blurb ?? ""}`, q),
    )
    .map(([slug, name]) => ({ slug, name, href: `/products?type=${slug}` }));
  const articles = posts
    .filter((post) =>
      matchesText(`${post.title} ${post.excerpt ?? ""} ${post.category ?? ""}`, q),
    )
    .slice(0, 6)
    .map((post) => ({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt ?? null,
      href: `/blog/${post.slug}`,
    }));
  return { products, brands: brands.items, brandTotal: brands.total, categories, articles };
}
