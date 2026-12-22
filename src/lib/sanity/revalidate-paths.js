/**
 * Paths to purge when a Sanity document publishes/unpublishes.
 * Pure helper so the mapping is unit-testable without Next cache.
 * @param {{_type?:string, slug?:{current?:string}|string}} doc
 * @returns {Array<{path:string,type?:string}>}
 */
export function revalidationTargets(doc = {}) {
  const slug = typeof doc.slug === "string" ? doc.slug : doc.slug?.current;
  const targets = [
    { path: "/" },
    { path: "/blog" },
    { path: "/guides" },
    { path: "/sitemap.xml" },
    { path: "/brands" },
    { path: "/products" },
    { path: "/categories" },
  ];
  if (doc._type === "post" || doc._type === "guide" || doc._type === "questionGuide") {
    targets.push({ path: "/blog/[slug]", type: "page" });
    if (slug) targets.push({ path: `/blog/${slug}` });
  }
  if (doc._type === "brandProfile") {
    targets.push({ path: "/brands/[slug]", type: "page" });
    if (slug) targets.push({ path: `/brands/${slug}` });
  }
  if (doc._type === "productProfile") {
    targets.push({ path: "/products/[slug]", type: "page" });
    if (slug) targets.push({ path: `/products/${slug}` });
  }
  return targets;
}
