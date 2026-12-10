import { SITE_URL } from "@/lib/site";
import {
  getBrands,
  getCategories,
  getPublishedProductSlugs,
} from "@/lib/products/queries";

// Sitemap — only routes that exist and are public. Category, brand and
// product URLs come from the live catalogue; if Supabase is not
// configured, only the static routes are listed. Grows as more public
// pages are built. /search is deliberately excluded: result pages are
// noindex, so they do not belong in the sitemap.
export const revalidate = 3600;

/**
 * @returns {Promise<Array<{ url: string, lastModified: Date }>>}
 */
export default async function sitemap() {
  const staticPaths = [
    "",
    "/categories",
    "/about",
    "/methodology",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
  ];
  let categorySlugs = [];
  let brandSlugs = [];
  let productSlugs = [];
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
  ];
}
