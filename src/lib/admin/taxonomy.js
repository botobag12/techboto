import { logAdminAction } from "./audit.js";
import { ADMIN_PAGE_SIZE, escapeIlike, resolveCategoryId } from "./products.js";
import {
  fetchAllRows,
  fetchSiteBrandIds,
  isSpecificSiteSlug,
} from "./site-scope.js";

/**
 * Admin category / product-type / brand data access and mutations
 * (Phase 4, slice 3; DATABASE_SCHEMA.md §2.1–§2.3).
 *
 * These are the catalogue's roots: categories hold product types,
 * product types hold products and spec definitions, brands hold
 * products. Slugs are the public URL keys (/categories/[slug],
 * /brands/[slug]) and are set once, at creation — changing one
 * later would break published links, so the update schemas do not
 * accept them and the forms show them read-only.
 *
 * Deletes are refused while anything references the row: a
 * category with product types, a product type with products or
 * spec definitions, a brand with products. (The database would
 * cascade a category delete into its types — the app refuses
 * first, so nothing disappears by surprise.) Every mutation writes
 * an explicit app-level audit row, the same pattern as
 * src/lib/admin/specs.js.
 */

const CATEGORY_COLUMNS =
  "id, name, slug, short_name, description, icon_key, sort_order, " +
  "is_active, created_at, updated_at";
const PRODUCT_TYPE_COLUMNS =
  "id, category_id, name, slug, description, segment, sort_order, " +
  "is_active, created_at, updated_at";
const BRAND_COLUMNS =
  "id, name, slug, description, website_url, country_of_origin, " +
  "is_active, created_at, updated_at";

/**
 * Count rows in a table matching one equality filter.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} table
 * @param {string} column
 * @param {string} value
 * @returns {Promise<number>}
 */
async function countWhere(client, table, column, value) {
  const { count, error } = await client
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq(column, value);
  if (error) throw error;
  return count ?? 0;
}

/**
 * Apply the free-text search over name/slug/description to a list
 * query builder.
 * @param {object} query - A supabase-js query builder.
 * @param {string} q
 * @returns {object} The same builder, filtered.
 */
function applySearch(query, q) {
  if (!q) return query;
  const pattern = `%${escapeIlike(q)}%`;
  return query.or(
    `name.ilike.${pattern},slug.ilike.${pattern},description.ilike.${pattern}`,
  );
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

/**
 * Paginated admin category list, ordered by sort order then name.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ categories: object[], typeCounts: Map<string, number>,
 *   total: number, page: number, perPage: number, totalPages: number }>}
 */
export async function listAdminCategories(
  client,
  { q = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  // One category row is one website section: a section view lists
  // only its own category, "all" lists every section.
  const applyScope = (query) =>
    isSpecificSiteSlug(categorySlug) ? query.eq("slug", categorySlug) : query;

  let countQuery = client
    .from("categories")
    .select("id", { count: "exact", head: true });
  countQuery = applyScope(applySearch(countQuery, q));
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .range(offset, offset + perPage - 1);
  query = applyScope(applySearch(query, q));
  const { data, error } = await query;
  if (error) throw error;

  const types = await fetchAllRows(() =>
    client.from("product_types").select("id, category_id").order("id", { ascending: true }),
  );
  const typeCounts = new Map();
  for (const type of types ?? []) {
    typeCounts.set(
      type.category_id,
      (typeCounts.get(type.category_id) ?? 0) + 1,
    );
  }

  const total = count ?? 0;
  return {
    categories: data ?? [],
    typeCounts,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One category, with how many product types it holds.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ category: object, typeCount: number } | null>}
 */
export async function getAdminCategoryById(client, id) {
  const { data, error } = await client
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const typeCount = await countWhere(client, "product_types", "category_id", id);
  return { category: data, typeCount };
}

/**
 * Create a category. The slug uniqueness is checked first so the
 * refusal is readable; the database UNIQUE constraint is the
 * second line of defence.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminCategoryCreateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, category?: object }>}
 */
export async function createAdminCategory(client, actorId, input) {
  try {
    const slugCount = await countWhere(client, "categories", "slug", input.slug);
    if (slugCount > 0) {
      return {
        ok: false,
        error: `A category with slug "${input.slug}" already exists.`,
      };
    }
    const { data, error } = await client
      .from("categories")
      .insert(input)
      .select(CATEGORY_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "categories",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, category: data };
  } catch (error) {
    console.error("createAdminCategory failed:", error);
    return { ok: false, error: "Could not create the category. Please try again." };
  }
}

/**
 * Update a category's mutable fields. The slug is immutable (it is
 * not in the update schema).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminCategoryUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, category?: object }>}
 */
export async function updateAdminCategory(client, actorId, id, input) {
  try {
    const loaded = await getAdminCategoryById(client, id);
    if (!loaded) return { ok: false, error: "Category not found." };
    const { data, error } = await client
      .from("categories")
      .update(input)
      .eq("id", id)
      .select(CATEGORY_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "categories",
      recordId: id,
      previousValues: loaded.category,
      newValues: data,
    });
    return { ok: true, category: data };
  } catch (error) {
    console.error("updateAdminCategory failed:", error);
    return { ok: false, error: "Could not save the category. Please try again." };
  }
}

/**
 * Delete a category. Refused while product types reference it —
 * the database would cascade the delete into them.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminCategory(client, actorId, id) {
  try {
    const loaded = await getAdminCategoryById(client, id);
    if (!loaded) return { ok: false, error: "Category not found." };
    if (loaded.typeCount > 0) {
      return {
        ok: false,
        error:
          `This category holds ${loaded.typeCount} product type(s). ` +
          "Move or delete those types first.",
      };
    }
    const { error } = await client.from("categories").delete().eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "categories",
      recordId: id,
      previousValues: loaded.category,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminCategory failed:", error);
    return { ok: false, error: "Could not delete the category. Please try again." };
  }
}

// ---------------------------------------------------------------------------
// Product types
// ---------------------------------------------------------------------------

/**
 * Paginated admin product-type list, ordered by sort order then
 * name. Filter by owning category and free-text search.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q]
 * @param {string} [filters.categoryId]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ productTypes: object[], total: number,
 *   page: number, perPage: number, totalPages: number }>}
 */
export async function listAdminProductTypes(
  client,
  { q = "", categoryId = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  // Section scope: types of the selected website section only. An
  // explicit category_id filter from another section intersects to
  // zero rows instead of leaking that section's types.
  let scopeCategoryId = "";
  if (isSpecificSiteSlug(categorySlug)) {
    scopeCategoryId = (await resolveCategoryId(client, categorySlug)) ?? "__no_such_category__";
  }
  const applyFilters = (query) => {
    let filtered = query;
    if (scopeCategoryId) filtered = filtered.eq("category_id", scopeCategoryId);
    if (categoryId) filtered = filtered.eq("category_id", categoryId);
    return applySearch(filtered, q);
  };

  let countQuery = client
    .from("product_types")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("product_types")
    .select(PRODUCT_TYPE_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const total = count ?? 0;
  return {
    productTypes: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One product type, with how many products and spec definitions
 * reference it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ productType: object, productCount: number,
 *   definitionCount: number } | null>}
 */
export async function getAdminProductTypeById(client, id) {
  const { data, error } = await client
    .from("product_types")
    .select(PRODUCT_TYPE_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [productCount, definitionCount] = await Promise.all([
    countWhere(client, "products", "product_type_id", id),
    countWhere(
      client,
      "specification_definitions",
      "product_type_id",
      id,
    ),
  ]);
  return { productType: data, productCount, definitionCount };
}

/**
 * Create a product type. The (category, slug) uniqueness is
 * checked first so the refusal is readable; the database UNIQUE
 * constraint is the second line of defence.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminProductTypeCreateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, productType?: object }>}
 */
export async function createAdminProductType(client, actorId, input) {
  try {
    const { count, error: checkError } = await client
      .from("product_types")
      .select("id", { count: "exact", head: true })
      .eq("category_id", input.category_id)
      .eq("slug", input.slug);
    if (checkError) throw checkError;
    if ((count ?? 0) > 0) {
      return {
        ok: false,
        error: `A product type with slug "${input.slug}" already exists in this category.`,
      };
    }
    const { data, error } = await client
      .from("product_types")
      .insert(input)
      .select(PRODUCT_TYPE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "product_types",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, productType: data };
  } catch (error) {
    console.error("createAdminProductType failed:", error);
    return {
      ok: false,
      error: "Could not create the product type. Please try again.",
    };
  }
}

/**
 * Update a product type's mutable fields. The slug and owning
 * category are immutable (they are not in the update schema):
 * the slug is part of the comparison segment lock and the
 * category is fixed by the composite foreign key from products.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminProductTypeUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, productType?: object }>}
 */
export async function updateAdminProductType(client, actorId, id, input) {
  try {
    const loaded = await getAdminProductTypeById(client, id);
    if (!loaded) return { ok: false, error: "Product type not found." };
    const { data, error } = await client
      .from("product_types")
      .update(input)
      .eq("id", id)
      .select(PRODUCT_TYPE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "product_types",
      recordId: id,
      previousValues: loaded.productType,
      newValues: data,
    });
    return { ok: true, productType: data };
  } catch (error) {
    console.error("updateAdminProductType failed:", error);
    return {
      ok: false,
      error: "Could not save the product type. Please try again.",
    };
  }
}

/**
 * Delete a product type. Refused while products or spec
 * definitions reference it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminProductType(client, actorId, id) {
  try {
    const loaded = await getAdminProductTypeById(client, id);
    if (!loaded) return { ok: false, error: "Product type not found." };
    if (loaded.productCount > 0 || loaded.definitionCount > 0) {
      return {
        ok: false,
        error:
          `This product type is used by ${loaded.productCount} product(s) ` +
          `and ${loaded.definitionCount} spec definition(s). Remove those first.`,
      };
    }
    const { error } = await client
      .from("product_types")
      .delete()
      .eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "product_types",
      recordId: id,
      previousValues: loaded.productType,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminProductType failed:", error);
    return {
      ok: false,
      error: "Could not delete the product type. Please try again.",
    };
  }
}

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

/**
 * Paginated admin brand list, ordered by name.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ brands: object[], total: number, page: number,
 *   perPage: number, totalPages: number }>}
 */
export async function listAdminBrands(
  client,
  { q = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  let brandIds = null;
  if (categorySlug && categorySlug !== "all") {
    const categoryId = await resolveCategoryId(client, categorySlug);
    if (!categoryId) return { brands: [], total: 0, page, perPage, totalPages: 1 };
    brandIds = await fetchSiteBrandIds(client, categoryId);
    if (!brandIds.length) return { brands: [], total: 0, page, perPage, totalPages: 1 };
  }
  const applyBrandScope = (query) => brandIds ? query.in("id", brandIds) : query;

  let countQuery = client
    .from("brands")
    .select("id", { count: "exact", head: true });
  countQuery = applyBrandScope(applySearch(countQuery, q));
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("brands")
    .select(BRAND_COLUMNS)
    .order("name", { ascending: true })
    .range(offset, offset + perPage - 1);
  query = applyBrandScope(applySearch(query, q));
  const { data, error } = await query;
  if (error) throw error;

  const total = count ?? 0;
  return {
    brands: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One brand, with how many products reference it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ brand: object, productCount: number } | null>}
 */
export async function getAdminBrandById(client, id) {
  const { data, error } = await client
    .from("brands")
    .select(BRAND_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const productCount = await countWhere(client, "products", "brand_id", id);
  return { brand: data, productCount };
}

/**
 * Create a brand. The slug uniqueness is checked first so the
 * refusal is readable; the database UNIQUE constraint is the
 * second line of defence.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminBrandCreateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, brand?: object }>}
 */
export async function createAdminBrand(client, actorId, input) {
  try {
    const slugCount = await countWhere(client, "brands", "slug", input.slug);
    if (slugCount > 0) {
      return {
        ok: false,
        error: `A brand with slug "${input.slug}" already exists.`,
      };
    }
    const { data, error } = await client
      .from("brands")
      .insert(input)
      .select(BRAND_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "brands",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, brand: data };
  } catch (error) {
    console.error("createAdminBrand failed:", error);
    return { ok: false, error: "Could not create the brand. Please try again." };
  }
}

/**
 * Update a brand's mutable fields. The slug is immutable (it is
 * not in the update schema) — it is the public URL key
 * (/brands/[slug]).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminBrandUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, brand?: object }>}
 */
export async function updateAdminBrand(client, actorId, id, input) {
  try {
    const loaded = await getAdminBrandById(client, id);
    if (!loaded) return { ok: false, error: "Brand not found." };
    const { data, error } = await client
      .from("brands")
      .update(input)
      .eq("id", id)
      .select(BRAND_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "brands",
      recordId: id,
      previousValues: loaded.brand,
      newValues: data,
    });
    return { ok: true, brand: data };
  } catch (error) {
    console.error("updateAdminBrand failed:", error);
    return { ok: false, error: "Could not save the brand. Please try again." };
  }
}

/**
 * Delete a brand. Refused while products reference it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminBrand(client, actorId, id) {
  try {
    const loaded = await getAdminBrandById(client, id);
    if (!loaded) return { ok: false, error: "Brand not found." };
    if (loaded.productCount > 0) {
      return {
        ok: false,
        error:
          `This brand is used by ${loaded.productCount} product(s). ` +
          "Move or delete those products first.",
      };
    }
    const { error } = await client.from("brands").delete().eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "brands",
      recordId: id,
      previousValues: loaded.brand,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminBrand failed:", error);
    return { ok: false, error: "Could not delete the brand. Please try again." };
  }
}
