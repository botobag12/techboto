import { logAdminAction } from "./audit.js";
import { ADMIN_PAGE_SIZE, escapeIlike, resolveCategoryId } from "./products.js";
import { isSpecificSiteSlug } from "./site-scope.js";

/**
 * Admin compatibility-rule data access and mutations
 * (Phase 4, slice 2; DATABASE_SCHEMA.md §2.10).
 *
 * Rules are data, not code: each rule tests one feature of a
 * product against a device profile. A rule version is immutable
 * once it is active — an edit never updates the row in place.
 * Editing a rule means creating a new version row (same category,
 * product type and feature key, version + 1, status draft),
 * reviewing it, and then activating it, which retires the old
 * version in the same operation.
 *
 * Activation order matters: the old version is retired FIRST, then
 * the new one is activated. The partial unique index on active
 * versions would reject activating the new version while the old
 * one is still active; retiring first keeps the index satisfied.
 * If the activation then fails, the group is left with no active
 * version (a valid state — the engine simply has no rule for that
 * feature) and the admin can retry. The database triggers are the
 * second line of defence: the immutability trigger rejects any
 * change to an active/superseded/retired row except status,
 * valid_to and superseded_by, and the delete trigger rejects
 * deleting any version that has ever been active.
 *
 * A category-wide rule has product_type_id NULL; the unique
 * indexes treat that as a fixed zero UUID, and the list/history
 * queries use .is("product_type_id", null) for the same case.
 */

const RULE_COLUMNS =
  "id, category_id, product_type_id, feature_key, feature_label, " +
  "rule_type, expected_value, is_mandatory, weight, pass_text, " +
  "fail_text, unknown_text, conditional_text, version, status, " +
  "valid_from, valid_to, superseded_by, created_by, created_at, updated_at";

const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

/**
 * @param {object} query - A supabase-js query builder.
 * @param {string} productTypeId - The product type id, or "" for all.
 * @returns {object} The builder, filtered to the type (NULL matches
 *   category-wide rules only when the filter is the zero UUID).
 */
function applyProductTypeFilter(query, productTypeId) {
  if (!productTypeId) return query;
  if (productTypeId === ZERO_UUID) return query.is("product_type_id", null);
  return query.eq("product_type_id", productTypeId);
}

/**
 * Paginated admin rule list, newest first.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q] - Free text over feature key/label.
 * @param {string} [filters.categoryId]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @param {string} [filters.productTypeId]
 * @param {string} [filters.status] - draft | active | superseded | retired.
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @returns {Promise<{ rules: object[], total: number, page: number,
 *   perPage: number, totalPages: number }>}
 */
export async function listAdminRules(
  client,
  {
    q = "",
    categoryId = "",
    categorySlug = "",
    productTypeId = "",
    status = "",
    page = 1,
    perPage = ADMIN_PAGE_SIZE,
  } = {},
) {
  const offset = (page - 1) * perPage;
  // Rules carry category_id directly: the section slug resolves to
  // that category and intersects with any explicit category filter.
  let scopeCategoryId = "";
  if (isSpecificSiteSlug(categorySlug)) {
    scopeCategoryId = (await resolveCategoryId(client, categorySlug)) ?? "__no_such_category__";
  }
  const applyFilters = (query) => {
    let filtered = query;
    if (scopeCategoryId) filtered = filtered.eq("category_id", scopeCategoryId);
    if (categoryId) filtered = filtered.eq("category_id", categoryId);
    filtered = applyProductTypeFilter(filtered, productTypeId);
    if (status) filtered = filtered.eq("status", status);
    if (q) {
      const pattern = `%${escapeIlike(q)}%`;
      filtered = filtered.or(
        `feature_key.ilike.${pattern},feature_label.ilike.${pattern}`,
      );
    }
    return filtered;
  };

  let countQuery = client
    .from("compatibility_rules")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("compatibility_rules")
    .select(RULE_COLUMNS)
    .order("created_at", { ascending: false })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const total = count ?? 0;
  return {
    rules: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One rule version by id.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function getAdminRuleById(client, id) {
  const { data, error } = await client
    .from("compatibility_rules")
    .select(RULE_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

/**
 * Every version of one rule group (same category, product type and
 * feature key), newest version first. This is the version history
 * the rule detail page shows.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} identity
 * @param {string} identity.categoryId
 * @param {string|null} identity.productTypeId
 * @param {string} identity.featureKey
 * @returns {Promise<object[]>}
 */
export async function getRuleHistory(
  client,
  { categoryId, productTypeId, featureKey },
) {
  let query = client
    .from("compatibility_rules")
    .select(RULE_COLUMNS)
    .eq("category_id", categoryId)
    .eq("feature_key", featureKey);
  query =
    productTypeId === null
      ? query.is("product_type_id", null)
      : query.eq("product_type_id", productTypeId);
  const { data, error } = await query.order("version", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/**
 * The next version number for a rule group (max + 1, or 1 for a
 * new group).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} identity
 * @returns {Promise<number>}
 */
export async function nextRuleVersion(client, identity) {
  const history = await getRuleHistory(client, identity);
  return history.reduce((max, row) => Math.max(max, row.version ?? 0), 0) + 1;
}

/**
 * The currently active version of a rule group, or null.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} identity
 * @returns {Promise<object|null>}
 */
export async function getActiveRuleVersion(client, identity) {
  const history = await getRuleHistory(client, identity);
  return history.find((row) => row.status === "active") ?? null;
}

/**
 * Create a rule as a draft version. For a new feature key this is
 * version 1; for an existing group it is the next version.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminRuleCreateSchema
 *   (expected_value already parsed from JSON by the schema).
 * @returns {Promise<{ ok: boolean, error?: string, rule?: object }>}
 */
export async function createAdminRule(client, actorId, input) {
  try {
    const identity = {
      categoryId: input.category_id,
      productTypeId: input.product_type_id ?? null,
      featureKey: input.feature_key,
    };
    const version = await nextRuleVersion(client, identity);
    const { data, error } = await client
      .from("compatibility_rules")
      .insert({
        ...input,
        product_type_id: input.product_type_id ?? null,
        version,
        status: "draft",
        valid_from: null,
        valid_to: null,
        superseded_by: null,
        created_by: actorId,
      })
      .select(RULE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "compatibility_rules",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, rule: data };
  } catch (error) {
    console.error("createAdminRule failed:", error);
    return { ok: false, error: "Could not create the rule. Please try again." };
  }
}

/**
 * Edit a draft version. Only drafts may be edited — active,
 * superseded and retired versions are immutable (the database
 * trigger enforces this too; the refusal here is the readable
 * one). Category, product type and feature key are the rule's
 * identity and are not in the update schema.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminRuleUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, rule?: object }>}
 */
export async function updateAdminRuleDraft(client, actorId, id, input) {
  try {
    const previous = await getAdminRuleById(client, id);
    if (!previous) return { ok: false, error: "Rule not found." };
    if (previous.status !== "draft") {
      return {
        ok: false,
        error:
          `Version ${previous.version} is ${previous.status} and immutable. ` +
          "Create a new version instead.",
      };
    }
    const { data, error } = await client
      .from("compatibility_rules")
      .update(input)
      .eq("id", id)
      .select(RULE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "compatibility_rules",
      recordId: id,
      previousValues: previous,
      newValues: data,
    });
    return { ok: true, rule: data };
  } catch (error) {
    console.error("updateAdminRuleDraft failed:", error);
    return { ok: false, error: friendlyRuleError(error) };
  }
}

/**
 * Create a new draft version from an existing version (any
 * status), copying its content. Review it, then activate it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id - The version to copy from.
 * @returns {Promise<{ ok: boolean, error?: string, rule?: object }>}
 */
export async function createNewRuleVersion(client, actorId, id) {
  try {
    const previous = await getAdminRuleById(client, id);
    if (!previous) return { ok: false, error: "Rule not found." };
    const identity = {
      categoryId: previous.category_id,
      productTypeId: previous.product_type_id ?? null,
      featureKey: previous.feature_key,
    };
    const version = await nextRuleVersion(client, identity);
    const { data, error } = await client
      .from("compatibility_rules")
      .insert({
        category_id: previous.category_id,
        product_type_id: previous.product_type_id ?? null,
        feature_key: previous.feature_key,
        feature_label: previous.feature_label,
        rule_type: previous.rule_type,
        expected_value: previous.expected_value,
        is_mandatory: previous.is_mandatory,
        weight: previous.weight,
        pass_text: previous.pass_text,
        fail_text: previous.fail_text,
        unknown_text: previous.unknown_text,
        conditional_text: previous.conditional_text,
        version,
        status: "draft",
        valid_from: null,
        valid_to: null,
        superseded_by: null,
        created_by: actorId,
      })
      .select(RULE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "compatibility_rules",
      recordId: data.id,
      newValues: { ...data, copied_from_version: previous.version },
    });
    return { ok: true, rule: data };
  } catch (error) {
    console.error("createNewRuleVersion failed:", error);
    return { ok: false, error: "Could not create the new version. Please try again." };
  }
}

/**
 * Activate a draft version. The previously active version (if
 * any) is retired first — status superseded, valid_to now,
 * superseded_by the new version — then the draft becomes active
 * with valid_from now. Retiring first keeps the partial unique
 * index on active versions satisfied throughout.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id - The draft version to activate.
 * @returns {Promise<{ ok: boolean, error?: string, rule?: object }>}
 */
export async function activateAdminRule(client, actorId, id) {
  try {
    const draft = await getAdminRuleById(client, id);
    if (!draft) return { ok: false, error: "Rule not found." };
    if (draft.status !== "draft") {
      return {
        ok: false,
        error: `Only a draft can be activated (this version is ${draft.status}).`,
      };
    }
    const identity = {
      categoryId: draft.category_id,
      productTypeId: draft.product_type_id ?? null,
      featureKey: draft.feature_key,
    };
    const now = new Date().toISOString();
    const active = await getActiveRuleVersion(client, identity);
    if (active && active.id !== id) {
      const { error: retireError } = await client
        .from("compatibility_rules")
        .update({
          status: "superseded",
          valid_to: now,
          superseded_by: id,
        })
        .eq("id", active.id)
        .select("id")
        .single();
      if (retireError) throw retireError;
      await logAdminAction(client, {
        actorId,
        action: "update",
        tableName: "compatibility_rules",
        recordId: active.id,
        previousValues: { status: "active" },
        newValues: { status: "superseded", superseded_by: id },
      });
    }
    const { data, error } = await client
      .from("compatibility_rules")
      .update({ status: "active", valid_from: now })
      .eq("id", id)
      .select(RULE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "compatibility_rules",
      recordId: id,
      previousValues: { status: "draft" },
      newValues: { status: "active", valid_from: now },
    });
    return { ok: true, rule: data };
  } catch (error) {
    console.error("activateAdminRule failed:", error);
    return { ok: false, error: friendlyRuleError(error) };
  }
}

/**
 * Retire an active version (valid_to now). The group is left with
 * no active rule until another version is activated.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string, rule?: object }>}
 */
export async function retireAdminRule(client, actorId, id) {
  try {
    const previous = await getAdminRuleById(client, id);
    if (!previous) return { ok: false, error: "Rule not found." };
    if (previous.status !== "active") {
      return {
        ok: false,
        error: `Only an active version can be retired (this version is ${previous.status}).`,
      };
    }
    const now = new Date().toISOString();
    const { data, error } = await client
      .from("compatibility_rules")
      .update({ status: "retired", valid_to: now })
      .eq("id", id)
      .select(RULE_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "compatibility_rules",
      recordId: id,
      previousValues: { status: "active" },
      newValues: { status: "retired", valid_to: now },
    });
    return { ok: true, rule: data };
  } catch (error) {
    console.error("retireAdminRule failed:", error);
    return { ok: false, error: friendlyRuleError(error) };
  }
}

/**
 * Delete a draft version. Only drafts may be deleted — versions
 * that have ever been active are kept for audit (the database
 * trigger enforces this too).
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminRuleDraft(client, actorId, id) {
  try {
    const previous = await getAdminRuleById(client, id);
    if (!previous) return { ok: false, error: "Rule not found." };
    if (previous.status !== "draft") {
      return {
        ok: false,
        error:
          `Version ${previous.version} is ${previous.status} and is kept ` +
          "for audit. Only drafts can be deleted.",
      };
    }
    const { error } = await client
      .from("compatibility_rules")
      .delete()
      .eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "compatibility_rules",
      recordId: id,
      previousValues: previous,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminRuleDraft failed:", error);
    return { ok: false, error: friendlyRuleError(error) };
  }
}

/**
 * Turn a database rule error into a readable message. The
 * immutability and delete triggers raise plain exceptions; when
 * one reaches the app (a client bypassing the UI, or a race), the
 * admin sees what happened instead of a crash.
 * @param {unknown} error
 * @returns {string}
 */
function friendlyRuleError(error) {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("immutable")) {
    return (
      "This rule version is immutable once active. " +
      "Create a new version instead."
    );
  }
  if (message.includes("cannot delete rule version")) {
    return (
      "This version has been active and is kept for audit. " +
      "Only drafts can be deleted."
    );
  }
  return "Could not save the rule. Please try again.";
}
