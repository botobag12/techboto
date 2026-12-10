/**
 * Slug helpers (SECURITY.md §5).
 *
 * Slugs are generated server-side from names and checked for
 * uniqueness; user-supplied slugs are normalised and validated
 * against ^[a-z0-9-]+$. A slug is never trusted from the client
 * without passing through here first.
 */

/**
 * Normalise a name or user-supplied slug into a URL slug:
 * lowercase, non-alphanumerics become hyphens, repeated hyphens
 * collapse, leading/trailing hyphens are trimmed.
 * @param {string} value - The name or candidate slug.
 * @returns {string} The slug (empty when nothing usable remains).
 */
export function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @param {unknown} value - A candidate slug.
 * @returns {boolean} True when the value matches ^[a-z0-9-]+$ and is
 *   not empty.
 */
export function isValidSlug(value) {
  return typeof value === "string" && /^[a-z0-9-]+$/.test(value);
}
