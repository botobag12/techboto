import { requireAdmin } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminSignUploadSchema } from "@/lib/admin/validation";
import { createMediaUploadUrl } from "@/lib/admin/media";

/**
 * Signed upload URL for admin media (Phase 4, slice 2;
 * DATABASE_SCHEMA.md §2.8: uploads go through a signed-URL flow;
 * direct public bucket writes stay disabled).
 *
 * POST { product_id, filename, content_type } → { ok, signedUrl,
 * token, path } (or { ok: false, error }). The client PUTs the
 * file to the signed URL, then registers the media row with the
 * returned path. The storage path is server-generated
 * (products/<slug>/<uuid>-<filename>) so a client can never write
 * outside its own product folder.
 *
 * The product-media bucket does not exist yet (see
 * supabase/storage/product-media-bucket.sql, a DRAFT for owner
 * approval). Until it is created this endpoint answers 503 with a
 * clear message — uploads are not silently broken.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function POST(request) {
  await requireAdmin();
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Request body must be JSON." },
      { status: 400 },
    );
  }
  const parsed = adminSignUploadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Please check the upload details." },
      { status: 400 },
    );
  }
  const client = getSupabaseAdminClient();
  const { data: product, error: productError } = await client
    .from("products")
    .select("id, slug")
    .eq("id", parsed.data.product_id)
    .maybeSingle();
  if (productError) {
    console.error("sign-upload product lookup failed:", productError);
    return Response.json(
      { ok: false, error: "Could not create an upload URL." },
      { status: 500 },
    );
  }
  if (!product) {
    return Response.json(
      { ok: false, error: "Product not found." },
      { status: 404 },
    );
  }
  const result = await createMediaUploadUrl(
    client.storage,
    product,
    parsed.data.filename,
  );
  if (!result.ok) {
    const bucketMissing = result.error.includes("bucket does not exist");
    return Response.json(
      { ok: false, error: result.error },
      { status: bucketMissing ? 503 : 500 },
    );
  }
  return Response.json({
    ok: true,
    signedUrl: result.signedUrl,
    token: result.token,
    path: result.path,
  });
}
