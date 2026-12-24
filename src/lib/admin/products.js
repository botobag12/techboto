import { buildSpecValueSchema } from "../utils/validation.js";
import { logAdminAction } from "./audit.js";
import { checkPublishGate } from "./publish-gate.js";
import {
  fetchAllRows,
  fetchSiteMediaIds,
  fetchSiteProducts,
  isSpecificSiteSlug,
  resolveSiteCategoryId,
} from "./site-scope.js";

/**
 * Admin product data access and mutations (Phase 4, slice 1).
 *
 * Every function takes the Supabase client as its first argument.
 * In production that is the service-role client (getSupabaseAdminClient)
 * — admin reads and writes bypass RLS by design, after the caller's
 * session and role were checked in code (requireAdmin). In tests the
 * client is an in-memory fake (tests/fake-supabase.js), which is how
 * the audit rows and the publish gate are verified without a live
 * database.
 *
 * Reads here deliberately return *all* products, including drafts:
 * the public catalogue queries in src/lib/products/queries.js are
 * the ones that only ever see published rows.
 *
 * Every mutation writes an explicit application-level audit row
 * (logAdminAction, DATABASE_SCHEMA.md §2.19 path 2) with the actor
 * passed as a column value — the row-level trigger fires as well,
 * with a NULL actor in this path (see src/lib/admin/audit.js).
 */

const PRODUCT_COLUMNS =
  "id, category_id, product_type_id, brand_id, name, model, slug, " +
  "tagline, description, release_date, status, verification_status, " +
  "verified_at, verified_by, price_position, primary_media_id, " +
  "created_by, created_at, updated_at";
const PRODUCT_LIST_COLUMNS =
  PRODUCT_COLUMNS +
  ", brands ( id, name, slug ), categories ( id, name, slug ), " +
  "product_types ( id, name, slug )";
const SPEC_COLUMNS =
  "id, product_id, spec_definition_id, value_text, value_number, " +
  "value_boolean, value_json, value_display, source_id, is_verified";
const SOURCE_COLUMNS =
  "id, product_id, source_type, title, url, publisher, accessed_at, notes";
const PRICE_COLUMNS =
  "id, product_id, merchant_name, merchant_url, price, currency, " +
  "collected_at, source_type, permission_reference, affiliate_link, " +
  "is_active, created_at";
const HISTORY_COLUMNS =
  "id, product_id, previous_status, new_status, reviewed_by, " +
  "reviewed_at, notes, source_id, created_at";

export const ADMIN_PAGE_SIZE = 12;

/**
 * Escape a user search term for a PostgREST ilike pattern (% and _
 * are wildcards, backslash is the escape character).
 * @param {string} term
 * @returns {string}
 */
export function escapeIlike(term) {
  return term.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

/**
 * @typedef {object} AdminProductFilters
 * @property {string} [q] - Free-text search over name/model/slug.
 * @property {string} [status] - draft | published | archived.
 * @property {string} [verification] - Verification status filter.
 * @property {number} [page] - 1-based page.
 * @property {number} [perPage] - Rows per page.
 */

/**
 * Apply the list filters to a products query builder.
 * @param {object} query - A supabase-js query builder.
 * @param {AdminProductFilters} filters
 * @returns {object} The same builder, filtered.
 */
function applyProductFilters(query, { q, status, verification, categoryId }) {
  let filtered = query;
  if (categoryId) filtered = filtered.eq("category_id", categoryId);
  if (q) {
    const pattern = `%${escapeIlike(q)}%`;
    filtered = filtered.or(
      `name.ilike.${pattern},model.ilike.${pattern},slug.ilike.${pattern}`,
    );
  }
  if (status) filtered = filtered.eq("status", status);
  if (verification) filtered = filtered.eq("verification_status", verification);
  return filtered;
}

/**
 * Resolve a category/site slug to its database id.
 * @param {object} client
 * @param {string} slug
 * @returns {Promise<string|null>}
 */
export async function resolveCategoryId(client, slug) {
  return resolveSiteCategoryId(client, slug);
}

/**
 * Paginated admin product list, newest first.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {AdminProductFilters} [filters]
 * @returns {Promise<{ products: object[], total: number, page: number,
 *   perPage: number, totalPages: number }>}
 */
export async function listAdminProducts(
  client,
  { q = "", status = "", verification = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const categoryId = categorySlug && categorySlug !== "all"
    ? await resolveCategoryId(client, categorySlug)
    : "";
  if (categorySlug && categorySlug !== "all" && !categoryId) {
    return { products: [], total: 0, page, perPage, totalPages: 1 };
  }
  const offset = (page - 1) * perPage;
  let countQuery = client
    .from("products")
    .select("id", { count: "exact", head: true });
  countQuery = applyProductFilters(countQuery, { q, status, verification, categoryId });
  let query = client
    .from("products")
    .select(PRODUCT_LIST_COLUMNS)
    .order("created_at", { ascending: false })
    .range(offset, offset + perPage - 1);
  query = applyProductFilters(query, { q, status, verification, categoryId });
  const [{ count, error: countError }, { data, error }] = await Promise.all([countQuery, query]);
  if (countError) throw countError;
  if (error) throw error;

  const total = count ?? 0;
  return {
    products: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One product with everything the edit page needs: specs (with
 * their definitions), sources, price records, primary media (for
 * the publish gate) and verification history. Null when missing.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id - The product id.
 * @returns {Promise<object|null>}
 */
export async function getAdminProductById(client, id) {
  const { data: product, error } = await client
    .from("products")
    .select(PRODUCT_LIST_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!product) return null;

  const [
    { data: definitions, error: definitionsError },
    { data: specs, error: specsError },
    { data: sources, error: sourcesError },
    { data: prices, error: pricesError },
    { data: history, error: historyError },
  ] = await Promise.all([
    client
      .from("specification_definitions")
      .select(
        "id, product_type_id, key, label, area, data_type, unit, " +
          "enum_values, list_element_type, is_comparable, is_key_spec, " +
          "higher_is_better, difference_threshold_pct, display_order, help_text",
      )
      .eq("product_type_id", product.product_type_id)
      .order("display_order", { ascending: true }),
    client
      .from("product_specifications")
      .select(SPEC_COLUMNS)
      .eq("product_id", id),
    client
      .from("product_sources")
      .select(SOURCE_COLUMNS)
      .eq("product_id", id)
      .order("created_at", { ascending: true }),
    client
      .from("price_records")
      .select(PRICE_COLUMNS)
      .eq("product_id", id)
      .order("collected_at", { ascending: false }),
    client
      .from("product_verification_history")
      .select(HISTORY_COLUMNS)
      .eq("product_id", id)
      .order("reviewed_at", { ascending: false }),
  ]);
  if (definitionsError) throw definitionsError;
  if (specsError) throw specsError;
  if (sourcesError) throw sourcesError;
  if (pricesError) throw pricesError;
  if (historyError) throw historyError;

  let primaryMedia = null;
  if (product.primary_media_id) {
    const { data: media, error: mediaError } = await client
      .from("product_media")
      .select("id, commercial_use_allowed")
      .eq("id", product.primary_media_id)
      .maybeSingle();
    if (mediaError) throw mediaError;
    primaryMedia = media ?? null;
  }

  return {
    product,
    definitions: definitions ?? [],
    specs: specs ?? [],
    sources: sources ?? [],
    prices: prices ?? [],
    verificationHistory: history ?? [],
    primaryMedia,
  };
}

/**
 * Dashboard counts: products by status and by verification status,
 * open reported issues, the ten most recent audit rows, active
 * catalogue counts (categories, product types, brands), media and
 * source totals, and the verification queue (products still
 * waiting for a verdict, newest first, at most eight).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [options]
 * @param {string} [options.categorySlug] Section slug; "all" = every section.
 * @returns {Promise<{ byStatus: object, byVerification: object,
 *   openIssues: number, recentAudit: object[],
 *   catalogue: { categories: number, productTypes: number,
 *     brands: number }, mediaCount: number, sourceCount: number,
 *   verificationQueue: object[] }>}
 */
export async function getAdminDashboardStats(client, { categorySlug = "all" } = {}) {
  const categoryId = categorySlug && categorySlug !== "all"
    ? await resolveCategoryId(client, categorySlug)
    : null;
  const scoped = Boolean(categorySlug && categorySlug !== "all");
  if (scoped && !categoryId) {
    return {
      byStatus: { draft: 0, published: 0, archived: 0 },
      byVerification: { unverified: 0, pending: 0, verified: 0, disputed: 0 },
      openIssues: 0, recentAudit: [],
      catalogue: { categories: 0, productTypes: 0, brands: 0, brandsPublished: 0 },
      mediaCount: 0, sourceCount: 0, verificationQueue: [],
    };
  }
  const countWhere = async (table, column, value, extraColumn, extraValue) => {
    let query = client.from(table).select("id", { count: "exact", head: true }).eq(column, value);
    if (extraColumn) query = query.eq(extraColumn, extraValue);
    const { count, error } = await query;
    if (error) throw error;
    return count ?? 0;
  };
  const productCount = (column, value) => scoped
    ? countWhere("products", column, value, "category_id", categoryId)
    : countWhere("products", column, value);

  // One parallel wave for every independent count/list. The old
  // shape stacked five waves (status counts, scoped product ids,
  // linked counts, audit, catalogue counts, queue), so dashboard
  // latency was the sum of each wave's slowest round trip.
  const tableTotal = async (table) => {
    const { count, error } = await client.from(table).select("id", { count: "exact", head: true });
    if (error) throw error;
    return count ?? 0;
  };
  const scopedProducts = scoped
    ? fetchSiteProducts(client, categoryId).then(
        (data) => ({ data, error: null }),
        (error) => ({ data: null, error }),
      )
    : Promise.resolve({ data: null, error: null });
  const scopedMediaIds = scoped
    ? fetchSiteMediaIds(client, categorySlug).catch(() => null)
    : Promise.resolve(null);
  let queueQuery = client.from("products")
    .select("id, name, slug, status, verification_status, created_at")
    .in("verification_status", ["pending", "unverified"]);
  if (scoped) queueQuery = queueQuery.eq("category_id", categoryId);

  const [
    draft, published, archived, unverified, pending, verified, disputed,
    scopedResult, auditResult, categories, productTypes, unscopedBrands,
    queueResult, unscopedOpenIssues, unscopedMedia, unscopedSources,
    mediaIds,
  ] = await Promise.all([
    productCount("status", "draft"), productCount("status", "published"),
    productCount("status", "archived"), productCount("verification_status", "unverified"),
    productCount("verification_status", "pending"), productCount("verification_status", "verified"),
    productCount("verification_status", "disputed"),
    scopedProducts,
    client.from("admin_audit_log")
      .select("id, actor_id, action, table_name, record_id, created_at")
      .order("created_at", { ascending: false }).limit(10),
    scoped ? Promise.resolve(1) : countWhere("categories", "is_active", true),
    scoped ? countWhere("product_types", "is_active", true, "category_id", categoryId)
      : countWhere("product_types", "is_active", true),
    scoped ? Promise.resolve(null) : countWhere("brands", "is_active", true),
    queueQuery.order("created_at", { ascending: false }).limit(8),
    scoped ? Promise.resolve(null) : countWhere("reported_data_issues", "status", "open"),
    scoped ? Promise.resolve(null) : tableTotal("product_media"),
    scoped ? Promise.resolve(null) : tableTotal("product_sources"),
    scopedMediaIds,
  ]);
  if (scopedResult.error) throw scopedResult.error;
  if (auditResult.error) throw auditResult.error;
  if (queueResult.error) throw queueResult.error;
  const recentAudit = auditResult.data;
  const verificationQueue = queueResult.data;

  // Product-linked totals are scoped through this section's
  // products; only these three counts must wait for the id list.
  let openIssues = unscopedOpenIssues;
  let mediaCount = unscopedMedia;
  let sourceCount = unscopedSources;
  let brands = unscopedBrands;
  let brandsPublished = unscopedBrands;
  if (scoped) {
    const productIds = (scopedResult.data ?? []).map((row) => row.id);
    brands = new Set((scopedResult.data ?? []).map((row) => row.brand_id).filter(Boolean)).size;
    brandsPublished = new Set(
      (scopedResult.data ?? [])
        .filter((row) => row.status === "published")
        .map((row) => row.brand_id)
        .filter(Boolean),
    ).size;
    // Media scope includes brand logos and category/type media of
    // this section, not only product photos (fetchSiteMediaIds).
    mediaCount = mediaIds ? mediaIds.length : 0;
    if (!productIds.length) {
      openIssues = 0; sourceCount = 0;
    } else {
      const countLinked = async (table, openOnly = false) => {
        // Chunk the id list: a section can hold more product ids
        // than one PostgREST request should carry.
        let total = 0;
        for (let i = 0; i < productIds.length; i += 500) {
          let query = client.from(table).select("id", { count: "exact", head: true })
            .in("product_id", productIds.slice(i, i + 500));
          if (openOnly) query = query.eq("status", "open");
          const { count, error } = await query;
          if (error) throw error;
          total += count ?? 0;
        }
        return total;
      };
      [openIssues, sourceCount] = await Promise.all([
        countLinked("reported_data_issues", true),
        countLinked("product_sources"),
      ]);
    }
  }

  return {
    byStatus: { draft, published, archived },
    byVerification: { unverified, pending, verified, disputed },
    openIssues, recentAudit: recentAudit ?? [],
    catalogue: { categories, productTypes, brands, brandsPublished },
    mediaCount, sourceCount, verificationQueue: verificationQueue ?? [],
  };
}

/**
 * Reference data for the product form: categories, brands and
 * product types (all rows, so the form can filter types by
 * category client-side). With a section slug, categories/types are
 * that section only; brands stay the full shared-identity list.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [options]
 * @param {string} [options.categorySlug] Section slug (site_key).
 * @returns {Promise<{ categories: object[], brands: object[],
 *   productTypes: object[] }>}
 */
export async function getAdminReferenceData(client, { categorySlug = "" } = {}) {
  // Section-scoped reference data: categories/product types are
  // limited to the selected website section so a NAS form can never
  // offer Smart Home types (or vice versa). Brands stay the full
  // shared-identity list: creating the first NAS product for a brand
  // that already exists in Smart Home must reuse that one brand row,
  // not duplicate it.
  const scoped = isSpecificSiteSlug(categorySlug);
  const categoryId = scoped ? await resolveSiteCategoryId(client, categorySlug) : null;
  const [
    { data: categories, error: categoriesError },
    { data: brands, error: brandsError },
    { data: productTypes, error: typesError },
  ] = await Promise.all([
    scoped
      ? client
          .from("categories")
          .select("id, name, slug, sort_order, is_active")
          .eq("slug", categorySlug)
          .order("sort_order", { ascending: true })
      : client
          .from("categories")
          .select("id, name, slug, sort_order, is_active")
          .order("sort_order", { ascending: true }),
    fetchAllRows(() =>
      client
        .from("brands")
        .select("id, name, slug, is_active")
        .order("name", { ascending: true })
        .order("id", { ascending: true }),
    ).then((data) => ({ data, error: null }), (error) => ({ data: null, error })),
    scoped
      ? categoryId
        ? client
            .from("product_types")
            .select("id, category_id, name, slug, sort_order, is_active")
            .eq("category_id", categoryId)
            .order("sort_order", { ascending: true })
        : Promise.resolve({ data: [], error: null })
      : client
          .from("product_types")
          .select("id, category_id, name, slug, sort_order, is_active")
          .order("sort_order", { ascending: true }),
  ]);
  if (categoriesError) throw categoriesError;
  if (brandsError) throw brandsError;
  if (typesError) throw typesError;
  return {
    categories: categories ?? [],
    brands: brands ?? [],
    productTypes: productTypes ?? [],
  };
}

/**
 * Parse one raw spec value from the edit form into the four-column
 * object the database trigger expects, and validate it against the
 * definition with the same Zod contract the trigger mirrors
 * (DATABASE_SCHEMA.md §8). Throws a plain Error with a readable
 * message when the value is invalid.
 * @param {object} definition - A specification_definitions row.
 * @param {string} rawValue - The form value: a plain string for
 *   text/enum/date, a number string for number, "true"/"false" for
 *   boolean, comma-separated values for list.
 * @returns {object} The { value_text, value_number, value_boolean,
 *   value_json } object (exactly one populated — the others are
 *   absent, matching the Zod contract: absent columns are never
 *   sent as null).
 */
export function parseSpecFormValue(definition, rawValue) {
  const value = {};
  const raw = rawValue === undefined || rawValue === null ? "" : String(rawValue);
  // An empty submission is not a value — the editor offers a
  // separate "remove" action for clearing a stored value.
  if (raw.trim() === "") {
    throw new Error(
      `Enter a value for ${definition.label}, or remove the stored value instead.`,
    );
  }

  if (definition.data_type === "text" || definition.data_type === "enum" || definition.data_type === "date") {
    value.value_text = raw;
  } else if (definition.data_type === "number") {
    const parsed = raw.trim() === "" ? Number.NaN : Number(raw);
    if (!Number.isFinite(parsed)) {
      throw new Error(`"${raw}" is not a valid number for ${definition.label}.`);
    }
    value.value_number = parsed;
  } else if (definition.data_type === "boolean") {
    if (raw !== "true" && raw !== "false") {
      throw new Error(`"${raw}" is not a valid yes/no value for ${definition.label}.`);
    }
    value.value_boolean = raw === "true";
  } else if (definition.data_type === "list") {
    const elements = raw
      .split(",")
      .map((element) => element.trim())
      .filter((element) => element !== "");
    if (definition.list_element_type === "number") {
      const numbers = elements.map((element) => Number(element));
      if (numbers.some((number) => !Number.isFinite(number))) {
        throw new Error(
          `List values for ${definition.label} must all be numbers.`,
        );
      }
      value.value_json = numbers;
    } else {
      value.value_json = elements;
    }
  } else {
    throw new Error(
      `Spec ${definition.key} has an unknown data_type ${definition.data_type}.`,
    );
  }

  const result = buildSpecValueSchema(definition).safeParse(value);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new Error(first?.message ?? `Invalid value for ${definition.label}.`);
  }
  return result.data;
}

/**
 * Mutation result shape: every mutation returns { ok, error, ... }
 * instead of throwing for expected failures (duplicate slug, gate
 * refusal, missing product). Unexpected database errors are returned
 * as a generic message and logged server-side by the caller.
 * @typedef {object} MutationResult
 * @property {boolean} ok
 * @property {string} [error] - Human-readable failure reason.
 */

/**
 * Check whether a slug is already taken by another product.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} slug
 * @param {string|null} [excludeId] - A product id to ignore (the
 *   row being edited).
 * @returns {Promise<boolean>} True when the slug is taken.
 */
async function isSlugTaken(client, slug, excludeId = null) {
  let query = client
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("slug", slug);
  if (excludeId) query = query.neq("id", excludeId);
  const { count, error } = await query;
  if (error) throw error;
  return (count ?? 0) > 0;
}

/**
 * Create a product (status starts as draft, verification as
 * unverified — the database defaults; the caller never sets them
 * here). The composite foreign key rejects a category/type
 * mismatch, and the slug check rejects duplicates, before insert.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId - The admin's user id, for the audit row.
 * @param {object} input - Validated by adminProductCreateSchema.
 * @returns {Promise<MutationResult & { product?: object }>}
 */
export async function createAdminProduct(client, actorId, input) {
  try {
    if (await isSlugTaken(client, input.slug)) {
      return { ok: false, error: "A product with this slug already exists." };
    }
    const { data, error } = await client
      .from("products")
      // Status and verification are set explicitly rather than
      // relying on the database defaults, so the created row is
      // deterministic in every path that calls this function.
      .insert({ ...input, status: "draft", verification_status: "unverified", created_by: actorId })
      .select(PRODUCT_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "products",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, product: data };
  } catch (error) {
    console.error("createAdminProduct failed:", error);
    return { ok: false, error: "Could not create the product. Please try again." };
  }
}

/**
 * Update a product's mutable common fields. Category and product
 * type are immutable (DATABASE_SCHEMA.md §2.4); status and
 * verification_status change only through their dedicated actions.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id - The product id.
 * @param {object} input - Validated by adminProductUpdateSchema.
 * @returns {Promise<MutationResult & { product?: object }>}
 */
export async function updateAdminProduct(client, actorId, id, input) {
  try {
    const { data: previous, error: loadError } = await client
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Product not found." };
    if (await isSlugTaken(client, input.slug, id)) {
      return { ok: false, error: "A product with this slug already exists." };
    }
    const { data, error } = await client
      .from("products")
      .update(input)
      .eq("id", id)
      .select(PRODUCT_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "products",
      recordId: id,
      previousValues: previous,
      newValues: data,
    });
    return { ok: true, product: data, previous };
  } catch (error) {
    console.error("updateAdminProduct failed:", error);
    return { ok: false, error: "Could not save the product. Please try again." };
  }
}

/**
 * Load the gate inputs for one product: the product row, its source
 * count and its primary media row.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ product: object, sourceCount: number,
 *   primaryMedia: object|null } | null>}
 */
async function loadPublishGateInputs(client, id) {
  const { data: product, error } = await client
    .from("products")
    .select(PRODUCT_LIST_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!product) return null;
  const { count, error: countError } = await client
    .from("product_sources")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);
  if (countError) throw countError;
  let primaryMedia = null;
  if (product.primary_media_id) {
    const { data: media, error: mediaError } = await client
      .from("product_media")
      .select("id, commercial_use_allowed")
      .eq("id", product.primary_media_id)
      .maybeSingle();
    if (mediaError) throw mediaError;
    primaryMedia = media ?? null;
  }
  return { product, sourceCount: count ?? 0, primaryMedia };
}

/**
 * Publish a product. The gate (DATABASE_SCHEMA.md §2.8) is enforced
 * here, in the application, before any write: verified status, at
 * least one source, and a licensed primary image (or an explicit
 * override with a recorded reason, which is audit-logged).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} [options]
 * @param {boolean} [options.licenceOverride]
 * @param {string} [options.licenceOverrideReason]
 * @returns {Promise<MutationResult & { product?: object,
 *   failures?: string[] }>}
 */
export async function publishAdminProduct(
  client,
  actorId,
  id,
  { licenceOverride = false, licenceOverrideReason = "" } = {},
) {
  try {
    const inputs = await loadPublishGateInputs(client, id);
    if (!inputs) return { ok: false, error: "Product not found." };
    const { allowed, failures } = checkPublishGate({
      product: inputs.product,
      sourceCount: inputs.sourceCount,
      primaryMedia: inputs.primaryMedia,
      licenceOverride,
      licenceOverrideReason,
    });
    if (!allowed) {
      return { ok: false, error: failures.join(" "), failures };
    }
    const { data, error } = await client
      .from("products")
      .update({ status: "published" })
      .eq("id", id)
      .select(PRODUCT_LIST_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "publish",
      tableName: "products",
      recordId: id,
      previousValues: inputs.product,
      newValues: {
        status: "published",
        ...(licenceOverride
          ? { licence_override_reason: licenceOverrideReason }
          : {}),
      },
    });
    return { ok: true, product: data, previous: inputs.product };
  } catch (error) {
    console.error("publishAdminProduct failed:", error);
    return { ok: false, error: "Could not publish the product. Please try again." };
  }
}

/**
 * Unpublish a published product (back to draft).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<MutationResult & { product?: object }>}
 */
export async function unpublishAdminProduct(client, actorId, id) {
  try {
    const { data: previous, error: loadError } = await client
      .from("products")
      .select(PRODUCT_LIST_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Product not found." };
    if (previous.status !== "published") {
      return { ok: false, error: "Only a published product can be unpublished." };
    }
    const { data, error } = await client
      .from("products")
      .update({ status: "draft" })
      .eq("id", id)
      .select(PRODUCT_LIST_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "unpublish",
      tableName: "products",
      recordId: id,
      previousValues: previous,
      newValues: { status: "draft" },
    });
    return { ok: true, product: data, previous };
  } catch (error) {
    console.error("unpublishAdminProduct failed:", error);
    return { ok: false, error: "Could not unpublish the product. Please try again." };
  }
}

/**
 * Archive a product (from draft or published).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<MutationResult & { product?: object }>}
 */
export async function archiveAdminProduct(client, actorId, id) {
  try {
    const { data: previous, error: loadError } = await client
      .from("products")
      .select(PRODUCT_LIST_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Product not found." };
    if (previous.status === "archived") {
      return { ok: false, error: "This product is already archived." };
    }
    const { data, error } = await client
      .from("products")
      .update({ status: "archived" })
      .eq("id", id)
      .select(PRODUCT_LIST_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "products",
      recordId: id,
      previousValues: previous,
      newValues: { status: "archived" },
    });
    return { ok: true, product: data, previous };
  } catch (error) {
    console.error("archiveAdminProduct failed:", error);
    return { ok: false, error: "Could not archive the product. Please try again." };
  }
}

/**
 * Set a product's verification status. The verification-history
 * trigger (DATABASE_SCHEMA.md §2.17) records the change
 * automatically; this function also writes the explicit `verify`
 * audit row with the actor, note and source. Marking verified sets
 * verified_at/verified_by; leaving verified clears them.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input
 * @param {string} input.newStatus
 * @param {string} [input.note]
 * @param {string|null} [input.sourceId]
 * @returns {Promise<MutationResult & { product?: object }>}
 */
export async function verifyAdminProduct(
  client,
  actorId,
  id,
  { newStatus, note = "", sourceId = null },
) {
  try {
    const { data: previous, error: loadError } = await client
      .from("products")
      .select(PRODUCT_LIST_COLUMNS)
      .eq("id", id)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Product not found." };
    if (previous.verification_status === newStatus) {
      return {
        ok: false,
        error: `This product is already ${newStatus}.`,
      };
    }
    const update =
      newStatus === "verified"
        ? {
            verification_status: newStatus,
            verified_at: new Date().toISOString(),
            verified_by: actorId,
          }
        : {
            verification_status: newStatus,
            verified_at: null,
            verified_by: null,
          };
    const { data, error } = await client
      .from("products")
      .update(update)
      .eq("id", id)
      .select(PRODUCT_LIST_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "verify",
      tableName: "products",
      recordId: id,
      previousValues: {
        verification_status: previous.verification_status,
      },
      newValues: {
        verification_status: newStatus,
        note: note || null,
        source_id: sourceId,
      },
    });
    return { ok: true, product: data, previous };
  } catch (error) {
    console.error("verifyAdminProduct failed:", error);
    return { ok: false, error: "Could not update verification. Please try again." };
  }
}

/**
 * Save one specification value for a product (insert or update).
 * The value object is the four-column shape from
 * parseSpecFormValue, already validated against the definition.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {object} input
 * @param {string} input.specDefinitionId
 * @param {object} input.value - The validated four-column value.
 * @param {string|null} [input.sourceId] - The source this value came
 *   from.
 * @returns {Promise<MutationResult>}
 */
export async function upsertAdminSpecValue(
  client,
  actorId,
  productId,
  { specDefinitionId, value, sourceId = null },
) {
  try {
    const { data, error } = await client
      .from("product_specifications")
      .upsert(
        {
          product_id: productId,
          spec_definition_id: specDefinitionId,
          ...value,
          source_id: sourceId,
        },
        { onConflict: "product_id,spec_definition_id" },
      )
      .select(SPEC_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "product_specifications",
      recordId: data.id,
      newValues: {
        product_id: productId,
        spec_definition_id: specDefinitionId,
        ...value,
      },
    });
    return { ok: true };
  } catch (error) {
    console.error("upsertAdminSpecValue failed:", error);
    return { ok: false, error: "Could not save the specification. Please try again." };
  }
}

/**
 * Remove one stored specification value.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {string} specId - The product_specifications row id.
 * @returns {Promise<MutationResult>}
 */
export async function deleteAdminSpecValue(client, actorId, productId, specId) {
  try {
    const { data: previous, error: loadError } = await client
      .from("product_specifications")
      .select(SPEC_COLUMNS)
      .eq("id", specId)
      .eq("product_id", productId)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Specification not found." };
    const { error } = await client
      .from("product_specifications")
      .delete()
      .eq("id", specId)
      .eq("product_id", productId);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "product_specifications",
      recordId: specId,
      previousValues: previous,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminSpecValue failed:", error);
    return { ok: false, error: "Could not delete the specification. Please try again." };
  }
}

/**
 * Add a source row to a product. product_sources has no
 * row-level audit trigger, so this app-level row is the only
 * record of the change.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {object} input - Validated by adminSourceSchema.
 * @returns {Promise<MutationResult>}
 */
export async function addAdminSource(client, actorId, productId, input) {
  try {
    const { data, error } = await client
      .from("product_sources")
      .insert({ ...input, product_id: productId, created_by: actorId })
      .select(SOURCE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "product_sources",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true };
  } catch (error) {
    console.error("addAdminSource failed:", error);
    return { ok: false, error: "Could not add the source. Please try again." };
  }
}

/**
 * Remove a source row from a product.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {string} sourceId - The product_sources row id.
 * @returns {Promise<MutationResult>}
 */
export async function deleteAdminSource(client, actorId, productId, sourceId) {
  try {
    const { data: previous, error: loadError } = await client
      .from("product_sources")
      .select(SOURCE_COLUMNS)
      .eq("id", sourceId)
      .eq("product_id", productId)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Source not found." };
    const { error } = await client
      .from("product_sources")
      .delete()
      .eq("id", sourceId)
      .eq("product_id", productId);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "product_sources",
      recordId: sourceId,
      previousValues: previous,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminSource failed:", error);
    return { ok: false, error: "Could not delete the source. Please try again." };
  }
}

/**
 * Add a price record to a product. Exact prices live in this table
 * only and are never shown on a public surface.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {object} input - Validated by adminPriceSchema.
 * @returns {Promise<MutationResult>}
 */
export async function addAdminPriceRecord(client, actorId, productId, input) {
  try {
    const { data, error } = await client
      .from("price_records")
      .insert({ ...input, product_id: productId })
      .select(PRICE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "price_records",
      recordId: data.id,
      // The audit log is admin-only by policy, so the full row —
      // including the exact price — is recorded here. This is the
      // only audit record for price_records: the row-level trigger
      // does not cover this table.
      newValues: data,
    });
    return { ok: true };
  } catch (error) {
    console.error("addAdminPriceRecord failed:", error);
    return { ok: false, error: "Could not add the price record. Please try again." };
  }
}

/**
 * Deactivate a price record (is_active = false). Rows are never
 * deleted — the history of collected prices is kept.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {string} priceId - The price_records row id.
 * @returns {Promise<MutationResult>}
 */
export async function deactivateAdminPriceRecord(client, actorId, productId, priceId) {
  try {
    const { data: previous, error: loadError } = await client
      .from("price_records")
      .select(PRICE_COLUMNS)
      .eq("id", priceId)
      .eq("product_id", productId)
      .maybeSingle();
    if (loadError) throw loadError;
    if (!previous) return { ok: false, error: "Price record not found." };
    if (!previous.is_active) {
      return { ok: false, error: "This price record is already inactive." };
    }
    const { error } = await client
      .from("price_records")
      .update({ is_active: false })
      .eq("id", priceId)
      .eq("product_id", productId);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "price_records",
      recordId: priceId,
      previousValues: { is_active: true },
      newValues: { is_active: false },
    });
    return { ok: true };
  } catch (error) {
    console.error("deactivateAdminPriceRecord failed:", error);
    return { ok: false, error: "Could not deactivate the price record. Please try again." };
  }
}
