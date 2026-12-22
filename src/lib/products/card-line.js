/**
 * The single line of text under a product name on listing cards.
 *
 * Owner direction (2026-12-22): cards are image-dominant — product
 * image, product name, and one line only (the SEO/recommendation
 * line), never a paragraph. Preference order: the authoritative
 * verdict headline ("We recommend …"), then the profile SEO title
 * (site suffix stripped), then the catalogue tagline's first
 * sentence. The card truncates to one visual line; this helper only
 * picks and tidies the text, it never invents a claim.
 * @param {object|null|undefined} profile Sanity productProfile summary.
 * @param {object|null|undefined} product Catalogue/synthetic product row.
 * @returns {string|null}
 */
export function productCardLine(profile, product) {
  const headline = profile?.verdict?.headline?.trim();
  if (headline) return headline;

  const seoTitle = profile?.seoTitle?.trim();
  if (seoTitle) {
    return seoTitle.replace(/\s*[|–—-]\s*TechBoto\s*$/i, "").trim() || null;
  }

  const tagline = product?.tagline?.trim();
  if (tagline) {
    const firstSentence = tagline.split(/(?<=[.!?])\s+/)[0]?.trim();
    return firstSentence || tagline;
  }

  return null;
}
