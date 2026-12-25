/**
 * Shared site-section scoping for the one-admin / one-database model.
 *
 * Canonical isolation keys:
 * - Catalogue rows (products, product types, spec definitions, rules)
 *   are scoped by categories.slug, which is also the site_key
 *   ("smart-home", "nas-storage", ...). Products carry category_id and
 *   a composite FK guarantees the product type belongs to the same
 *   category, so category_id is a complete site filter.
 * - Rows hanging off a product (specs, sources, media, issues,
 *   prices, variants, relationships) inherit the product's category.
 * - Brands are shared identities (one row per real brand in the one
 *   database). A brand belongs to a section when it has at least one
 *   product in that section's category; the same brand may therefore
 *   appear in Smart Home and NAS, but never in a section where it has
 *   no products.
 * - Directory staging / basic listings / discovery runs / analytics /
 *   brand coverage carry an explicit site_key column (migrations
 *   0023/0024).
 *
 * Every helper pages through PostgREST's 1,000-row response cap:
 * a single unpaged select silently truncates id lists once a section
 * passes 1,000 products, which would undercount brands and leak or
 * hide rows in scoped lists.
 */

export const SITE_SCOPE_PAGE_SIZE = 1000;

/**
 * True for a concrete section slug (not "all", not empty).
 * @param {unknown} value Candidate slug.
 * @returns {boolean} Whether it names one section.
 */
export function isSpecificSiteSlug(value) {
  return typeof value === "string" && value !== "" && value !== "all";
}

/**
 * Resolve a section slug to its category id.
 * @param {object} client
 * @param {string} slug
 * @returns {Promise<string|null>}
 */
export async function resolveSiteCategoryId(client, slug) {
  const { data, error } = await client
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data?.id ?? null;
}

/**
 * Fetch every row of a query, paging past the 1,000-row cap.
 * The builder factory must return a fresh query each call and the
 * query must have a deterministic order for stable paging; callers
 * order by id.
 * @param {() => object} buildQuery Fresh query builder factory.
 * @param {number} [pageSize]
 * @returns {Promise<object[]>}
 */
export async function fetchAllRows(buildQuery, pageSize = SITE_SCOPE_PAGE_SIZE) {
  const rows = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await buildQuery().range(from, from + pageSize - 1);
    if (error) throw error;
    const page = data ?? [];
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

/**
 * Product rows (id + brand_id) for one section category, fully paged.
 * @param {object} client
 * @param {string} categoryId
 * @param {object} [options]
 * @param {string} [options.status] Only products with this status.
 * @returns {Promise<Array<{id: string, brand_id: string|null, status: string}>>}
 */
export async function fetchSiteProducts(client, categoryId, { status = "" } = {}) {
  return fetchAllRows(() => {
    let query = client
      .from("products")
      .select("id, brand_id, status")
      .eq("category_id", categoryId);
    if (status) query = query.eq("status", status);
    return query.order("id", { ascending: true });
  });
}

/**
 * Distinct brand ids with at least one product in the section.
 * @param {object} client
 * @param {string} categoryId
 * @returns {Promise<string[]>}
 */
export async function fetchSiteBrandIds(client, categoryId) {
  const products = await fetchSiteProducts(client, categoryId);
  return [...new Set(products.map((row) => row.brand_id).filter(Boolean))];
}

/**
 * Product type ids belonging to the section category.
 * @param {object} client
 * @param {string} categoryId
 * @returns {Promise<string[]>}
 */
export async function fetchSiteProductTypeIds(client, categoryId) {
  const types = await fetchAllRows(() =>
    client
      .from("product_types")
      .select("id")
      .eq("category_id", categoryId)
      .order("id", { ascending: true }),
  );
  return types.map((row) => row.id);
}

/**
 * Resolve a section slug into the id sets scoped admin lists need.
 * Returns null for "all"/empty (no scoping) and an object with
 * categoryId null when the section category does not exist yet —
 * callers must then show an empty section, never fall back to
 * unscoped rows.
 * @param {object} client
 * @param {string} categorySlug
 * @param {object} [needs]
 * @param {boolean} [needs.products]
 * @param {boolean} [needs.brands]
 * @param {boolean} [needs.productTypes]
 * @returns {Promise<null | {categoryId: string|null, productIds: string[],
 *   brandIds: string[], productTypeIds: string[]}>}
 */
export async function resolveSiteScope(
  client,
  categorySlug,
  { products = false, brands = false, productTypes = false } = {},
) {
  if (!isSpecificSiteSlug(categorySlug)) return null;
  const categoryId = await resolveSiteCategoryId(client, categorySlug);
  if (!categoryId) {
    return { categoryId: null, productIds: [], brandIds: [], productTypeIds: [] };
  }
  const [siteProducts, productTypeIds] = await Promise.all([
    products || brands ? fetchSiteProducts(client, categoryId) : Promise.resolve([]),
    productTypes ? fetchSiteProductTypeIds(client, categoryId) : Promise.resolve([]),
  ]);
  return {
    categoryId,
    productIds: siteProducts.map((row) => row.id),
    brandIds: [...new Set(siteProducts.map((row) => row.brand_id).filter(Boolean))],
    productTypeIds,
  };
}

/**
 * Apply an id-set scope to a query builder. An empty id set must
 * match nothing (PostgREST `.in(col, [])` does that; the fake client
 * mirrors it), so a section with no products shows zero rows rather
 * than every row.
 * @param {object} query
 * @param {string} column
 * @param {string[]|null} ids Null = unscoped.
 * @returns {object}
 */
export function applyIdScope(query, column, ids) {
  if (ids === null || ids === undefined) return query;
  return query.in(column, ids);
}

/**
 * Media rows belonging to a section: product media of the section's
 * products, brand media (logos) of the section's brands, category
 * media of the section category, and product-type media of the
 * section's types. A media row linked to several of those (e.g. a
 * product photo that also carries brand_id) is counted once.
 * Returns null when unscoped ("all").
 * @param {object} client
 * @param {string} categorySlug
 * @returns {Promise<string[]|null>} Media ids in the section.
 */
export async function fetchSiteMediaIds(client, categorySlug) {
  const scope = await resolveSiteScope(client, categorySlug, {
    products: true,
    brands: true,
    productTypes: true,
  });
  if (!scope) return null;
  if (!scope.categoryId) return [];
  // product_type_id arrives with migration 0020; before it is
  // applied the column is absent and type media simply cannot
  // exist yet, so retry without it instead of failing the section.
  let media;
  try {
    media = await fetchAllRows(() =>
      client
        .from("product_media")
        .select("id, product_id, brand_id, category_id, product_type_id")
        .order("id", { ascending: true }),
    );
  } catch (error) {
    if (!String(error?.message ?? "").includes("product_type_id")) throw error;
    media = await fetchAllRows(() =>
      client
        .from("product_media")
        .select("id, product_id, brand_id, category_id")
        .order("id", { ascending: true }),
    );
  }
  const productIds = new Set(scope.productIds);
  const brandIds = new Set(scope.brandIds);
  const typeIds = new Set(scope.productTypeIds);
  return media
    .filter(
      (row) =>
        (row.product_id && productIds.has(row.product_id)) ||
        (row.brand_id && brandIds.has(row.brand_id)) ||
        (row.category_id && row.category_id === scope.categoryId) ||
        (row.product_type_id && typeIds.has(row.product_type_id)),
    )
    .map((row) => row.id);
}
