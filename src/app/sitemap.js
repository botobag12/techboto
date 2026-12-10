import { SITE_URL } from "@/lib/site";
import {
  getBrands,
  getCategories,
  getPublishedProductSlugs,
} from "@/lib/products/queries";
import { getGuides, getPosts } from "@/lib/sanity/queries";

// Sitemap — only routes that exist and are public. Category, brand and
// product URLs come from the live catalogue; if Supabase is not
// configured, only the static routes are listed. Grows as more public
// pages are built. /search is deliberately excluded: result pages are
// noindex, so they do not belong in the sitemap. /studio is likewise
// excluded: the embedded Sanity Studio is noindex and editor-only.
export const revalidate = 3600;

/**
 * @returns {Promise<Array<{ url: string, lastModified: Date }>>}
 */
export default async function sitemap() {
  const staticPaths = [
    "",
    "/categories",
    "/blog",
    "/guides",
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
  let categorySlugs = [];
  let brandSlugs = [];
  let productSlugs = [];
  let postSlugs = [];
  let guideSlugs = [];
  try {
    const [categories, brands, products] = await Promise.all([
      getCategories(),
      getBrands(),
      getPublishedProductSlugs(),
    ]);
    categorySlugs = categories.map((category) => category.slug);
    brandSlugs = brands.map((brand) => brand.slug);
    productSlugs = products;
  } catch {
    categorySlugs = [];
    brandSlugs = [];
    productSlugs = [];
  }

  // Editorial URLs (Sanity). If Sanity is not configured, only the
  // /blog and /guides landing pages are listed — the sitemap must
  // never fail for that.
  try {
    const [posts, guides] = await Promise.all([
      getPosts({ limit: 1000, offset: 0 }),
      getGuides(),
    ]);
    postSlugs = posts.map((post) => ({
      slug: post.slug,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : null,
    }));
    guideSlugs = guides.map((guide) => ({
      slug: guide.slug,
      lastModified: guide.publishedAt ? new Date(guide.publishedAt) : null,
    }));
  } catch {
    postSlugs = [];
    guideSlugs = [];
  }

  const now = new Date();
  return [
    ...staticPaths.map((path) => ({
      url: `${SITE_URL}${path === "" ? "/" : path}`,
      lastModified: now,
    })),
    ...categorySlugs.map((slug) => ({
      url: `${SITE_URL}/categories/${slug}`,
      lastModified: now,
    })),
    ...brandSlugs.map((slug) => ({
      url: `${SITE_URL}/brands/${slug}`,
      lastModified: now,
    })),
    ...productSlugs.map((slug) => ({
      url: `${SITE_URL}/products/${slug}`,
      lastModified: now,
    })),
    ...postSlugs.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.lastModified ?? now,
    })),
    ...guideSlugs.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: guide.lastModified ?? now,
    })),
  ];
}
