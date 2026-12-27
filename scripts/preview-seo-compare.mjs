/**
 * Robots comparison for preview verification.
 *
 * Preview hosts intentionally serve stricter robots directives
 * (`noindex, nofollow`) than production so preview URLs cannot be
 * indexed. That tightening is not SEO drift. Loosening a baseline
 * restriction, dropping a restrictive directive, or serving an
 * indexable preview page is drift and must fail verification.
 */

const RESTRICTIVE = new Set([
  "noindex",
  "nofollow",
  "none",
  "nosnippet",
  "noarchive",
  "noimageindex",
  "notranslate",
  "noodp",
  "noydir",
]);

/**
 * @param {string | null | undefined} value
 * @returns {Set<string>}
 */
function robotsTokens(value) {
  return new Set(
    String(value || "")
      .toLowerCase()
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean),
  );
}

/**
 * Whether preview robots is an acceptable tightening of baseline.
 * Preview must be noindex (or none), retain every restrictive
 * baseline directive, and must not re-enable index/follow where
 * baseline disabled them.
 * @param {string | null | undefined} preview
 * @param {string | null | undefined} baseline
 * @returns {boolean}
 */
export function previewRobotsAcceptable(preview, baseline) {
  const previewTokens = robotsTokens(preview);
  const baselineTokens = robotsTokens(baseline);

  if (!previewTokens.has("noindex") && !previewTokens.has("none")) {
    return false;
  }
  if (previewTokens.has("index") && (baselineTokens.has("noindex") || baselineTokens.has("none"))) {
    return false;
  }
  if (previewTokens.has("follow") && (baselineTokens.has("nofollow") || baselineTokens.has("none"))) {
    return false;
  }
  // `none` is shorthand for noindex+nofollow, so it satisfies both.
  const previewHas = (token) =>
    previewTokens.has(token) ||
    (previewTokens.has("none") && (token === "noindex" || token === "nofollow"));

  for (const token of baselineTokens) {
    if (RESTRICTIVE.has(token) && !previewHas(token)) return false;
  }
  return true;
}
