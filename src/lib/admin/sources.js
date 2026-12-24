import { ADMIN_PAGE_SIZE, escapeIlike } from "./products.js";
import { applyIdScope, resolveSiteScope } from "./site-scope.js";

/**
 * Admin sources list (Phase 4, slice 2; DATABASE_SCHEMA.md §2.7).
 *
 * A read-only section-scoped view of product_sources rows, so an
 * admin can see what the catalogue's facts trace to without
 * opening each product. Adding and removing sources happens on
 * the product edit page (src/lib/admin/products.js); this page
 * only lists. The product name/slug for each row is loaded in the
 * same call, so the list can link to the product.
 */

const SOURCE_COLUMNS =
  "id, product_id, source_type, title, url, publisher, accessed_at, notes";

/**
 * Paginated source list, newest first, with a product lookup map.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q] - Free text over title/publisher.
 * @param {string} [filters.sourceType]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ sources: object[], products: Map<string, object>,
 *   total: number, page: number, perPage: number, totalPages: number }>}
 */
export async function listAdminSources(
  client,
  { q = "", sourceType = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  // Sources inherit their product's section.
  const scope = await resolveSiteScope(client, categorySlug, { products: true });
  const applyFilters = (query) => {
    let filtered = scope ? applyIdScope(query, "product_id", scope.productIds) : query;
    if (sourceType) filtered = filtered.eq("source_type", sourceType);
    if (q) {
      const pattern = `%${escapeIlike(q)}%`;
      filtered = filtered.or(
        `title.ilike.${pattern},publisher.ilike.${pattern}`,
      );
    }
    return filtered;
  };

  let countQuery = client
    .from("product_sources")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("product_sources")
    .select(SOURCE_COLUMNS)
    .order("created_at", { ascending: false })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const sources = data ?? [];
  const productIds = [...new Set(sources.map((row) => row.product_id))];
  const products = new Map();
  if (productIds.length > 0) {
    const { data: productRows, error: productError } = await client
      .from("products")
      .select("id, name, slug")
      .in("id", productIds);
    if (productError) throw productError;
    for (const row of productRows ?? []) products.set(row.id, row);
  }

  const total = count ?? 0;
  return {
    sources,
    products,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}
