import { logAdminAction } from "./audit.js";
import { ADMIN_PAGE_SIZE, escapeIlike } from "./products.js";
import { applyIdScope, resolveSiteScope } from "./site-scope.js";

/**
 * Admin specification-definition data access and mutations
 * (Phase 4, slice 2; DATABASE_SCHEMA.md §2.5).
 *
 * Definitions are the schema of the catalogue: which specs exist
 * for a product type, their data type, unit and display rules.
 * The database CHECKs make an inconsistent definition
 * unrepresentable (an enum without allowed values, or a list
 * without an element type, cannot be inserted); the Zod schemas in
 * src/lib/admin/validation.js mirror those CHECKs server-side.
 *
 * Editing a definition never rewrites existing spec values:
 * key, product type and data type are immutable after creation
 * (the update schema does not accept them), and enum_values /
 * list_element_type may only change while the definition is
 * unused — the update function checks usage first and refuses
 * otherwise. specification_definitions has no row-level audit
 * trigger, so the explicit app-level audit row is the only record
 * of these changes.
 */

const DEFINITION_COLUMNS =
  "id, product_type_id, key, label, area, data_type, unit, enum_values, " +
  "list_element_type, is_comparable, is_key_spec, higher_is_better, " +
  "difference_threshold_pct, display_order, help_text, created_at, updated_at";

/**
 * Paginated admin definition list, ordered by product type then
 * display order. Filter by product type and free-text search over
 * key/label/area.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q]
 * @param {string} [filters.productTypeId]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ definitions: object[], total: number, page: number,
 *   perPage: number, totalPages: number }>}
 */
export async function listAdminSpecDefinitions(
  client,
  { q = "", productTypeId = "", categorySlug = "", page = 1, perPage = ADMIN_PAGE_SIZE } = {},
) {
  const offset = (page - 1) * perPage;
  // Definitions belong to a product type, which belongs to one
  // section category: scope by the section's type ids. An explicit
  // product_type_id from another section intersects to zero rows.
  const scope = await resolveSiteScope(client, categorySlug, { productTypes: true });
  const applyFilters = (query) => {
    let filtered = scope ? applyIdScope(query, "product_type_id", scope.productTypeIds) : query;
    if (productTypeId) filtered = filtered.eq("product_type_id", productTypeId);
    if (q) {
      const pattern = `%${escapeIlike(q)}%`;
      filtered = filtered.or(
        `key.ilike.${pattern},label.ilike.${pattern},area.ilike.${pattern}`,
      );
    }
    return filtered;
  };

  let countQuery = client
    .from("specification_definitions")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  let query = client
    .from("specification_definitions")
    .select(DEFINITION_COLUMNS)
    .order("product_type_id", { ascending: true })
    .order("display_order", { ascending: true })
    .order("key", { ascending: true })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const total = count ?? 0;
  return {
    definitions: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * One definition, with how many stored spec values reference it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<{ definition: object, usageCount: number } | null>}
 */
export async function getAdminSpecDefinitionById(client, id) {
  const { data, error } = await client
    .from("specification_definitions")
    .select(DEFINITION_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const usageCount = await countDefinitionUsage(client, id);
  return { definition: data, usageCount };
}

/**
 * How many product_specifications rows reference a definition.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} definitionId
 * @returns {Promise<number>}
 */
export async function countDefinitionUsage(client, definitionId) {
  const { count, error } = await client
    .from("product_specifications")
    .select("id", { count: "exact", head: true })
    .eq("spec_definition_id", definitionId);
  if (error) throw error;
  return count ?? 0;
}

/**
 * Create a definition. The (product_type_id, key) uniqueness is
 * checked first so the refusal is readable; the database UNIQUE
 * constraint is the second line of defence.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminSpecDefinitionCreateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, definition?: object }>}
 */
export async function createAdminSpecDefinition(client, actorId, input) {
  try {
    const { count, error: checkError } = await client
      .from("specification_definitions")
      .select("id", { count: "exact", head: true })
      .eq("product_type_id", input.product_type_id)
      .eq("key", input.key);
    if (checkError) throw checkError;
    if ((count ?? 0) > 0) {
      return {
        ok: false,
        error: `A definition with key "${input.key}" already exists for this product type.`,
      };
    }
    const { data, error } = await client
      .from("specification_definitions")
      .insert(input)
      .select(DEFINITION_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "specification_definitions",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, definition: data };
  } catch (error) {
    console.error("createAdminSpecDefinition failed:", error);
    return { ok: false, error: "Could not create the definition. Please try again." };
  }
}

/**
 * Update a definition's mutable fields. Key, product type and data
 * type are immutable (they are not in the update schema). Changing
 * enum_values or list_element_type is refused while stored spec
 * values reference the definition — the change would silently
 * invalidate them, and editing a definition never rewrites existing
 * spec values.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminSpecDefinitionUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, definition?: object }>}
 */
export async function updateAdminSpecDefinition(client, actorId, id, input) {
  try {
    const loaded = await getAdminSpecDefinitionById(client, id);
    if (!loaded) return { ok: false, error: "Definition not found." };
    const { definition: previous, usageCount } = loaded;

    const enumChanged =
      JSON.stringify(input.enum_values ?? null) !==
      JSON.stringify(previous.enum_values ?? null);
    const listTypeChanged =
      (input.list_element_type ?? null) !==
      (previous.list_element_type ?? null);
    if ((enumChanged || listTypeChanged) && usageCount > 0) {
      return {
        ok: false,
        error:
          `This definition is used by ${usageCount} stored specification ` +
          "value(s). Allowed values and list element types cannot change " +
          "while values exist — create a new definition instead.",
      };
    }

    const { data, error } = await client
      .from("specification_definitions")
      .update(input)
      .eq("id", id)
      .select(DEFINITION_COLUMNS)
      .single();
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "specification_definitions",
      recordId: id,
      previousValues: previous,
      newValues: data,
    });
    return { ok: true, definition: data };
  } catch (error) {
    console.error("updateAdminSpecDefinition failed:", error);
    return { ok: false, error: "Could not save the definition. Please try again." };
  }
}

/**
 * Delete a definition. Refused while stored spec values reference
 * it — deleting would orphan them.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminSpecDefinition(client, actorId, id) {
  try {
    const loaded = await getAdminSpecDefinitionById(client, id);
    if (!loaded) return { ok: false, error: "Definition not found." };
    if (loaded.usageCount > 0) {
      return {
        ok: false,
        error:
          `This definition is used by ${loaded.usageCount} stored ` +
          "specification value(s). Remove those values first.",
      };
    }
    const { error } = await client
      .from("specification_definitions")
      .delete()
      .eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "specification_definitions",
      recordId: id,
      previousValues: loaded.definition,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminSpecDefinition failed:", error);
    return { ok: false, error: "Could not delete the definition. Please try again." };
  }
}
