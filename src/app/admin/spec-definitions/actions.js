"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminSpecDefinitionCreateSchema,
  adminSpecDefinitionUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminSpecDefinition,
  updateAdminSpecDefinition,
  deleteAdminSpecDefinition,
} from "@/lib/admin/specs";

/**
 * Admin specification-definition Server Actions (Phase 4, slice 2).
 *
 * Same shape as the product actions (slice 1): requireAdmin first,
 * Zod validation before any write, { ok, error } state for
 * useActionState, redirect to the definition's detail page on
 * create. Key, product type and data type are immutable after
 * creation; the update function also refuses changing allowed
 * values or the list element type while stored values exist.
 * @typedef {object} ActionState
 * @property {boolean} ok
 * @property {string} [error]
 */

/**
 * @param {FormData} formData
 * @returns {object} The form fields as a plain object.
 */
function formObject(formData) {
  return Object.fromEntries(formData.entries());
}

/**
 * Create a definition and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createSpecDefinitionAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminSpecDefinitionCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminSpecDefinition(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/spec-definitions");
  redirect(`/admin/spec-definitions/${result.definition.id}`);
}

/**
 * Update a definition's mutable fields.
 * @param {string} definitionId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateSpecDefinitionAction(definitionId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminSpecDefinitionUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminSpecDefinition(
    getSupabaseAdminClient(),
    user.id,
    definitionId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/spec-definitions");
  revalidatePath(`/admin/spec-definitions/${definitionId}`);
  return { ok: true };
}

/**
 * Delete a definition. Refused while stored spec values reference it.
 * @param {string} definitionId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteSpecDefinitionAction(definitionId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await deleteAdminSpecDefinition(
    getSupabaseAdminClient(),
    user.id,
    definitionId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/spec-definitions");
  redirect("/admin/spec-definitions");
}
