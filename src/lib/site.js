/**
 * Canonical site URL for SEO (metadataBase, canonicals, sitemap,
 * JSON-LD). The www host is canonical — never the bare domain.
 */
import { SITE } from "./site-config.js";

export const SITE_URL = SITE.canonicalUrl;

/**
 * Default Open Graph image — the logo lockup (mark + wordmark +
 * tagline) on navy, 1200x630. Used by the root layout and as the
 * fallback wherever a page defines its own openGraph but has no
 * image of its own: a page-level openGraph object replaces the
 * layout's, so the default is NOT inherited there.
 */
export const DEFAULT_OG_IMAGE = {
  url: "/images/og-default.png",
  width: 1200,
  height: 630,
  alt: "TechBoto — Discover. Compare. Check Compatibility.",
};

/**
 * Strip a trailing "| TechBoto" (or "— TechBoto" / "- TechBoto")
 * suffix from a CMS SEO title. The root layout title template
 * ("%s | TechBoto") adds the suffix, so a stored seoTitle that
 * already carries it would render "… | TechBoto | TechBoto".
 * @param {string} title
 * @returns {string}
 */
export function stripTitleSuffix(title) {
  if (typeof title !== "string") return title;
  return title.replace(/\s*[|—–-]\s*TechBoto\s*$/i, "").trim();
}
