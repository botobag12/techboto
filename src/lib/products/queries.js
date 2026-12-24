import { getSupabasePublicClient } from "@/lib/supabase/public";
import { fetchPrimaryMedia } from "./media";
import { SITE } from "../site-config.js";

/**
 * Server-side product catalogue reads (Supabase).
 *
 * All reads use the anon key through the cookie-free public client
 * (src/lib/supabase/public.js), so Row Level Security applies
 * exactly as it does in the browser: public reads see active
 * categories/types/brands and `status = 'published'` products only.
 * The public client never touches `next/headers`, which is what
 * keeps these reads statically renderable — the cookie-based server
 * client used to be used here and made every public page throw
 * `app-static-to-dynamic-error` at runtime (2026-12-11). Column
 * lists below were verified against the live database (2026-12-09)
 * — never select a column that does not exist.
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
 * @property {string} updated_at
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
 * @typedef {object} Brand
 * @property {string} id
 * @property {string} name
 * @property {string} slug
 * @property {string|null} description
 * @property {string|null} website_url
 * @property {string|null} country_of_origin
 * @property {boolean} is_active
 * @property {string} updated_at
 */

/**
 * @typedef {object} ProductSpecification
 * @property {string} id
 * @property {string} product_id
 * @property {string} spec_definition_id
 * @property {string|null} value_text
 * @property {number|string|null} value_number
 * @property {boolean|null} value_boolean
 * @property {Array<string|number>|null} value_json
 * @property {string|null} value_display
 * @property {boolean} is_verified
 */

/**
 * @typedef {object} ProductSource
 * @property {string} id
 * @property {string} product_id
 * @property {string} source_type
 * @property {string} title
 * @property {string|null} url
 * @property {string|null} publisher
 * @property {string|null} accessed_at
 * @property {string|null} notes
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
 * @typedef {object} ProductMedia
 * @property {string} id
 * @property {string|null} product_id
 * @property {string|null} storage_path
 * @property {string|null} original_url
 * @property {string} alt_text
 * @property {string|null} caption
 * @property {boolean} attribution_required
 * @property {string|null} attribution_text
 * @property {boolean|null} commercial_use_allowed
 * @property {boolean} is_primary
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
 * @property {ProductMedia|null} [primary_media] Embedded primary image
 *   (lightweight fields only) — resolved through the
 *   products_primary_media_id_fk foreign key; null when the product
 *   has no primary image.
 */

const CATEGORY_COLUMNS =
  "id, name, slug, short_name, description, icon_key, sort_order, is_active, updated_at";
// Logo embed: brands.logo_media_id -> product_media (media_type
// 'logo'). The licence fields ride along so brandLogoImage() can
// refuse an unconfirmed logo; RLS additionally requires the media
// row's brand_id to point at an active brand.
const LOGO_MEDIA_COLUMNS =
  "storage_path, alt_text, caption, source_name, licence, media_type, " +
  "attribution_required, attribution_text, is_ai_generated, commercial_use_allowed";
const BRAND_COLUMNS =
  "id, name, slug, description, website_url, country_of_origin, is_active, updated_at, logo_media_id, " +
  `logo_media:product_media!brands_logo_media_id_fk ( ${LOGO_MEDIA_COLUMNS} )`;
const SPEC_COLUMNS =
  "id, product_id, spec_definition_id, value_text, value_number, " +
  "value_boolean, value_json, value_display, is_verified";
const SOURCE_COLUMNS =
  "id, product_id, source_type, title, url, publisher, accessed_at, notes";
const PRODUCT_TYPE_COLUMNS =
  "id, category_id, name, slug, description, segment, sort_order, is_active";
const SPEC_DEFINITION_COLUMNS =
  "id, product_type_id, key, label, area, data_type, unit, enum_values, " +
  "list_element_type, is_comparable, is_key_spec, higher_is_better, " +
  "difference_threshold_pct, display_order, help_text";
export const FOCUS_CATEGORY_SLUG = SITE.categorySlug;
let focusCategoryIdPromise = null;
async function getSmartHomeCategoryId(supabase) {
  if (!focusCategoryIdPromise) {
    focusCategoryIdPromise = supabase.from("categories").select("id")
      .eq("slug", FOCUS_CATEGORY_SLUG).eq("is_active", true).maybeSingle()
      .then(({data,error})=>{ if(error) throw error; return data?.id ?? null; })
      .catch((e)=>{ focusCategoryIdPromise=null; throw e; });
  }
  return focusCategoryIdPromise;
}
const PRODUCT_COLUMNS =
  "id, category_id, product_type_id, brand_id, name, model, slug, tagline, " +
  "description, release_date, status, verification_status, price_position, " +
  "brands ( name, slug, " +
  `logo_media:product_media!brands_logo_media_id_fk ( ${LOGO_MEDIA_COLUMNS} ) ), ` +
  "primary_media:product_media!products_primary_media_id_fk " +
  "( storage_path, alt_text, caption, source_name, licence, media_type, " +
  "attribution_required, attribution_text, is_ai_generated, commercial_use_allowed )";
/**
 * All active categories, in display order.
 * @returns {Promise<Category[]>}
 */
export async function getCategories() {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("slug", FOCUS_CATEGORY_SLUG).eq("is_active", true)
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
  if (slug !== FOCUS_CATEGORY_SLUG) return null;
  const supabase = getSupabasePublicClient();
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
 * One category by id, or null.
 * @param {string} id
 * @returns {Promise<Category|null>}
 */
export async function getCategoryById(id) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("id", id).eq("slug", FOCUS_CATEGORY_SLUG)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  return /** @type {Category|null} */ (data);
}

/**
 * All active brands, in name order.
 * @returns {Promise<Brand[]>}
 */
export async function getBrands() {
  const supabase = getSupabasePublicClient();
  const categoryId = await getSmartHomeCategoryId(supabase);
  if (!categoryId) return [];
  // Page past the 1,000-row response cap: a section with more
  // published products than that must not lose brands.
  const productRows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error: productError } = await supabase.from("products")
      .select("brand_id").eq("status", "published").eq("category_id", categoryId)
      .order("id", { ascending: true }).range(from, from + 999);
    if (productError) throw productError;
    productRows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  const brandIds = [...new Set(productRows.map((r) => r.brand_id).filter(Boolean))];
  if (!brandIds.length) return [];
  const brands = [];
  for (let i = 0; i < brandIds.length; i += 200) {
    const { data, error } = await supabase.from("brands").select(BRAND_COLUMNS)
      .eq("is_active", true).in("id", brandIds.slice(i, i + 200))
      .order("name", { ascending: true });
    if (error) throw error;
    brands.push(...(data ?? []));
  }
  brands.sort((a, b) => a.name.localeCompare(b.name));
  return /** @type {Brand[]} */ (brands);
}

/** Active brand rows for known smart-home slugs (logo enrichment). */
export async function getBrandsBySlugs(slugs) {
  const wanted=[...new Set((slugs??[]).filter(Boolean))];
  if(!wanted.length) return [];
  const supabase=getSupabasePublicClient(); const rows=[];
  for(let i=0;i<wanted.length;i+=100){ const {data,error}=await supabase.from("brands").select(BRAND_COLUMNS).eq("is_active",true).in("slug",wanted.slice(i,i+100)); if(error) throw error; rows.push(...(data??[])); }
  return rows;
}

/**
 * One active brand by slug, or null.
 * @param {string} slug
 * @returns {Promise<Brand|null>}
 */
export async function getBrandBySlug(slug) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("brands")
    .select(BRAND_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const categoryId = await getSmartHomeCategoryId(supabase);
  if (!categoryId) return null;
  const { data: rows, error: productError } = await supabase.from("products").select("id")
    .eq("status", "published").eq("category_id", categoryId).eq("brand_id", data.id).limit(1);
  if (productError) throw productError;
  return rows?.length ? /** @type {Brand} */ (data) : null;
}

/**
 * Active product types for a category, in display order.
 * @param {string} categoryId
 * @returns {Promise<ProductType[]>}
 */
export async function getProductTypes(categoryId) {
  const supabase = getSupabasePublicClient();
  if (categoryId !== await getSmartHomeCategoryId(supabase)) return [];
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
 * One active product type by id, or null.
 * @param {string} id
 * @returns {Promise<ProductType|null>}
 */
export async function getProductTypeById(id) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("product_types")
    .select(PRODUCT_TYPE_COLUMNS)
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw error;
  if (!data || data.category_id !== await getSmartHomeCategoryId(supabase)) return null;
  return /** @type {ProductType} */ (data);
}

/**
 * Specification definitions for a product type, in display order.
 * @param {string} productTypeId
 * @returns {Promise<SpecificationDefinition[]>}
 */
export async function getSpecDefinitions(productTypeId) {
  const supabase = getSupabasePublicClient();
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
 * @param {string} [options.brandId]
 * @param {number} [options.limit]
 * @param {number} [options.offset]
 * @param {"newest"|"name-asc"|"name-desc"} [options.sort]
 * @returns {Promise<Product[]>}
 */
export async function getPublishedProducts({
  categoryId,
  productTypeId,
  brandId,
  limit = 24,
  offset = 0,
  sort = "newest",
} = {}) {
  const supabase = getSupabasePublicClient();
  const focusId = await getSmartHomeCategoryId(supabase);
  if (!focusId || (categoryId && categoryId !== focusId)) return [];
  // Chunk past the 1,000-row response cap (callers ask for up to
  // 2,000): one range() would silently truncate the section.
  const rows = [];
  for (let from = offset; rows.length < limit; from += 1000) {
    const take = Math.min(1000, limit - rows.length);
    let query = supabase.from("products").select(PRODUCT_COLUMNS)
      .eq("status", "published").eq("category_id", focusId);
    if (productTypeId) query = query.eq("product_type_id", productTypeId);
    if (brandId) query = query.eq("brand_id", brandId);
    if (sort === "name-asc") {
      query = query.order("name", { ascending: true });
    } else if (sort === "name-desc") {
      query = query.order("name", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }
    query = query.order("slug", { ascending: true }).range(from, from + take - 1);
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < take) break;
  }
  return /** @type {Product[]} */ (rows);
}

/**
 * Count of published products matching the same filters as
 * getPublishedProducts. Used for pagination on listing pages.
 * @param {object} [options]
 * @param {string} [options.categoryId]
 * @param {string} [options.productTypeId]
 * @param {string} [options.brandId]
 * @returns {Promise<number>}
 */
export async function getPublishedProductCount({
  categoryId,
  productTypeId,
  brandId,
} = {}) {
  const supabase = getSupabasePublicClient();
  const focusId = await getSmartHomeCategoryId(supabase);
  if (!focusId || (categoryId && categoryId !== focusId)) return 0;
  let query = supabase.from("products").select("id", { count: "exact", head: true })
    .eq("status", "published").eq("category_id", focusId);
  if (productTypeId) query = query.eq("product_type_id", productTypeId);
  if (brandId) query = query.eq("brand_id", brandId);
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
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug).eq("category_id", await getSmartHomeCategoryId(supabase))
    .eq("status", "published")
    .maybeSingle();
  if (error) throw error;
  return /** @type {Product|null} */ (data);
}

/**
 * Slugs of published products, for the sitemap and for pre-rendering
 * product pages. Capped at 1,000 — the catalogue is expected to stay
 * well below that while products are curated manually; raise the cap
 * (or page through it) if curation ever approaches it.
 * @returns {Promise<string[]>}
 */
export async function getPublishedProductSlugs() {
  const supabase = getSupabasePublicClient();
  const categoryId = await getSmartHomeCategoryId(supabase);
  if (!categoryId) return [];
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("products")
      .select("slug").eq("category_id", categoryId)
      .eq("status", "published")
      .order("slug", { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return rows.map((row) => row.slug);
}

/**
 * Published products with their real last-modified time, for the
 * sitemap's `lastModified`. Same 1,000 cap as the slug list above.
 * @returns {Promise<Array<{ slug: string, updated_at: string }>>}
 */
export async function getPublishedProductSitemapEntries() {
  const supabase = getSupabasePublicClient();
  const categoryId = await getSmartHomeCategoryId(supabase);
  if (!categoryId) return [];
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("products")
      .select("slug, updated_at").eq("category_id", categoryId)
      .eq("status", "published")
      .order("slug", { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return rows;
}

/**
 * Stored specification values for one product. The definitions that
 * give them meaning come from getSpecDefinitions(product.product_type_id);
 * join the two with formatSpecValues() in spec-values.js. Only rows
 * whose product is published are visible to the anon key, by policy.
 * @param {string} productId
 * @returns {Promise<ProductSpecification[]>}
 */
export async function getProductSpecs(productId) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("product_specifications")
    .select(SPEC_COLUMNS)
    .eq("product_id", productId);
  if (error) throw error;
  return /** @type {ProductSpecification[]} */ (data ?? []);
}

/**
 * The primary image of one product, or null. A primary image exists
 * only where the seed/admin set one — and only a primary image whose
 * commercial_use_allowed is true is ever published with the product
 * (the publish gate enforces that); anything else shows the neutral
 * placeholder. Public reads see media of published products only, by
 * policy. The optional client parameter exists for tests, which pass
 * the in-memory fake client; production callers omit it. The query
 * itself lives in ./media.js (fetchPrimaryMedia) so it is testable
 * without the public client.
 * @param {string} productId
 * @param {object} [supabaseClient]
 * @returns {Promise<import("./media").ProductMedia|null>}
 */
export async function getPrimaryMedia(productId, supabaseClient = null) {
  const supabase = supabaseClient ?? getSupabasePublicClient();
  return fetchPrimaryMedia(supabase, productId);
}

/**
 * Sources recorded for one product, oldest first. Every fact on a
 * product page traces to one of these.
 * @param {string} productId
 * @returns {Promise<ProductSource[]>}
 */
export async function getProductSources(productId) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("product_sources")
    .select(SOURCE_COLUMNS)
    .eq("product_id", productId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return /** @type {ProductSource[]} */ (data ?? []);
}

/**
 * Published products linked to this one (alternatives, accessories,
 * successors and the rest), each with its relationship type. Only
 * links where both ends are published are visible, by policy.
 * @param {string} productId
 * @returns {Promise<Array<{ product: Product, relationshipType: string }>>}
 */
export async function getRelatedProducts(productId) {
  const supabase = getSupabasePublicClient();
  const { data: links, error: linksError } = await supabase
    .from("product_relationships")
    .select("related_product_id, relationship_type")
    .eq("product_id", productId);
  if (linksError) throw linksError;
  if (!links || links.length === 0) return [];
  const ids = [...new Set(links.map((link) => link.related_product_id))];
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .in("id", ids).eq("category_id", await getSmartHomeCategoryId(supabase))
    .eq("status", "published");
  if (productsError) throw productsError;
  const byId = new Map((products ?? []).map((product) => [product.id, product]));
  const seen = new Set();
  const related = [];
  for (const link of links) {
    const product = byId.get(link.related_product_id);
    if (!product || seen.has(product.id)) continue;
    seen.add(product.id);
    related.push({ product, relationshipType: link.relationship_type });
  }
  return related;
}

/**
 * Published products matching a search query, using the full-text
 * `search_vector` (name + model + brand name + description, migration
 * 0010). `websearch` parsing never raises a syntax error on raw user
 * input, so the query is passed through as typed.
 * @param {object} options
 * @param {string} options.q
 * @param {number} [options.limit]
 * @param {number} [options.offset]
 * @returns {Promise<Product[]>}
 */
export async function searchPublishedProducts({ q, limit = 12, offset = 0 }) {
  const supabase = getSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS).eq("category_id", await getSmartHomeCategoryId(supabase))
    .eq("status", "published")
    .textSearch("search_vector", q, { type: "websearch", config: "english" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return /** @type {Product[]} */ (data ?? []);
}

/**
 * Count of published products matching the same query as
 * searchPublishedProducts. Used for pagination on the search page.
 * @param {string} q
 * @returns {Promise<number>}
 */
export async function searchPublishedProductCount(q) {
  const supabase = getSupabasePublicClient();
  const { count, error } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true }).eq("category_id", await getSmartHomeCategoryId(supabase))
    .eq("status", "published")
    .textSearch("search_vector", q, { type: "websearch", config: "english" });
  if (error) throw error;
  return count ?? 0;
}

/** Optional brand-profile fields added by migration 0017. Returns null
 * before that migration is applied, so existing pages keep working. */
export async function getBrandProfileExtras(slug) {
  try {
    const supabase = getSupabasePublicClient();
    const { data, error } = await supabase.from("brands")
      .select("foundation_year, headquarters, history, profile_summary, source_urls, last_verified_at")
      .eq("slug", slug).eq("is_active", true).maybeSingle();
    if (error) return null;
    return data;
  } catch { return null; }
}

/**
 * Verified protocol/ecosystem spec rows for every published
 * smart-home product, keyed by product id — the facet source for
 * listing filters (protocol, ecosystem). Only verified rows count:
 * an unverified claim must never make a product appear under a
 * Matter/Zigbee/Alexa filter. RLS already limits anon reads to
 * specs of published products. Degrades to an empty map on error
 * so listing pages still render without facet filters matching.
 * @returns {Promise<Map<string, Array<object>>>} productId -> spec rows with `key`
 */
export async function getPublishedProductFacetSpecs({ strict = false } = {}) {
  if (SITE.key !== "smart-home") return new Map();
  try {
    const supabase = getSupabasePublicClient();
    const categoryId = await getSmartHomeCategoryId(supabase);
    if (!categoryId) return new Map();
    // Category-scoped through the product join: spec rows of another
    // section (e.g. NAS) can never enter Smart Home facets, and the
    // read pages past the 1,000-row cap instead of truncating.
    const data = [];
    for (let from = 0; ; from += 1000) {
      const { data: page, error } = await supabase
        .from("product_specifications")
        .select(
          "product_id, value_text, value_json, value_boolean, value_display, " +
            "specification_definitions!inner ( key ), " +
            "products!inner ( category_id, status )",
        )
        .eq("is_verified", true)
        .eq("products.category_id", categoryId)
        .eq("products.status", "published")
        .in("specification_definitions.key", [
          "protocols",
          "matter_support",
          "voice_assistants",
          "smart_home_platforms",
        ])
        .order("product_id", { ascending: true })
        .range(from, from + 999);
      if (error) throw error;
      data.push(...(page ?? []));
      if ((page ?? []).length < 1000) break;
    }
    const byProduct = new Map();
    for (const row of data) {
      const key = row.specification_definitions?.key;
      if (!key) continue;
      const list = byProduct.get(row.product_id) ?? [];
      list.push({ ...row, key });
      byProduct.set(row.product_id, list);
    }
    return byProduct;
  } catch (error) {
    if (strict) throw error;
    return new Map();
  }
}
