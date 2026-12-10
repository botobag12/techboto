"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils/slugs";
import {
  adminProductCreateSchema,
  adminProductUpdateSchema,
  adminPublishSchema,
  adminVerifySchema,
  adminSourceSchema,
  adminPriceSchema,
} from "@/lib/admin/validation";
import {
  createAdminProduct,
  updateAdminProduct,
  publishAdminProduct,
  unpublishAdminProduct,
  archiveAdminProduct,
  verifyAdminProduct,
  upsertAdminSpecValue,
  deleteAdminSpecValue,
  addAdminSource,
  deleteAdminSource,
  addAdminPriceRecord,
  deactivateAdminPriceRecord,
  getAdminProductById,
  parseSpecFormValue,
} from "@/lib/admin/products";

/**
 * Admin product Server Actions (Phase 4, slice 1).
 *
 * Every action starts with requireAdmin() — the admin area is
 * server-side only, and the service-role client is never exposed to
 * the browser. Inputs are validated with Zod before any write; the
 * database CHECKs, triggers and foreign keys are the second line of
 * defence. Actions return { ok, error } state for useActionState,
 * except create, which redirects to the new product's edit page on
 * success. Publish/unpublish/archive revalidate the affected public
 * paths (ARCHITECTURE.md §4: on-demand revalidation on admin
 * publish) so the public site reflects the change immediately.
 * @typedef {object} ActionState
 * @property {boolean} ok
 * @property {string} [error]
 */

/**
 * Revalidate every public path a product appears on, plus the admin
 * pages that list it. Called after any mutation that can change
 * what the public site shows.
 * @param {object} product - A products row with brands/categories
 *   embeds (name/slug).
 * @param {object} [previous] - The pre-change row, when the slug
 *   may have changed (the old public URL is revalidated too).
 */
function revalidateProduct(product, previous = null) {
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${product.id}`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  const slugs = new Set();
  for (const row of [product, previous]) {
    if (!row) continue;
    if (row.categories?.slug) slugs.add(`/categories/${row.categories.slug}`);
    if (row.brands?.slug) slugs.add(`/brands/${row.brands.slug}`);
    if (row.slug) slugs.add(`/products/${row.slug}`);
  }
  for (const path of slugs) revalidatePath(path);
}

/**
 * @param {FormData} formData
 * @returns {object} The form fields as a plain object.
 */
function formObject(formData) {
  return Object.fromEntries(formData.entries());
}

/**
 * Create a product and go to its edit page.
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>} Never returns on success (redirect).
 */
export async function createProductAction(_prevState, formData) {
  const { user } = await requireAdmin();
  const raw = formObject(formData);
  // A blank slug is generated from the name server-side (SECURITY.md
  // §5: slugs are generated server-side, never trusted from the
  // client without normalisation).
  if (!String(raw.slug ?? "").trim()) {
    raw.slug = slugify(String(raw.name ?? ""));
  }
  const parsed = adminProductCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await createAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/admin/products");
  redirect(`/admin/products/${result.product.id}`);
}

/**
 * Update a product's mutable fields.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function updateProductAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminProductUpdateSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await updateAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    productId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(result.product, result.previous);
  return { ok: true };
}

/**
 * Publish a product, enforcing the publish gate.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function publishProductAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminPublishSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await publishAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    productId,
    {
      licenceOverride: parsed.data.licence_override,
      licenceOverrideReason: parsed.data.licence_override_reason,
    },
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(result.product, result.previous);
  return { ok: true };
}

/**
 * Unpublish a published product (back to draft).
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function unpublishProductAction(productId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await unpublishAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    productId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(result.product, result.previous);
  return { ok: true };
}

/**
 * Archive a product.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} _formData
 * @returns {Promise<ActionState>}
 */
export async function archiveProductAction(productId, _prevState, _formData) {
  const { user } = await requireAdmin();
  const result = await archiveAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    productId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(result.product, result.previous);
  return { ok: true };
}

/**
 * Set a product's verification status, with reviewer note and
 * optional source. The verification-history trigger records the
 * change automatically.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function verifyProductAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminVerifySchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await verifyAdminProduct(
    getSupabaseAdminClient(),
    user.id,
    productId,
    {
      newStatus: parsed.data.new_status,
      note: parsed.data.note,
      sourceId: parsed.data.source_id ?? null,
    },
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(result.product, result.previous);
  return { ok: true };
}

/**
 * Save one specification value. The raw form value is parsed and
 * validated against the product type's definition with the same
 * Zod contract the database trigger mirrors.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function upsertSpecValueAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const client = getSupabaseAdminClient();
  const specDefinitionId = String(formData.get("spec_definition_id") ?? "");
  const rawValue = String(formData.get("value") ?? "");
  const detail = await getAdminProductById(client, productId);
  if (!detail) return { ok: false, error: "Product not found." };
  const definition = detail.definitions.find(
    (item) => item.id === specDefinitionId,
  );
  if (!definition) {
    return { ok: false, error: "Unknown specification definition." };
  }
  let value;
  try {
    value = parseSpecFormValue(definition, rawValue);
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid value.",
    };
  }
  const result = await upsertAdminSpecValue(client, user.id, productId, {
    specDefinitionId,
    value,
  });
  if (!result.ok) return { ok: false, error: result.error };
  revalidateProduct(detail.product);
  return { ok: true };
}

/**
 * Remove one stored specification value.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function deleteSpecValueAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const client = getSupabaseAdminClient();
  const specId = String(formData.get("spec_id") ?? "");
  const result = await deleteAdminSpecValue(client, user.id, productId, specId);
  if (!result.ok) return { ok: false, error: result.error };
  const detail = await getAdminProductById(client, productId);
  if (detail) revalidateProduct(detail.product);
  return { ok: true };
}

/**
 * Add a source row to a product.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function addSourceAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminSourceSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await addAdminSource(
    getSupabaseAdminClient(),
    user.id,
    productId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

/**
 * Remove a source row from a product.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function deleteSourceAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const sourceId = String(formData.get("source_id") ?? "");
  const result = await deleteAdminSource(
    getSupabaseAdminClient(),
    user.id,
    productId,
    sourceId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

/**
 * Add a price record to a product. Exact prices live in
 * price_records only and are never shown on a public surface.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function addPriceRecordAction(productId, _prevState, formData) {
  const { user } = await requireAdmin();
  const parsed = adminPriceSchema.safeParse(formObject(formData));
  if (!parsed.success) {
    return { ok: false, error: "Please check the form — some fields are invalid." };
  }
  const result = await addAdminPriceRecord(
    getSupabaseAdminClient(),
    user.id,
    productId,
    parsed.data,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

/**
 * Deactivate a price record (is_active = false). Rows are never
 * deleted — the history of collected prices is kept.
 * @param {string} productId
 * @param {ActionState} _prevState
 * @param {FormData} formData
 * @returns {Promise<ActionState>}
 */
export async function deactivatePriceRecordAction(
  productId,
  _prevState,
  formData,
) {
  const { user } = await requireAdmin();
  const priceId = String(formData.get("price_id") ?? "");
  const result = await deactivateAdminPriceRecord(
    getSupabaseAdminClient(),
    user.id,
    productId,
    priceId,
  );
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}
