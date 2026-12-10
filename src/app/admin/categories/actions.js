"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from "@/lib/admin/taxonomy";

/**
 * Admin category Server Actions (Phase 4, slice 3).
 *
 * Same shape as the spec-definition actions (slice 2):
 * requireAdmin first, Zod validation before any write, { ok,
 * error } state for useActionState, redirect to the category's
 * detail page on create. The slug is set at creation and never
 * changes; delete is refused while product types exist.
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
 * Create a category and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createCategoryAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminCategoryCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminCategory(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/categories");
  redirect(`/admin/categories/${result.category.id}`);
}

/**
 * Update a category's mutable fields.
 * @param {string} categoryId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateCategoryAction(categoryId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminCategoryUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminCategory(
    getSupabaseAdminClient(),
    user.id,
    categoryId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/categories");
  revalidatePath(`/admin/categories/${categoryId}`);
  return { ok: true };
}

/**
 * Delete a category. Refused while product types reference it.
 * @param {string} categoryId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteCategoryAction(categoryId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await deleteAdminCategory(
    getSupabaseAdminClient(),
    user.id,
    categoryId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}
