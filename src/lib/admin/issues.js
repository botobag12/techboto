import { logAdminAction } from "./audit.js";
import { ADMIN_PAGE_SIZE } from "./products.js";
import { applyIdScope, resolveSiteScope } from "./site-scope.js";

/**
 * Admin reported-issues data access and mutations
 * (Phase 4, slice 2; DATABASE_SCHEMA.md §2.16).
 *
 * Anyone may report a data issue (public INSERT, rate-limited at
 * the Route Handler in Phase 8); only admins read and resolve
 * them. Resolved and rejected are terminal states — a closed
 * issue cannot be reopened, so a mistaken resolution is corrected
 * by a new note in the audit log, not by editing the row.
 * reported_data_issues has no row-level audit trigger, so the
 * explicit app-level audit row is the only record of a resolution.
 */

const ISSUE_COLUMNS =
  "id, product_id, reporter_user_id, reporter_email, issue_type, " +
  "field_key, description, status, admin_notes, resolved_by, " +
  "resolved_at, created_at, updated_at";

const TERMINAL_STATUSES = ["resolved", "rejected"];

/**
 * Paginated admin issue list, newest first. The default filter is
 * open issues.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.status] - open | investigating | resolved | rejected.
 * @param {string} [filters.issueType]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ issues: object[], products: Map<string, object>,
 *   total: number, page: number, perPage: number, totalPages: number }>}
 */
export async function listAdminIssues(
  client,
  { status = "open", issueType = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  // Issues inherit their product's section.
  const scope = await resolveSiteScope(client, categorySlug, { products: true });
  const applyFilters = (query) => {
    let filtered = scope ? applyIdScope(query, "product_id", scope.productIds) : query;
    if (status) filtered = filtered.eq("status", status);
    if (issueType) filtered = filtered.eq("issue_type", issueType);
    return filtered;
  };

  let countQuery = client
    .from("reported_data_issues")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("reported_data_issues")
    .select(ISSUE_COLUMNS)
    .order("created_at", { ascending: false })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const issues = data ?? [];
  const productIds = [
    ...new Set(issues.map((row) => row.product_id).filter(Boolean)),
  ];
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
    issues,
    products,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One issue, with the affected product's name and slug for the
 * detail page's link.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ issue: object, product: object|null } | null>}
 */
export async function getAdminIssueById(client, id) {
  const { data: issue, error } = await client
    .from("reported_data_issues")
    .select(ISSUE_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!issue) return null;
  const { data: product, error: productError } = await client
    .from("products")
    .select("id, name, slug")
    .eq("id", issue.product_id)
    .maybeSingle();
  if (productError) throw productError;
  return { issue, product: product ?? null };
}

/**
 * Count open issues, for the dashboard.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [options]
 * @param {string} [options.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<number>}
 */
export async function countOpenIssues(client, { categorySlug = "" } = {}) {
  const scope = await resolveSiteScope(client, categorySlug, { products: true });
  let query = client
    .from("reported_data_issues")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");
  if (scope) query = applyIdScope(query, "product_id", scope.productIds);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

/**
 * Move an issue to investigating, resolved or rejected, with a
 * resolution note. Resolved/rejected are terminal: a closed issue
 * cannot be moved again. Resolving records who resolved it and
 * when; the note is stored as admin_notes and in the audit row.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input
 * @param {string} input.status
 * @param {string} [input.note]
 * @returns {Promise<{ ok: boolean, error?: string, issue?: object }>}
 */
export async function setAdminIssueStatus(
  client,
  actorId,
  id,
  { status, note = "" },
) {
  try {
    const loaded = await getAdminIssueById(client, id);
    if (!loaded) return { ok: false, error: "Issue not found." };
    const { issue: previous } = loaded;
    if (TERMINAL_STATUSES.includes(previous.status)) {
      return {
        ok: false,
        error:
          `This issue is already ${previous.status}. Closed issues cannot ` +
          "be reopened.",
      };
    }
    const isTerminal = TERMINAL_STATUSES.includes(status);
    const update = {
      status,
      admin_notes: note || null,
      ...(isTerminal
        ? { resolved_by: actorId, resolved_at: new Date().toISOString() }
        : {}),
    };
    const { data, error } = await client
      .from("reported_data_issues")
      .update(update)
      .eq("id", id)
      .select(ISSUE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "reported_data_issues",
      recordId: id,
      previousValues: { status: previous.status },
      newValues: { status, note: note || null },
    });
    return { ok: true, issue: data };
  } catch (error) {
    console.error("setAdminIssueStatus failed:", error);
    return { ok: false, error: "Could not update the issue. Please try again." };
  }
}
