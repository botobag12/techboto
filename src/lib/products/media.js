/**
 * Product image helpers (public pages).
 *
 * Product photos are stored in Supabase Storage under
 * `products/<product-slug>/<filename>` (product_media.storage_path).
 * Until the Storage bucket exists, the seed files are served from the
 * app itself at `/images/products/<filename>` (copied there from
 * supabase/seed/product-images/ by the seed step). When the bucket is
 * created and the files are uploaded, productImageSrc() is the one
 * place that changes: it will return the public Storage URL instead.
 *
 * A product with no primary image, or whose primary image is not
 * confirmed licensed for commercial use (commercial_use_allowed is
 * not true), shows the neutral placeholder — never a fake photo.
 */

/**
 * @typedef {object} ProductMedia
 * @property {string} id
 * @property {string|null} product_id
 * @property {string|null} storage_path Storage path, e.g.
 *   `products/canon-eos-r6-mark-ii/main.jpg`.
 * @property {string|null} original_url
 * @property {string} alt_text
 * @property {string|null} caption
 * @property {boolean} attribution_required
 * @property {string|null} attribution_text
 * @property {boolean|null} commercial_use_allowed
 * @property {boolean} is_primary
 */

const MEDIA_COLUMNS =
  "id, product_id, media_type, storage_path, original_url, alt_text, " +
  "caption, source_name, licence, attribution_required, attribution_text, " +
  "licence_verified_at, is_ai_generated, sort_order, is_primary, " +
  "licence_evidence_url, permission_reference, commercial_use_allowed";

/**
 * The primary image row of one product, or null. Takes the Supabase
 * client as its first argument (the admin-lib pattern), so it is
 * testable against the in-memory fake client; the public query in
 * src/lib/products/queries.js wraps it with the public client. A
 * primary image exists only where the seed/admin set one — and only
 * a primary image whose commercial_use_allowed is true is ever
 * published with the product (the publish gate enforces that).
 * @param {object} supabase Supabase client (public client in
 *   production, fake client in tests).
 * @param {string} productId
 * @returns {Promise<ProductMedia|null>}
 */
export async function fetchPrimaryMedia(supabase, productId) {
  const { data, error } = await supabase
    .from("product_media")
    .select(MEDIA_COLUMNS)
    .eq("product_id", productId)
    .eq("is_primary", true)
    .maybeSingle();
  if (error) throw error;
  return /** @type {ProductMedia|null} */ (data);
}

/**
 * Public URL for a product_media row, or null when the row carries no
 * usable local file. Only the filename of the storage path is used:
 * the file is served from /images/products/ until Storage exists.
 * @param {ProductMedia|null|undefined} media
 * @returns {string|null}
 */
export function productImageSrc(media) {
  if (!media || !media.storage_path) return null;
  const filename = media.storage_path.split("/").filter(Boolean).pop();
  if (!filename) return null;
  return `/images/products/${filename}`;
}

/**
 * Alt text for a product image, falling back to the product name when
 * the media row has no alt text (alt text is required on media rows,
 * so the fallback is defensive only).
 * @param {ProductMedia|null|undefined} media
 * @param {string} productName
 * @returns {string}
 */
export function productImageAlt(media, productName) {
  if (media && media.alt_text) return media.alt_text;
  return `${productName} product photo`;
}

/**
 * The image a product card shows: the product's embedded primary
 * media (from the `primary_media` embed on the product query), or
 * null when the product has no primary image. Cards render the
 * "Product image not yet available" placeholder for null.
 * @param {object} product A product row with an optional
 *   `primary_media` embed (a product_media row or null).
 * @returns {{ src: string, alt: string, attributionText: string|null } | null}
 */
export function productCardImage(product) {
  if (!product || !product.primary_media) return null;
  const src = productImageSrc(product.primary_media);
  if (!src) return null;
  return {
    src,
    alt: productImageAlt(product.primary_media, product.name),
    attributionText: product.primary_media.attribution_required
      ? product.primary_media.attribution_text
      : null,
  };
}
