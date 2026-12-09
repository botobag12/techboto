import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Server-side product catalogue reads (Supabase).
 *
 * All reads use the anon key through the server client, so Row Level
 * Security applies exactly as it does in the browser: public reads
 * see active categories/types/brands and `status = 'published'`
 * products only. Column lists below were verified against the live
 * database (2026-12-09) — never select a column that does not exist.
 */

/**
 * @typedef {object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} slug
 * @property {string} short_name
 * @property {string|null} description
 * @property {string|null} icon_key
 * @property {number} sort_order
 * @property {boolean} is_active
 */

/**
 * @typedef {object} ProductType
 * @property {string} id
 * @property {string} category_id
 * @property {string} name
 * @property {string} slug
 * @property {string|null} description
 * @property {string|null} segment
 * @property {number} sort_order
 * @property {boolean} is_active
 */

/**
 * @typedef {object} SpecificationDefinition
 * @property {string} id
 * @property {string} product_type_id
 * @property {string} key
 * @property {string} label
 * @property {string|null} area
 * @property {string} data_type
 * @property {string|null} unit
 * @property {object|null} enum_values
 * @property {string|null} list_element_type
 * @property {boolean} is_comparable
 * @property {boolean} is_key_spec
 * @property {boolean|null} higher_is_better
 * @property {number|null} difference_threshold_pct
 * @property {number} display_order
 * @property {string|null} help_text
 */

/**
 * @typedef {object} Product
 * @property {string} id
 * @property {string} category_id
 * @property {string} product_type_id
 * @property {string|null} brand_id
 * @property {string} name
 * @property {string|null} model
 * @property {string} slug
 * @property {string|null} tagline
 * @property {string|null} description
 * @property {string|null} release_date
 * @property {string} status
 * @property {string} verification_status
 * @property {string|null} price_position
 * @property {{ name: string, slug: string } | null} brands Embedded brand
 *   (name and slug only) — resolved through the brand_id foreign key.
 */

const CATEGORY_COLUMNS =
  "id, name, slug, short_name, description, icon_key, sort_order, is_active";
const PRODUCT_TYPE_COLUMNS =
  "id, category_id, name, slug, description, segment, sort_order, is_active";
const SPEC_DEFINITION_COLUMNS =
  "id, product_type_id, key, label, area, data_type, unit, enum_values, " +
  "list_element_type, is_comparable, is_key_spec, higher_is_better, " +
  "difference_threshold_pct, display_order, help_text";
const PRODUCT_COLUMNS =
  "id, category_id, product_type_id, brand_id, name, model, slug, tagline, " +
  "description, release_date, status, verification_status, price_position, " +
  "brands ( name, slug )";

/**
 * All active categories, in display order.
 * @returns {Promise<Category[]>}
 */
export async function getCategories() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return /** @type {Category[]} */ (data ?? []);
}

/**
 * One category by slug, or null.
 * @param {string} slug
 * @returns {Promise<Category|null>}
 */
export async function getCategoryBySlug(slug) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return /** @type {Category|null} */ (data);
}

/**
 * Active product types for a category, in display order.
 * @param {string} categoryId
 * @returns {Promise<ProductType[]>}
 */
export async function getProductTypes(categoryId) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("product_types")
    .select(PRODUCT_TYPE_COLUMNS)
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return /** @type {ProductType[]} */ (data ?? []);
}

/**
 * Specification definitions for a product type, in display order.
 * @param {string} productTypeId
 * @returns {Promise<SpecificationDefinition[]>}
 */
export async function getSpecDefinitions(productTypeId) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("specification_definitions")
    .select(SPEC_DEFINITION_COLUMNS)
    .eq("product_type_id", productTypeId)
    .order("display_order", { ascending: true });
  if (error) throw error;
  return /** @type {SpecificationDefinition[]} */ (data ?? []);
}

/**
 * Published products, optionally filtered by category and product
 * type. Only `status = 'published'` rows are ever returned — drafts
 * are invisible to public reads by policy.
 * @param {object} [options]
 * @param {string} [options.categoryId]
 * @param {string} [options.productTypeId]
 * @param {number} [options.limit]
 * @param {number} [options.offset]
 * @param {"newest"|"name-asc"|"name-desc"} [options.sort]
 * @returns {Promise<Product[]>}
 */
export async function getPublishedProducts({
  categoryId,
  productTypeId,
  limit = 24,
  offset = 0,
  sort = "newest",
} = {}) {
  const supabase = await getSupabaseServerClient();
  let query = supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("status", "published");
  if (categoryId) query = query.eq("category_id", categoryId);
  if (productTypeId) query = query.eq("product_type_id", productTypeId);
  if (sort === "name-asc") {
    query = query.order("name", { ascending: true });
  } else if (sort === "name-desc") {
    query = query.order("name", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }
  query = query.range(offset, offset + limit - 1);
  const { data, error } = await query;
  if (error) throw error;
  return /** @type {Product[]} */ (data ?? []);
}

/**
 * Count of published products matching the same filters as
 * getPublishedProducts. Used for pagination on listing pages.
 * @param {object} [options]
 * @param {string} [options.categoryId]
 * @param {string} [options.productTypeId]
 * @returns {Promise<number>}
 */
export async function getPublishedProductCount({
  categoryId,
  productTypeId,
} = {}) {
  const supabase = await getSupabaseServerClient();
  let query = supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("status", "published");
  if (categoryId) query = query.eq("category_id", categoryId);
  if (productTypeId) query = query.eq("product_type_id", productTypeId);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

/**
 * One published product by slug, or null.
 * @param {string} slug
 * @returns {Promise<Product|null>}
 */
export async function getPublishedProductBySlug(slug) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  return /** @type {Product|null} */ (data);
}
