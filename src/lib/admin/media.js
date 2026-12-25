import { randomUUID } from "node:crypto";
import { logAdminAction } from "./audit.js";
import { ADMIN_PAGE_SIZE, escapeIlike } from "./products.js";
import { applyIdScope, fetchSiteMediaIds } from "./site-scope.js";

/**
 * Admin media data access and mutations (Phase 4, slice 2;
 * DATABASE_SCHEMA.md §2.8, IMAGE_AND_DATA_SOURCES.md).
 *
 * product_media is the image audit registry: every image carries
 * its source, creator, licence, attribution and licence evidence.
 * commercial_use_allowed is tri-state — true means confirmed,
 * false means not allowed, NULL means unknown and is NEVER treated
 * as yes (the publish gate in src/lib/admin/publish-gate.js reads
 * it the same way). A commercial-use claim must have evidence
 * behind it (licence_evidence_url or permission_reference); the
 * database CHECK enforces this and the app refuses first with a
 * readable message.
 *
 * Storage: uploads go through a signed-URL flow with the
 * service-role client; direct public bucket writes stay disabled.
 * No storage bucket exists yet (no migration creates one — see
 * supabase/storage/product-media-bucket.sql, a DRAFT for owner
 * approval), so createMediaUploadUrl fails cleanly with a clear
 * message until the bucket is created. Media rows may still be
 * registered with an original_url while the upload is arranged.
 */

export const MEDIA_BUCKET = "product-media";

const MEDIA_COLUMNS =
  "id, product_id, brand_id, category_id, media_type, storage_path, " +
  "original_url, alt_text, caption, source_name, creator, licence, " +
  "attribution_required, attribution_text, licence_verified_at, " +
  "is_ai_generated, sort_order, is_primary, licence_evidence_url, " +
  "permission_reference, commercial_use_allowed, licence_expires_at, " +
  "review_due_at, reviewed_by, created_by, created_at, updated_at";

/**
 * Licence status of one media row, for badges and filters.
 * @param {object} row - A product_media row.
 * @returns {"licensed" | "unlicensed" | "unknown"}
 */
export function licenceStatus(row) {
  if (row.commercial_use_allowed === true) return "licensed";
  if (row.commercial_use_allowed === false) return "unlicensed";
  return "unknown";
}

/**
 * Why one media row needs review: a licence that is due for
 * re-check, a licence that has expired (or is expiring), or a
 * commercial-use status that is not confirmed. Returns the
 * human-readable reasons, or an empty array when the row is fine.
 * @param {object} row - A product_media row.
 * @param {Date} [now] - The moment to compare against.
 * @returns {string[]}
 */
export function reviewReasons(row, now = new Date()) {
  const reasons = [];
  if (row.commercial_use_allowed !== true) {
    reasons.push(
      row.commercial_use_allowed === false
        ? "Commercial use is not allowed"
        : "Commercial use is unknown",
    );
  }
  if (row.review_due_at && new Date(row.review_due_at) <= now) {
    reasons.push("Licence review is due");
  }
  if (row.licence_expires_at && new Date(row.licence_expires_at) <= now) {
    reasons.push("Licence has expired");
  }
  return reasons;
}

/**
 * Paginated admin media list, newest first.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [filters]
 * @param {string} [filters.q] - Free text over alt text / source /
 *   caption.
 * @param {string} [filters.mediaType]
 * @param {string} [filters.licence] - licensed | unlicensed | unknown.
 * @param {boolean} [filters.needsReview] - Only rows in the review queue.
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @param {string} [filters.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ media: object[], products: Map<string, object>,
 *   total: number, page: number, perPage: number, totalPages: number }>}
 */
export async function listAdminMedia(
  client,
  {
    q = "",
    mediaType = "",
    licence = "",
    needsReview = false,
    categorySlug = "",
    page = 1,
    perPage = ADMIN_PAGE_SIZE,
  } = {},
) {
  const now = new Date().toISOString();
  // Section media = product photos of the section's products +
  // logos of its brands + its category/type media (site-scope.js).
  const mediaIds = await fetchSiteMediaIds(client, categorySlug);
  const applyFilters = (query) => {
    let filtered = mediaIds ? applyIdScope(query, "id", mediaIds) : query;
    if (mediaType) filtered = filtered.eq("media_type", mediaType);
    if (licence === "licensed") {
      filtered = filtered.eq("commercial_use_allowed", true);
    } else if (licence === "unlicensed") {
      filtered = filtered.eq("commercial_use_allowed", false);
    } else if (licence === "unknown") {
      filtered = filtered.is("commercial_use_allowed", null);
    }
    if (needsReview) {
      filtered = filtered.or(
        `review_due_at.lte.${now},licence_expires_at.lte.${now},` +
          "commercial_use_allowed.is.null,commercial_use_allowed.eq.false",
      );
    }
    if (q) {
      const pattern = `%${escapeIlike(q)}%`;
      filtered = filtered.or(
        `alt_text.ilike.${pattern},source_name.ilike.${pattern},caption.ilike.${pattern}`,
      );
    }
    return filtered;
  };

  let countQuery = client
    .from("product_media")
    .select("id", { count: "exact", head: true });
  countQuery = applyFilters(countQuery);
  const { count, error: countError } = await countQuery;
  if (countError) throw countError;

  const offset = (page - 1) * perPage;
  let query = client
    .from("product_media")
    .select(MEDIA_COLUMNS)
    .order("created_at", { ascending: false })
    .range(offset, offset + perPage - 1);
  query = applyFilters(query);
  const { data, error } = await query;
  if (error) throw error;

  const media = data ?? [];
  const productIds = [
    ...new Set(media.map((row) => row.product_id).filter(Boolean)),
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
    media,
    products,
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * The licence review queue (DATABASE_SCHEMA.md §2.8): media whose
 * review is due, whose licence has expired, or whose commercial
 * use is not confirmed. Ordered with the most overdue review
 * first; rows without a review date sort last.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {object} [options]
 * @param {number} [options.limit] - Rows to return.
 * @param {string} [options.categorySlug] Section slug (site_key); empty/all = every section.
 * @returns {Promise<{ rows: object[], reasons: Map<string, string[]> }>}
 */
export async function getMediaReviewQueue(client, { limit = 20, categorySlug = "" } = {}) {
  const now = new Date();
  const mediaIds = await fetchSiteMediaIds(client, categorySlug);
  let query = client
    .from("product_media")
    .select(MEDIA_COLUMNS)
    .or(
      `review_due_at.lte.${now.toISOString()},` +
        `licence_expires_at.lte.${now.toISOString()},` +
        "commercial_use_allowed.is.null,commercial_use_allowed.eq.false",
    );
  if (mediaIds) query = applyIdScope(query, "id", mediaIds);
  const { data, error } = await query
    .order("review_due_at", { ascending: true })
    .limit(limit);
  if (error) throw error;
  const rows = data ?? [];
  const reasons = new Map(
    rows.map((row) => [row.id, reviewReasons(row, now)]),
  );
  return { rows, reasons };
}

/**
 * One media row by id.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} id
 * @returns {Promise<object|null>}
 */
export async function getAdminMediaById(client, id) {
  const { data, error } = await client
    .from("product_media")
    .select(MEDIA_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

/**
 * The evidence rule, applied to the merged row: a commercial-use
 * claim (true) needs an evidence URL or a permission reference.
 * @param {object} row - The would-be stored row.
 * @returns {string|null} An error message, or null when it holds.
 */
function evidenceError(row) {
  if (
    row.commercial_use_allowed === true &&
    !row.licence_evidence_url &&
    !row.permission_reference
  ) {
    return (
      "Marking commercial use as allowed needs licence evidence: " +
      "an evidence URL or a permission reference."
    );
  }
  return null;
}

/**
 * Register a media row. is_primary is never set here — the
 * set-primary action owns it.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {object} input - Validated by adminMediaCreateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, media?: object }>}
 */
export async function createAdminMedia(client, actorId, input) {
  try {
    const error = evidenceError(input);
    if (error) return { ok: false, error };
    const { data, error: insertError } = await client
      .from("product_media")
      .insert({
        ...input,
        product_id: input.product_id ?? null,
        brand_id: input.brand_id ?? null,
        category_id: input.category_id ?? null,
        is_primary: false,
        created_by: actorId,
      })
      .select(MEDIA_COLUMNS)
      .single();
    if (insertError) throw insertError;
    await logAdminAction(client, {
      actorId,
      action: "insert",
      tableName: "product_media",
      recordId: data.id,
      newValues: data,
    });
    return { ok: true, media: data };
  } catch (error) {
    console.error("createAdminMedia failed:", error);
    return { ok: false, error: "Could not register the media. Please try again." };
  }
}

/**
 * Edit a media row's licence and descriptive fields. Product,
 * brand, category, media type and storage path are immutable.
 * The evidence rule is checked against the merged row, so
 * clearing evidence while commercial use is confirmed is refused.
 * Setting reviewed_by to the acting admin records who last
 * verified the licence.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @param {object} input - Validated by adminMediaUpdateSchema.
 * @returns {Promise<{ ok: boolean, error?: string, media?: object }>}
 */
export async function updateAdminMedia(client, actorId, id, input) {
  try {
    const previous = await getAdminMediaById(client, id);
    if (!previous) return { ok: false, error: "Media not found." };
    const merged = { ...previous, ...input };
    const error = evidenceError(merged);
    if (error) return { ok: false, error };
    const { data, error: updateError } = await client
      .from("product_media")
      .update({ ...input, reviewed_by: actorId })
      .eq("id", id)
      .select(MEDIA_COLUMNS)
      .single();
    if (updateError) throw updateError;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "product_media",
      recordId: id,
      previousValues: previous,
      newValues: data,
    });
    return { ok: true, media: data };
  } catch (error) {
    console.error("updateAdminMedia failed:", error);
    return { ok: false, error: "Could not save the media. Please try again." };
  }
}

/**
 * Make one media row the product's primary image: the row's
 * is_primary is set, its siblings are cleared, and
 * products.primary_media_id points at it (the publish gate reads
 * that column). The product must own the row.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @param {string} mediaId
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function setPrimaryAdminMedia(client, actorId, productId, mediaId) {
  try {
    const media = await getAdminMediaById(client, mediaId);
    if (!media) return { ok: false, error: "Media not found." };
    if (media.product_id !== productId) {
      return { ok: false, error: "This image does not belong to the product." };
    }
    const { data: product, error: productError } = await client
      .from("products")
      .select("id, primary_media_id")
      .eq("id", productId)
      .maybeSingle();
    if (productError) throw productError;
    if (!product) return { ok: false, error: "Product not found." };

    const { error: clearError } = await client
      .from("product_media")
      .update({ is_primary: false })
      .eq("product_id", productId)
      .eq("is_primary", true);
    if (clearError) throw clearError;
    const { error: setError } = await client
      .from("product_media")
      .update({ is_primary: true })
      .eq("id", mediaId);
    if (setError) throw setError;
    const { error: productUpdateError } = await client
      .from("products")
      .update({ primary_media_id: mediaId })
      .eq("id", productId);
    if (productUpdateError) throw productUpdateError;

    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "products",
      recordId: productId,
      previousValues: { primary_media_id: product.primary_media_id ?? null },
      newValues: { primary_media_id: mediaId },
    });
    return { ok: true };
  } catch (error) {
    console.error("setPrimaryAdminMedia failed:", error);
    return { ok: false, error: "Could not set the primary image. Please try again." };
  }
}

/**
 * Clear a product's primary image.
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} productId
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function clearPrimaryAdminMedia(client, actorId, productId) {
  try {
    const { data: product, error: productError } = await client
      .from("products")
      .select("id, primary_media_id")
      .eq("id", productId)
      .maybeSingle();
    if (productError) throw productError;
    if (!product) return { ok: false, error: "Product not found." };
    if (!product.primary_media_id) {
      return { ok: false, error: "This product has no primary image." };
    }
    const { error: clearError } = await client
      .from("product_media")
      .update({ is_primary: false })
      .eq("product_id", productId)
      .eq("is_primary", true);
    if (clearError) throw clearError;
    const { error: productUpdateError } = await client
      .from("products")
      .update({ primary_media_id: null })
      .eq("id", productId);
    if (productUpdateError) throw productUpdateError;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "products",
      recordId: productId,
      previousValues: { primary_media_id: product.primary_media_id },
      newValues: { primary_media_id: null },
    });
    return { ok: true };
  } catch (error) {
    console.error("clearPrimaryAdminMedia failed:", error);
    return { ok: false, error: "Could not clear the primary image. Please try again." };
  }
}

/**
 * Delete a media row. Refused while it is a product's primary
 * image — clear the primary first. (No file is deleted here: no
 * storage bucket exists yet, so registered rows have no file; once
 * uploads go live, delete the storage object in the same change.)
 * @param {import("@supabase/supabase-js").SupabaseClient} client
 * @param {string} actorId
 * @param {string} id
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function deleteAdminMedia(client, actorId, id) {
  try {
    const previous = await getAdminMediaById(client, id);
    if (!previous) return { ok: false, error: "Media not found." };
    if (previous.is_primary) {
      return {
        ok: false,
        error:
          "This is the product's primary image. Clear the primary image first.",
      };
    }
    if (previous.product_id) {
      const { data: product, error: productError } = await client
        .from("products")
        .select("id, primary_media_id")
        .eq("id", previous.product_id)
        .maybeSingle();
      if (productError) throw productError;
      if (product?.primary_media_id === id) {
        return {
          ok: false,
          error:
            "This is the product's primary image. Clear the primary image first.",
        };
      }
    }
    const { error } = await client
      .from("product_media")
      .delete()
      .eq("id", id);
    if (error) throw error;
    await logAdminAction(client, {
      actorId,
      action: "delete",
      tableName: "product_media",
      recordId: id,
      previousValues: previous,
    });
    return { ok: true };
  } catch (error) {
    console.error("deleteAdminMedia failed:", error);
    return { ok: false, error: "Could not delete the media. Please try again." };
  }
}

/**
 * Build the storage path for an upload and ask Supabase Storage
 * for a signed upload URL. The path is server-generated
 * (products/<slug>/<uuid>-<filename>) so a client can never write
 * outside its own product folder. The upload itself is a PUT to
 * the returned signed URL with the returned token; the client then
 * registers the media row with the returned path.
 * @param {object} storage - client.storage (the service-role
 *   client's storage namespace).
 * @param {object} product - The products row (slug is read).
 * @param {string} filename - The plain file name from the form.
 * @returns {Promise<{ ok: boolean, error?: string, signedUrl?: string,
 *   token?: string, path?: string }>}
 */
export async function createMediaUploadUrl(storage, product, filename) {
  const safeName = filename.replace(/[^A-Za-z0-9._-]+/g, "-");
  const path = `products/${product.slug}/${randomUUID()}-${safeName}`;
  try {
    const { data, error } = await storage
      .from(MEDIA_BUCKET)
      .createSignedUploadUrl(path);
    if (error) throw error;
    if (!data?.signedUrl || !data?.token) {
      throw new Error("Storage returned no signed URL.");
    }
    return { ok: true, signedUrl: data.signedUrl, token: data.token, path };
  } catch (error) {
    console.error("createMediaUploadUrl failed:", error);
    const message = error instanceof Error ? error.message : "";
    if (/bucket not found/i.test(message)) {
      return {
        ok: false,
        error:
          "The product-media storage bucket does not exist yet. " +
          "Create it (supabase/storage/product-media-bucket.sql) before uploading.",
      };
    }
    return {
      ok: false,
      error: "Could not create an upload URL. Please try again.",
    };
  }
}
