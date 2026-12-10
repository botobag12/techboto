"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  adminMediaCreateSchema,
  adminMediaUpdateSchema,
} from "@/lib/admin/validation";
import {
  createAdminMedia,
  updateAdminMedia,
  setPrimaryAdminMedia,
  clearPrimaryAdminMedia,
  deleteAdminMedia,
} from "@/lib/admin/media";

/**
 * Admin media Server Actions (Phase 4, slice 2).
 *
 * Same shape as the product actions (slice 1): requireAdmin first,
 * Zod validation before any write, { ok, error } state for
 * useActionState. The signed-upload URL itself is a Route Handler
 * (src/app/api/admin/media/sign-upload/route.js) — it returns JSON
 * for the client-side upload, which a Server Action cannot do.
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
 * Register a media row and go to its detail page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createMediaAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminMediaCreateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminMedia(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/media");
  redirect(`/admin/media/${result.media.id}`);
}

/**
 * Edit a media row's licence and descriptive fields.
 * @param {string} mediaId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateMediaAction(mediaId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminMediaUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminMedia(
    getSupabaseAdminClient(),
    user.id,
    mediaId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/media");
  revalidatePath(`/admin/media/${mediaId}`);
  return { ok: true };
}

/**
 * Make a media row the product's primary image.
 * @param {string} productId
 * @param {string} mediaId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function setPrimaryMediaAction(productId, mediaId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await setPrimaryAdminMedia(
    getSupabaseAdminClient(),
    user.id,
    productId,
    mediaId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/media");
  revalidatePath(`/admin/media/${mediaId}`);
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

/**
 * Clear a product's primary image.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function clearPrimaryMediaAction(productId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await clearPrimaryAdminMedia(
    getSupabaseAdminClient(),
    user.id,
    productId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/media");
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

/**
 * Delete a media row. Refused while it is a product's primary image.
 * @param {string} mediaId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function deleteMediaAction(mediaId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await deleteAdminMedia(
    getSupabaseAdminClient(),
    user.id,
    mediaId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/media");
  redirect("/admin/media");
}
