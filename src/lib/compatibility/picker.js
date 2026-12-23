import { productCardImage } from "../products/media.js";
import { sanityProfileCardImage } from "../sanity/images.js";

/**
 * The compatibility picker's view of one product: the smallest
 * shape the checker needs (identity, names, category/type and the
 * thumbnail image). Pure function, so it is unit-tested without a
 * database (tests/compatibility-picker.test.js). The page in
 * src/app/compatibility/page.js maps the loaded products through
 * it — the full product rows (with the primary_media embed) never
 * reach the client component.
 * @param {import("../products/queries").Product} product
 * @returns {{ id: string, name: string, slug: string,
 *   model: string|null, category_id: string, product_type_id: string,
 *   brandName: string|null,
 *   image: { src: string, alt: string } | null }}
 */
export function compatibilityProductView(product) {
  const image = productCardImage(product);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    model: product.model,
    category_id: product.category_id,
    product_type_id: product.product_type_id,
    brandName: product.brands?.name ?? null,
    brandSlug: product.brands?.slug ?? null,
    productTypeSlug: product.typeSlug ?? null,
    source: "catalogue",
    image: image ? { src: image.src, alt: image.alt } : null,
  };
}

/**
 * The checker's pick state: which product is selected, and
 * whether the compatibility modal is open for it. One product at
 * a time — there is no multi-product checking anywhere in this
 * flow.
 * @typedef {object} PickerState
 * @property {string|null} selectedSlug The selected product's slug.
 * @property {boolean} modalOpen Whether the modal is open.
 */

/**
 * The next picker state when a product is clicked: the product is
 * selected AND the compatibility modal opens for it right away,
 * so the user never has to scroll to find the device questions.
 * The button never just flips to "Selected" and leaves the user
 * wondering what to do next.
 * @param {PickerState} state
 * @param {{ slug: string }} product
 * @returns {PickerState}
 */
export function pickProductState(state, product) {
  return { selectedSlug: product.slug, modalOpen: true };
}

/**
 * The next picker state when the modal closes: the selection
 * stays exactly as it was — only the modal flag changes — so the
 * inline questions below still work for the same product.
 * @param {PickerState} state
 * @returns {PickerState}
 */
export function closeModalState(state) {
  return { ...state, modalOpen: false };
}

/** Picker view for a Sanity detailed productProfile (all 1,534). */
export function compatibilitySanityProductView(profile) {
  const image = sanityProfileCardImage(profile, profile.title);
  return {
    id: profile._id ?? profile.slug,
    name: profile.title,
    slug: profile.slug,
    model: profile.modelNumber ?? null,
    category_id: "smart-home",
    product_type_id: profile.productTypeSlug ?? "home-automation-device",
    productTypeSlug: profile.productTypeSlug ?? "home-automation-device",
    brandName: profile.brandSlug ? profile.brandSlug.replace(/-/g, " ") : null,
    brandSlug: profile.brandSlug ?? null,
    source: "sanity",
    summary: profile.summary ?? null,
    image: image ? { src: image.src, alt: image.alt } : null,
  };
}

/**
 * Validate compatibility product-list API parameters. The picker
 * only ever needs one small page, so limit is capped at the
 * visible page size and offset is bounded to the catalogue scale.
 * @param {URLSearchParams} searchParams
 * @returns {{ ok: true, slug: string|null, q: string, type: string, limit: number, offset: number } | { ok: false, error: string }}
 */
export function parseCompatibilityProductQuery(searchParams) {
  const slugRaw = searchParams.get("slug");
  const slug = slugRaw === null ? null : slugRaw.trim();
  if (slug !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: "Invalid product slug." };
  }
  const q = (searchParams.get("q") ?? "").trim();
  const type = (searchParams.get("type") ?? "all").trim() || "all";
  const limitRaw = searchParams.get("limit");
  const offsetRaw = searchParams.get("offset");
  const limit = limitRaw === null ? 48 : Number(limitRaw);
  const offset = offsetRaw === null ? 0 : Number(offsetRaw);
  if (q.length > 100) return { ok: false, error: "Search is too long." };
  if (type !== "all" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(type)) {
    return { ok: false, error: "Invalid product type." };
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 48) {
    return { ok: false, error: "Invalid limit." };
  }
  if (!Number.isInteger(offset) || offset < 0 || offset > 10000) {
    return { ok: false, error: "Invalid offset." };
  }
  return { ok: true, slug, q, type, limit, offset };
}

/**
 * Filter, sort and paginate picker products exactly as the
 * client-side picker did before the list moved behind an API:
 * substring search over name, brand and product type; exact type
 * filter; name order. Returns the full match total so the UI can
 * keep showing "N products" and honest show-more behaviour.
 * @param {Array<object>} products Picker product views.
 * @param {{ q?: string, type?: string, limit?: number, offset?: number }} query
 * @param {{ presorted?: boolean, typeOptions?: string[] }} [options]
 *   The cached catalogue is already name-sorted with precomputed
 *   type options, so the API passes those to avoid re-sorting and
 *   re-deriving options over all 1,534 products on every request.
 * @returns {{ products: Array<object>, total: number, typeOptions: string[], hasMore: boolean }}
 */
export function searchCompatibilityProducts(products, { q = "", type = "all", limit = 48, offset = 0 } = {}, { presorted = false, typeOptions = null } = {}) {
  const needle = q.trim().toLowerCase();
  const sorted = presorted ? products : [...products].sort((a, b) => a.name.localeCompare(b.name));
  const matches = sorted.filter((product) =>
    (type === "all" || product.productTypeSlug === type) &&
    (!needle || `${product.name} ${product.brandName ?? ""} ${product.productTypeSlug ?? ""}`.toLowerCase().includes(needle)));
  const page = matches.slice(offset, offset + limit);
  return {
    products: page,
    total: matches.length,
    typeOptions: typeOptions ?? [...new Set(sorted.map((p) => p.productTypeSlug).filter(Boolean))].sort(),
    hasMore: offset + page.length < matches.length,
  };
}
