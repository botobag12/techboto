import { getCompatibilityProducts } from "./queries.js";
import {
  compatibilityProductView,
  compatibilitySanityProductView,
} from "./picker.js";
import { listSanityProductProfiles } from "../directory/service.js";
import { getPublishedProductBySlug } from "../products/queries.js";

/**
 * All checkable compatibility products as picker views.
 *
 * Sanity detailed profiles win by slug; published catalogue rows
 * fill any slug Sanity does not carry — the same merge the
 * compatibility page used before the picker list moved behind
 * /api/compatibility/products. Underlying Sanity and public
 * Supabase GET reads are daily data-cached, so repeat API calls
 * filter the cached catalogue instead of repeating large joins.
 * @returns {Promise<Array<object>>}
 */
export async function loadCompatibilityProducts() {
  const [catalogueProducts, sanityProfiles] = await Promise.all([
    getCompatibilityProducts(),
    listSanityProductProfiles(),
  ]);
  const bySlug = new Map();
  for (const profile of sanityProfiles) {
    bySlug.set(profile.slug, compatibilitySanityProductView(profile));
  }
  for (const product of catalogueProducts) {
    if (!bySlug.has(product.slug)) {
      bySlug.set(product.slug, compatibilityProductView(product));
    }
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * One checkable product by slug for a share link, without loading
 * the whole catalogue into the page. Sanity detailed profiles win
 * over catalogue rows, matching loadCompatibilityProducts().
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function loadCompatibilityProductBySlug(slug) {
  const sanityProfiles = await listSanityProductProfiles({ slugs: [slug] });
  const profile = sanityProfiles.find((item) => item.slug === slug);
  if (profile) return compatibilitySanityProductView(profile);
  const product = await getPublishedProductBySlug(slug);
  return product ? compatibilityProductView(product) : null;
}
