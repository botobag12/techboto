import { productCardImage } from "../products/media.js";
import { sanityProfileCardImage } from "../sanity/images.js";
import { SITE } from "../site-config.js";

/**
 * Picker thumbnails render at 44 CSS pixels. Sanity card images are
 * generated at 800px for listing cards, which makes every picker
 * result download far more than it can display; request a retina
 * thumbnail instead. Non-Sanity/local images are unchanged.
 * @param {string|null|undefined} src
 * @returns {string|null}
 */
export function compatibilityThumbnailSrc(src) {
  if (!src) return null;
  try {
    const url = new URL(src);
    if (url.hostname !== "cdn.sanity.io") return src;
    url.searchParams.set("w", "160");
    url.searchParams.set("auto", "format");
    url.searchParams.set("q", "75");
    return url.toString();
  } catch {
    return src;
  }
}

/**
 * @param {{src:string,alt:string}|null} image
 * @returns {{src:string|null,alt:string}|null}
 */
function pickerImage(image) {
  return image ? { src: compatibilityThumbnailSrc(image.src), alt: image.alt } : null;
}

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
    image: pickerImage(image),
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
    category_id: SITE.categorySlug,
    product_type_id: profile.productTypeSlug ?? SITE.types[0][0],
    productTypeSlug: profile.productTypeSlug ?? SITE.types[0][0],
    brandName: profile.brandSlug ? profile.brandSlug.replace(/-/g, " ") : null,
    brandSlug: profile.brandSlug ?? null,
    source: "sanity",
    summary: profile.summary ?? null,
    image: pickerImage(image),
  };
}

/**
 * Validate compatibility product-list API parameters. The picker
 * only ever needs one small page, so limit is capped at the
 * visible page size and offset is bounded to the catalogue scale.
 * @param {URLSearchParams} searchParams
 * @returns {{ ok: true, slug: string|null, view: string|null, q: string, type: string, limit: number, offset: number } | { ok: false, error: string }}
 */
export function parseCompatibilityProductQuery(searchParams) {
  const slugRaw = searchParams.get("slug");
  const slug = slugRaw === null ? null : slugRaw.trim();
  if (slug !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: "Invalid product slug." };
  }
  const view = searchParams.get("view");
  if (view !== null && view !== "index") {
    return { ok: false, error: "Invalid view." };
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
  return { ok: true, slug, view, q, type, limit, offset };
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


/**
 * Slim list view: no summary/model payload in search results. The
 * summary is fetched by slug in the background only after selection,
 * so questions/modal never wait for it.
 * @param {object} product
 * @returns {object}
 */
export function compatibilityPickerListView(product) {
  const { summary, ...listProduct } = product;
  return {
    ...listProduct,
    id: product.slug,
    image: pickerImage(product.image),
  };
}

const SANITY_IMAGE_PREFIX = "https://cdn.sanity.io/images/";

/**
 * @param {string|null|undefined} src
 * @returns {string|null}
 */
function compactImageSrc(src) {
  const thumb = compatibilityThumbnailSrc(src);
  if (!thumb?.startsWith(SANITY_IMAGE_PREFIX)) return thumb;
  const url = new URL(thumb);
  return `sanity:${url.pathname.replace(/^\/images\//, "")}`;
}

/**
 * @param {string} src
 * @returns {string}
 */
function expandImageSrc(src) {
  if (!src.startsWith("sanity:")) return src;
  return `${SANITY_IMAGE_PREFIX}${src.slice(7)}?w=160&auto=format&q=75`;
}

/**
 * Compact tuple index for instant in-browser search. Dictionaries
 * avoid repeating brand/type/category strings 1,534 times. Tuple:
 * [slug, name, brandIndex, typeIndex, sourceCode, imageSrc,
 *  categoryIndex, productTypeIndex, brandSlugIndex]
 * @param {Array<object>} products Presorted picker products.
 * @param {string[]} [typeOptions]
 * @returns {object}
 */
export function buildCompatibilityProductIndex(products, typeOptions = null) {
  const dictionaries = { brands: [], brandSlugs: [], types: [], categories: [], productTypes: [] };
  const indexes = { brands: new Map(), brandSlugs: new Map(), types: new Map(), categories: new Map(), productTypes: new Map() };
  const intern = (kind, value) => {
    const key = value ?? null;
    if (!indexes[kind].has(key)) {
      indexes[kind].set(key, dictionaries[kind].length);
      dictionaries[kind].push(key);
    }
    return indexes[kind].get(key);
  };
  const rows = products.map((product) => [
    product.slug,
    product.name,
    intern("brands", product.brandName ?? null),
    intern("types", product.productTypeSlug ?? null),
    product.source === "sanity" ? 1 : 0,
    compactImageSrc(product.image?.src),
    intern("categories", product.category_id ?? null),
    intern("productTypes", product.product_type_id ?? null),
    intern("brandSlugs", product.brandSlug ?? null),
  ]);
  return {
    ok: true,
    total: products.length,
    typeOptions: typeOptions ?? [...new Set(products.map((p) => p.productTypeSlug).filter(Boolean))].sort(),
    dictionaries,
    products: rows,
  };
}

/**
 * Decode the compact index once, precomputing each search haystack.
 * @param {object} payload
 * @returns {Array<object>}
 */
export function decodeCompatibilityProductIndex(payload) {
  const d = payload?.dictionaries ?? {};
  return (payload?.products ?? []).map((row) => {
    const [slug, name, brandIndex, typeIndex, sourceCode, imageSrc, categoryIndex, productTypeIndex, brandSlugIndex] = row;
    const brandName = d.brands?.[brandIndex] ?? null;
    const productTypeSlug = d.types?.[typeIndex] ?? null;
    return {
      id: slug,
      slug,
      name,
      model: null,
      category_id: d.categories?.[categoryIndex] ?? null,
      product_type_id: d.productTypes?.[productTypeIndex] ?? null,
      brandName,
      brandSlug: d.brandSlugs?.[brandSlugIndex] ?? null,
      productTypeSlug,
      source: sourceCode === 1 ? "sanity" : "catalogue",
      image: imageSrc ? { src: expandImageSrc(imageSrc), alt: `${name} product image` } : null,
      searchText: `${name} ${brandName ?? ""} ${productTypeSlug ?? ""}`.toLowerCase(),
    };
  });
}

/**
 * Local equivalent of searchCompatibilityProducts over decoded rows.
 * Filtering 1,534 precomputed haystacks is sub-millisecond; no
 * network, debounce or string rebuilding per keystroke.
 * @param {Array<object>} products Decoded index rows.
 * @param {{ q?: string, type?: string, limit?: number, offset?: number }} query
 * @returns {{ products: Array<object>, total: number, hasMore: boolean }}
 */
export function searchCompatibilityIndex(products, { q = "", type = "all", limit = 48, offset = 0 } = {}) {
  const needle = q.trim().toLowerCase();
  const matches = [];
  for (const product of products) {
    if (type !== "all" && product.productTypeSlug !== type) continue;
    if (needle && !product.searchText.includes(needle)) continue;
    matches.push(product);
  }
  const page = matches.slice(offset, offset + limit);
  return { products: page, total: matches.length, hasMore: offset + page.length < matches.length };
}


/**
 * Fetch with a hard deadline. Picker requests must never leave the
 * tool in an indefinite loading state when a Worker/network request
 * hangs; callers turn TimeoutError into a clear retry message.
 * @param {string} url
 * @param {object} [options]
 * @param {number} [timeoutMs]
 * @param {typeof fetch} [fetchImpl]
 * @returns {Promise<Response>}
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = 8000, fetchImpl = fetch) {
  const controller = new AbortController();
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort(externalSignal.reason);
  if (externalSignal?.aborted) controller.abort(externalSignal.reason);
  else externalSignal?.addEventListener("abort", onExternalAbort, { once: true });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (timedOut) {
      const timeoutError = new Error("Product request timed out.");
      timeoutError.name = "TimeoutError";
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
