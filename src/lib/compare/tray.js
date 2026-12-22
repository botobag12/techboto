import { productCardImage } from "../products/media.js";
import { compareTraySchema } from "../utils/validation.js";

/**
 * Compare tray state helpers (pure — no React, no browser APIs).
 *
 * The tray is client-side state only: the products being compared
 * live in localStorage (see src/components/compare/CompareContext.js)
 * and the comparison itself is addressed by URL
 * (src/lib/compare/slug.js). Nothing here touches the database —
 * saved comparisons arrive with user accounts in Phase 8. Pure
 * functions, unit-tested in tests/compare.test.js.
 */

export const COMPARE_STORAGE_KEY = "techboto-compare-tray-v1";
export const MAX_COMPARE_PRODUCTS = 4;
export const MIN_COMPARE_PRODUCTS = 2;

/**
 * The tray item stored for one product: the smallest snapshot the
 * tray needs to render (name, brand, thumbnail) without refetching.
 * The full product is always re-loaded from the database on the
 * compare page itself, so the tray never goes stale.
 * @param {import("../products/queries").Product} product
 * @returns {import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>}
 */
export function trayItemFromProduct(product) {
  const image = product.card_image ?? productCardImage(product);
  return {
    id: String(product.id),
    slug: product.slug,
    name: product.name,
    model: product.model ?? null,
    brandName: product.brands ? product.brands.name : null,
    imageSrc: image ? image.src : null,
    imageAlt: image ? image.alt : null,
  };
}

/**
 * Parse the raw localStorage value back into tray items. Anything
 * unparseable, wrongly shaped, or over the 4-product limit is
 * discarded (an empty tray) rather than repaired — stored state is
 * never trusted.
 * @param {string|null|undefined} raw
 * @returns {Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>}
 */
export function loadTrayItems(raw) {
  if (typeof raw !== "string" || raw === "") return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  const result = compareTraySchema.safeParse(parsed);
  return result.success ? result.data : [];
}

/**
 * Serialise tray items for localStorage.
 * @param {Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>} items
 * @returns {string}
 */
export function serialiseTrayItems(items) {
  return JSON.stringify(items);
}

/**
 * Add one item to the tray, enforcing the 4-product cap and
 * de-duplication by slug. Returns the new list plus whether the
 * item was added and why not, so the UI can explain a refusal.
 * @param {Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>} items
 * @param {import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>} item
 * @returns {{ items: Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>, added: boolean, reason: "already-added"|"full"|null }}
 */
export function addTrayItem(items, item) {
  if (items.some((existing) => existing.slug === item.slug)) {
    return { items, added: false, reason: "already-added" };
  }
  if (items.length >= MAX_COMPARE_PRODUCTS) {
    return { items, added: false, reason: "full" };
  }
  return { items: [...items, item], added: true, reason: null };
}

/**
 * Remove one item from the tray, by slug.
 * @param {Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>} items
 * @param {string} slug
 * @returns {Array<import("zod").infer<typeof import("../utils/validation").compareTrayItemSchema>>}
 */
export function removeTrayItem(items, slug) {
  return items.filter((item) => item.slug !== slug);
}
