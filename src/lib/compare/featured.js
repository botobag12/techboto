import { comparePageHref } from "./slug.js";

/**
 * Featured comparisons — deterministic same-type pairs picked from
 * the live catalogue for the homepage (Phase 5, homepage).
 *
 * There is no usage data to rank comparisons by, and popularity is
 * never invented — so the picks are curated by rule instead of by
 * ranking. The copy on the homepage says so.
 *
 * Pair-picking rule (deterministic — the same catalogue always
 * produces the same pairs):
 * 1. Group published products by product_type_id. Products with no
 *    type, category, slug or name are skipped.
 * 2. Within each type, sort by name ascending and take the first
 *    two — that type's pair. Types with fewer than two products are
 *    skipped.
 * 3. One pair per type, so a product never appears in two pairs.
 * 4. Round-robin across categories (categories in ascending id
 *    order, one pair per category per round, types within a category
 *    in ascending type-id order), so the picks spread across the
 *    catalogue instead of clustering in one category.
 * 5. Stop at `limit` pairs (default 3).
 *
 * A pair is always same-type, so its href is always a valid
 * comparison URL (the compare page enforces the same-type rule).
 * Pure function, unit-tested in tests/featured-comparisons.test.js.
 * @typedef {object} FeaturedComparison
 * @property {string} key Stable key for the pair (its compare slug).
 * @property {string} productTypeId The shared product type id.
 * @property {string} categoryId The category the pair belongs to.
 * @property {[import("../products/queries.js").Product, import("../products/queries.js").Product]} products The two products, name ascending.
 * @property {string} href The compare-page href (/compare/<slug>+<slug>).
 */

/**
 * Pick up to `limit` featured same-type comparison pairs from the
 * published catalogue.
 * @param {Array<import("../products/queries.js").Product>} [products]
 * @param {object} [options]
 * @param {number} [options.limit] Maximum pairs to return.
 * @returns {FeaturedComparison[]}
 */
export function pickFeaturedComparisons(products, { limit = 3 } = {}) {
  if (!Array.isArray(products) || products.length === 0) return [];
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 3;

  // Group usable products by product type.
  const byType = new Map();
  for (const product of products) {
    if (!product) continue;
    if (typeof product.slug !== "string" || !product.slug) continue;
    if (typeof product.name !== "string" || !product.name) continue;
    if (!product.product_type_id || !product.category_id) continue;
    if (!byType.has(product.product_type_id)) {
      byType.set(product.product_type_id, []);
    }
    byType.get(product.product_type_id).push(product);
  }

  // One candidate pair per type: the first two products, name
  // ascending. Types with fewer than two products are skipped.
  // Candidates are grouped by category for the round-robin below.
  const candidatesByCategory = new Map();
  for (const [productTypeId, members] of byType) {
    if (members.length < 2) continue;
    const sorted = [...members].sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    );
    const pair = sorted.slice(0, 2);
    const href = comparePageHref(pair.map((item) => item.slug));
    if (!href) continue;
    const categoryId = pair[0].category_id;
    if (!candidatesByCategory.has(categoryId)) {
      candidatesByCategory.set(categoryId, []);
    }
    candidatesByCategory.get(categoryId).push({
      key: href.slice("/compare/".length),
      productTypeId,
      categoryId,
      products: pair,
      href,
    });
  }

  // Deterministic order within each category, then round-robin
  // across categories (ascending category id) for variety.
  const categoryIds = [...candidatesByCategory.keys()].sort();
  for (const list of candidatesByCategory.values()) {
    list.sort((a, b) =>
      a.productTypeId < b.productTypeId
        ? -1
        : a.productTypeId > b.productTypeId
          ? 1
          : 0,
    );
  }

  const picked = [];
  let round = 0;
  while (picked.length < safeLimit) {
    let added = false;
    for (const categoryId of categoryIds) {
      if (picked.length >= safeLimit) break;
      const candidate = candidatesByCategory.get(categoryId)[round];
      if (candidate) {
        picked.push(candidate);
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}
