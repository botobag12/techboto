"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminProductTypeCreateSchema,
  adminProductTypeUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminProductType,
  updateAdminProductType,
  deleteAdminProductType,
} from "@/lib/admin/taxonomy";

/**
 * Admin product-type Server Actions (Phase 4, slice 3).
 *
 * Same shape as the category actions: requireAdmin first, Zod
 * validation before any write, { ok, error } state for
 * useActionState, redirect to the type's detail page on create.
 * The slug and owning category are set at creation and never
 * change; delete is refused while products or spec definitions
 * reference the type.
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
 * Create a product type and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createProductTypeAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminProductTypeCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminProductType(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/product-types");
  redirect(`/admin/product-types/${result.productType.id}`);
}

/**
 * Update a product type's mutable fields.
 * @param {string} productTypeId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateProductTypeAction(
  productTypeId,
  _prevState,
  formData,
) {
  const { user } = await requireAdmin();
  const parsed = adminProductTypeUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminProductType(
    getSupabaseAdminClient(),
    user.id,
    productTypeId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/product-types");
  revalidatePath(`/admin/product-types/${productTypeId}`);
  return { ok: true };
}

/**
 * Delete a product type. Refused while products or spec
 * definitions reference it.
 * @param {string} productTypeId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteProductTypeAction(
  productTypeId,
  _prevState,
  _formData,
) {
  const { user } = await requireAdmin();
  const result = await deleteAdminProductType(
    getSupabaseAdminClient(),
    user.id,
    productTypeId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/product-types");
  redirect("/admin/product-types");
}
