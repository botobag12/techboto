import { SITE_URL } from "@/lib/site";
import { getCategories } from "@/lib/products/queries";

// Sitemap — only routes that exist and are public. Category URLs come
// from the live catalogue; if Supabase is not configured, only the
// static routes are listed. Grows as more public pages are built.
export const revalidate = 3600;

/**
 * @returns {Promise<Array<{ url: string, lastModified: Date }>>}
 */
export default async function sitemap() {
  const staticPaths = ["", "/categories"];
  let categorySlugs = [];
  try {
    const categories = await getCategories();
    categorySlugs = categories.map((category) => category.slug);
  } catch {
    categorySlugs = [];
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
  ];
}
