/**
 * NAS structured-catalogue adapter (one database, section isolation).
 *
 * Supabase is the single database for every TechBoto section. The
 * NAS section is the `nas-storage` category (categories.slug is the
 * site_key for catalogue data); Smart Home is `smart-home`. This
 * module maps NAS rows read from that shared database into the
 * shapes the NAS listings/search/compare/compatibility surfaces
 * already consume, and refuses any row that does not belong to the
 * NAS category, so a Smart Home row can never be rendered as NAS
 * data even if a query forgets its filter.
 *
 * Editorial fields that have no Supabase column yet (verdict,
 * strengths, considerations, setup notes, FAQs) stay in the code
 * catalogue / Sanity until a schema home exists; this adapter is
 * the structured half (identity, specs, sources, media, price
 * position) and must not be used to blank editorial content.
 */

export const NAS_CATEGORY_SLUG = "nas-storage";

/**
 * Legacy typed NAS-device definitions (migration 0012) whose type
 * cannot hold the catalogue's exact descriptive text. The SQL pack
 * stores that text under `<key>_detail`; readers normalise back to
 * the canonical key and the detail value wins.
 */
export const NAS_DETAIL_SPEC_SUFFIX = "_detail";

/**
 * Canonical spec key for a stored definition key.
 * @param {string} key Stored definition key.
 * @returns {string} Canonical key.
 */
export function canonicalNasSpecKey(key) {
  return key.endsWith(NAS_DETAIL_SPEC_SUFFIX)
    ? key.slice(0, -NAS_DETAIL_SPEC_SUFFIX.length)
    : key;
}

/**
 * Normalise joined product_specifications rows into a specs map.
 * Rows: { value_display, value_text, value_number, value_boolean,
 * value_json, is_verified, specification_definitions: { key } }
 * (or a flat `key`). Only verified rows count; a `_detail` row
 * overrides the legacy typed row for the same canonical key.
 * @param {Array<object>} rows Joined spec rows for one product.
 * @returns {Record<string, string>} Canonical key → display value.
 */
export function normalizeNasSpecRows(rows) {
  const specs = {};
  const detailKeys = new Set();
  for (const row of rows ?? []) {
    if (row.is_verified === false) continue;
    const storedKey = row.specification_definitions?.key ?? row.key;
    if (!storedKey) continue;
    const value =
      row.value_display ??
      row.value_text ??
      (row.value_number != null ? String(row.value_number) : null) ??
      (row.value_boolean != null ? String(row.value_boolean) : null) ??
      (Array.isArray(row.value_json) ? row.value_json.join(", ") : null);
    if (value == null || value === "") continue;
    const canonical = canonicalNasSpecKey(storedKey);
    const isDetail = storedKey !== canonical;
    if (!isDetail && detailKeys.has(canonical)) continue;
    if (isDetail) detailKeys.add(canonical);
    specs[canonical] = String(value);
  }
  return specs;
}

/**
 * Map one Supabase product row (with joined brand/type/category)
 * to the NAS catalogue shape, or null when the row is not a
 * published NAS product. The category check is the isolation
 * guard: anything outside `nas-storage` is rejected, never shown.
 * @param {object} row Product row with brands/product_types/categories joins.
 * @param {object} [extras]
 * @param {Array<object>} [extras.specRows] Joined spec rows.
 * @param {Array<object>} [extras.sources] product_sources rows.
 * @param {object|null} [extras.primaryMedia] product_media row.
 * @returns {object|null} NAS catalogue product or null.
 */
export function mapNasDbProduct(row, extras = {}) {
  if (!row || row.status !== "published") return null;
  const categorySlug = row.categories?.slug ?? row.category_slug ?? null;
  if (categorySlug !== NAS_CATEGORY_SLUG) return null;
  const brandSlug = row.brands?.slug ?? row.brand_slug ?? null;
  const productTypeSlug = row.product_types?.slug ?? row.product_type_slug ?? null;
  if (!row.slug || !brandSlug || !productTypeSlug) return null;
  const specs = normalizeNasSpecRows(extras.specRows ?? []);
  return {
    slug: row.slug,
    name: row.name,
    displayName: row.name,
    model: row.model ?? null,
    tagline: row.tagline ?? null,
    description: row.description ?? null,
    brandSlug,
    brandName: row.brands?.name ?? row.brand_name ?? brandSlug,
    productTypeSlug,
    categorySlug: NAS_CATEGORY_SLUG,
    // Relative position only; exact prices never leave the backend.
    pricePosition: row.price_position ?? null,
    releaseDate: row.release_date ?? null,
    specs,
    sources: (extras.sources ?? []).map((source) => ({
      title: source.title,
      publisher: source.publisher ?? null,
      url: source.url,
      source_type: source.source_type,
      accessed_at: source.accessed_at ?? null,
    })),
    media: extras.primaryMedia ?? null,
    searchText: [row.name, row.model, row.brands?.name, productTypeSlug]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
    source: "supabase",
  };
}

/**
 * Build the NAS catalogue view from database rows and reconcile
 * counts. Rows from other sections are dropped and counted, never
 * merged in.
 * @param {Array<object>} productRows Joined product rows.
 * @param {object} [options]
 * @param {Map<string, Array<object>>} [options.specRowsByProductId]
 * @param {Map<string, Array<object>>} [options.sourcesByProductId]
 * @param {number} [options.expectedProducts] Expected published count.
 * @param {number} [options.expectedBrands] Expected distinct brands.
 * @returns {{ products: Array<object>, brands: Array<object>,
 *   productCount: number, brandCount: number, rejectedRows: number,
 *   countsMatch: boolean|null }}
 */
export function buildNasDbCatalogue(productRows, options = {}) {
  const products = [];
  let rejectedRows = 0;
  for (const row of productRows ?? []) {
    const mapped = mapNasDbProduct(row, {
      specRows: options.specRowsByProductId?.get(row.id) ?? [],
      sources: options.sourcesByProductId?.get(row.id) ?? [],
    });
    if (mapped) products.push(mapped);
    else rejectedRows += 1;
  }
  const brandMap = new Map();
  for (const product of products) {
    const brand = brandMap.get(product.brandSlug) ?? {
      slug: product.brandSlug,
      name: product.brandName,
      productCount: 0,
      productSlugs: [],
    };
    brand.productCount += 1;
    brand.productSlugs.push(product.slug);
    brandMap.set(product.brandSlug, brand);
  }
  const brands = [...brandMap.values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const countsMatch =
    options.expectedProducts == null && options.expectedBrands == null
      ? null
      : products.length === (options.expectedProducts ?? products.length) &&
        brands.length === (options.expectedBrands ?? brands.length);
  return {
    products,
    brands,
    productCount: products.length,
    brandCount: brands.length,
    rejectedRows,
    countsMatch,
  };
}
