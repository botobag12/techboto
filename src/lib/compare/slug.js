import {
  compareSlugSchema,
  productSlugSchema,
} from "../utils/validation.js";

/**
 * Compare-page URL encoding.
 *
 * A comparison is addressed by its product slugs, joined with "+"
 * (e.g. `/compare/canon-eos-r6-mark-ii+sony-a7-iv`). "+" is not a
 * valid slug character, so the join is unambiguous, and slugs are
 * sorted alphabetically so the same set of products always produces
 * the same URL — the URL is the shareable comparison, no account or
 * database row is needed. Visiting a shared URL loads the same
 * comparison. Pure functions, unit-tested in tests/compare.test.js.
 */

/**
 * The canonical URL slug for a set of products, or null when the set
 * cannot be a comparison (fewer than 2, more than 4, a bad slug, or
 * a duplicate). The returned slugs are sorted alphabetically.
 * @param {string[]} slugs
 * @returns {string|null}
 */
export function encodeCompareSlug(slugs) {
  if (!Array.isArray(slugs)) return null;
  const unique = [...new Set(slugs)];
  if (unique.length < 2 || unique.length > 4) return null;
  if (!unique.every((slug) => productSlugSchema.safeParse(slug).success)) {
    return null;
  }
  return [...unique].sort().join("+");
}

/**
 * Parse a compare-page URL slug back into its product slugs
 * (alphabetical order), or null when the slug is not a valid
 * comparison address.
 * @param {string} slug
 * @returns {string[]|null}
 */
export function decodeCompareSlug(slug) {
  if (typeof slug !== "string") return null;
  if (!compareSlugSchema.safeParse(slug).success) return null;
  return [...slug.split("+")].sort();
}

/**
 * The compare-page href for a set of products, or null when the set
 * cannot be a comparison.
 * @param {string[]} slugs
 * @returns {string|null}
 */
export function comparePageHref(slugs) {
  const encoded = encodeCompareSlug(slugs);
  return encoded === null ? null : `/compare/${encoded}`;
}
