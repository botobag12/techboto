/**
 * Sitemap entry helpers.
 *
 * `lastModified` must say when the page itself last changed, never
 * when the sitemap was generated: Google only uses the value when it
 * is consistently and verifiably accurate, and stamping every URL
 * with the generation time teaches it to ignore the field for the
 * whole site. When no truthful date is known, omit the field.
 */

/**
 * Parse a stored timestamp into a Date, or null when missing/invalid.
 * @param {string|Date|null|undefined} value
 * @returns {Date|null}
 */
export function parseLastModified(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * One sitemap entry; `lastModified` is included only when a real
 * modification date is known.
 * @param {string} url
 * @param {string|Date|null|undefined} [lastModified]
 * @returns {{ url: string, lastModified?: Date }}
 */
export function sitemapEntry(url, lastModified) {
  const date = parseLastModified(lastModified);
  return date ? { url, lastModified: date } : { url };
}
