import { SITE_URL } from "@/lib/site";
import {
  getBrands,
  getCategories,
  getPublishedProductSitemapEntries,
} from "@/lib/products/queries";
import { sitemapEntry } from "@/lib/seo/sitemap";
import { getSanityClient } from "@/lib/sanity/client";
import { buildDirectorySitemapQuery } from "@/lib/directory/sanity-queries";
import { getPublishedBlogPosts } from "@/lib/sanity/blog";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_SEED_BRANDS, NAS_SEED_PRODUCTS } from "@/lib/nas/catalogue";

// Sitemap — only routes that exist and are public. Category, brand and
// product URLs come from the live catalogue; if Supabase is not
// configured, only the static routes are listed. Grows as more public
// pages are built. /search is deliberately excluded: result pages are
// noindex, so they do not belong in the sitemap. /studio is likewise
// excluded: the embedded Sanity Studio is noindex and editor-only.
//
// `lastModified` is the page's real last change (the catalogue row's
// updated_at, an article's updatedAt/publishedAt), never the time
// this file was generated — Google ignores the field site-wide when
// it is not consistently accurate. Static pages have no stored
// change date, so they omit it rather than claim a false one.
export const revalidate = 2592000; // 30d safety TTL, targeted invalidation; see docs/architecture-low-write.md

/**
 * @returns {Promise<Array<{ url: string, lastModified?: Date }>>}
 */
export default async function sitemap() {
  const staticPaths = [
    "",
    "/categories",
    "/products",
    "/brands",
    "/compare",
    "/compatibility",
    "/blog",
    "/about",
    "/methodology",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
    "/affiliate-disclosure",
    "/disclaimer",
    "/data-accuracy",
    "/compatibility-methodology",
    "/editorial-policy",
  ];
  let categories = [];
  let brands = [];
  let products = [];
  let sanityDirectory = { brands: [], products: [], categories: [] };
  try {
    if (IS_NAS_SITE) throw new Error("NAS catalogue only");
    [categories, brands, products] = await Promise.all([
      getCategories(),
      getBrands(),
      getPublishedProductSitemapEntries(),
    ]);
  } catch {
    categories = [];
    brands = [];
    products = [];
  }
  try {
    if (IS_NAS_SITE) throw new Error("NAS catalogue only");
    const { query, params } = buildDirectorySitemapQuery();
    sanityDirectory =
      (await getSanityClient().fetch(query, params, { next: { revalidate: 2592000 } })) ?? sanityDirectory;
  } catch {
    // Sanity unreachable: catalogue sitemap only, never invented URLs.
  }
  // Detailed Sanity profiles are indexable; approved basic listings
  // are deliberately absent here (noindex by construction).
  const brandSlugs = new Set(brands.map((b) => b.slug));
  const productSlugs = new Set(products.map((p) => p.slug));
  const sanityBrands = (sanityDirectory.brands ?? []).filter(
    (b) => b.slug && !brandSlugs.has(b.slug),
  );
  const sanityProducts = (sanityDirectory.products ?? []).filter(
    (p) => p.slug && !productSlugs.has(p.slug),
  );

  const blogPosts = await getPublishedBlogPosts().catch(() => []);
  const seedBrands = IS_NAS_SITE ? NAS_SEED_BRANDS.filter((b) => !brandSlugs.has(b.slug) && !sanityBrands.some((x) => x.slug === b.slug)) : [];
  const seedProducts = IS_NAS_SITE ? NAS_SEED_PRODUCTS.filter((p) => !productSlugs.has(p.slug) && !sanityProducts.some((x) => x.slug === p.slug)) : [];
  const categoryEntries = categories.length ? categories : IS_NAS_SITE ? [{ slug: SITE.categorySlug }] : [];
  return [
    ...staticPaths.map((path) =>
      sitemapEntry(`${SITE_URL}${path === "" ? "/" : path}`),
    ),
    ...categoryEntries.map((category) =>
      sitemapEntry(
        `${SITE_URL}/categories/${category.slug}`,
        category.updated_at,
      ),
    ),
    ...brands.map((brand) =>
      sitemapEntry(`${SITE_URL}/brands/${brand.slug}`, brand.updated_at),
    ),
    ...products.map((product) =>
      sitemapEntry(
        `${SITE_URL}/products/${product.slug}`,
        product.updated_at,
      ),
    ),
    ...sanityBrands.map((brand) =>
      sitemapEntry(
        `${SITE_URL}/brands/${brand.slug}`,
        brand.lastVerifiedAt || brand._updatedAt,
      ),
    ),
    ...blogPosts.map((post) =>
      sitemapEntry(`${SITE_URL}/blog/${post.slug}`, post.updatedAt || post.publishedAt),
    ),
    ...seedBrands.map((brand) => sitemapEntry(`${SITE_URL}/brands/${brand.slug}`)),
    ...seedProducts.map((product) => sitemapEntry(`${SITE_URL}/products/${product.slug}`)),
    ...sanityProducts.map((product) =>
      sitemapEntry(
        `${SITE_URL}/products/${product.slug}`,
        product.lastVerifiedAt || product._updatedAt,
      ),
    ),
  ];
}
