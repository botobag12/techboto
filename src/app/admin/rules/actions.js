"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminRuleCreateSchema,
  adminRuleUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminRule,
  updateAdminRuleDraft,
  createNewRuleVersion,
  activateAdminRule,
  retireAdminRule,
  deleteAdminRuleDraft,
} from "@/lib/admin/rules";

/**
 * Admin compatibility-rule Server Actions (Phase 4, slice 2).
 *
 * Same shape as the product actions (slice 1): requireAdmin first,
 * Zod validation before any write, { ok, error } state for
 * useActionState. Rule versions are immutable once active — the
 * actions refuse edits to non-drafts before the database trigger
 * would, and activation retires the previous active version first
 * (see src/lib/admin/rules.js).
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
 * Create a rule as a draft version and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createRuleAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminRuleCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminRule(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  redirect(`/admin/rules/${result.rule.id}`);
}

/**
 * Edit a draft version.
 * @param {string} ruleId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateRuleDraftAction(ruleId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminRuleUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminRuleDraft(
    getSupabaseAdminClient(),
    user.id,
    ruleId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  revalidatePath(`/admin/rules/${ruleId}`);
  return { ok: true };
}

/**
 * Create a new draft version from an existing version, and go to it.
 * @param {string} ruleId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function newRuleVersionAction(ruleId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await createNewRuleVersion(
    getSupabaseAdminClient(),
    user.id,
    ruleId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  redirect(`/admin/rules/${result.rule.id}`);
}

/**
 * Activate a draft version (retiring the previously active one).
 * @param {string} ruleId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function activateRuleAction(ruleId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await activateAdminRule(
    getSupabaseAdminClient(),
    user.id,
    ruleId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  revalidatePath(`/admin/rules/${ruleId}`);
  return { ok: true };
}

/**
 * Retire an active version.
 * @param {string} ruleId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function retireRuleAction(ruleId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await retireAdminRule(
    getSupabaseAdminClient(),
    user.id,
    ruleId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  revalidatePath(`/admin/rules/${ruleId}`);
  return { ok: true };
}

/**
 * Delete a draft version. Refused for any version that has been active.
 * @param {string} ruleId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteRuleDraftAction(ruleId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await deleteAdminRuleDraft(
    getSupabaseAdminClient(),
    user.id,
    ruleId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/rules");
  redirect("/admin/rules");
}
