"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminBrandCreateSchema,
  adminBrandUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminBrand,
  updateAdminBrand,
  deleteAdminBrand,
} from "@/lib/admin/taxonomy";

/**
 * Admin brand Server Actions (Phase 4, slice 3).
 *
 * Same shape as the category actions: requireAdmin first, Zod
 * validation before any write, { ok, error } state for
 * useActionState, redirect to the brand's detail page on create.
 * The slug is set at creation and never changes; delete is
 * refused while products reference the brand.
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
 * Create a brand and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createBrandAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminBrandCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminBrand(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/brands");
  redirect(`/admin/brands/${result.brand.id}`);
}

/**
 * Update a brand's mutable fields.
 * @param {string} brandId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateBrandAction(brandId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminBrandUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminBrand(
    getSupabaseAdminClient(),
    user.id,
    brandId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/brands");
  revalidatePath(`/admin/brands/${brandId}`);
  return { ok: true };
}

/**
 * Delete a brand. Refused while products reference it.
 * @param {string} brandId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteBrandAction(brandId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await deleteAdminBrand(
    getSupabaseAdminClient(),
    user.id,
    brandId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/brands");
  redirect("/admin/brands");
}
