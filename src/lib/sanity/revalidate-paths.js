/**
 * Paths to purge when a Sanity document publishes/unpublishes.
 * Pure helper so the mapping is unit-testable without Next cache.
 *
 * Narrow by design (2026-12-26 Durable Objects incident): the old
 * mapping revalidated `/products/[slug]` with type "page" — every
 * product page — plus seven listing paths and the merged-dataset
 * tags on EVERY publish, on BOTH sites. Each invalidated page a
 * crawler then re-walked rewrote its Response Store metadata in
 * the SQLite Durable Object, exhausting the 100,000
 * rows_written/day free-tier limit. Now a publish invalidates
 * only its own detail page and the listings that actually show
 * it. Listing pages refresh within their 7-day ISR window or on
 * the next relevant publish.
 * @param {{_type?:string, slug?:{current?:string}|string}} doc
 * @returns {Array<{path:string,type?:string}>}
 */
export function revalidationTargets(doc = {}) {
  const slug = typeof doc.slug === "string" ? doc.slug : doc.slug?.current;
  switch (doc._type) {
    case "post":
    case "guide":
    case "questionGuide": {
      const targets = [{ path: "/" }, { path: "/blog" }, { path: "/sitemap.xml" }];
      if (slug) targets.push({ path: `/blog/${slug}` });
      return targets;
    }
    case "brandProfile": {
      const targets = [{ path: "/brands" }, { path: "/products" }, { path: "/sitemap.xml" }];
      if (slug) targets.push({ path: `/brands/${slug}` });
      return targets;
    }
    case "productProfile": {
      const targets = [{ path: "/products" }, { path: "/brands" }, { path: "/sitemap.xml" }];
      if (slug) targets.push({ path: `/products/${slug}` });
      return targets;
    }
    default:
      return [];
  }
}

/**
 * Whether a publish should also invalidate the merged
 * listing/compatibility datasets. Only directory documents feed
 * those datasets; a blog publish must not stale them.
 * @param {{_type?:string}} doc
 * @returns {boolean}
 */
export function revalidatesDirectoryDatasets(doc = {}) {
  return doc._type === "brandProfile" || doc._type === "productProfile";
}

/**
 * Whether a document belongs to this site. Both Workers receive
 * every Sanity webhook (one project); a NAS publish must not
 * invalidate Smart Home and vice versa. Documents without a
 * siteSection are legacy Smart Home documents.
 * @param {{siteSection?:string}} doc
 * @param {string} siteKey
 * @returns {boolean}
 */
export function documentBelongsToSite(doc = {}, siteKey) {
  if (!doc.siteSection) return siteKey === "smart-home";
  return doc.siteSection === siteKey;
}
