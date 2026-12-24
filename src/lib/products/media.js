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
  const parts = media.storage_path.split("/").filter(Boolean);
  const filename = parts.pop();
  if (!filename) return null;
  // Folder decides the public directory: products/<slug>/<file> is
  // served from /images/products/<file> (existing convention),
  // brands/<slug>/<file> from /images/brands/<file>, and so on.
  // Filenames must therefore be unique within their folder.
  const folder = ["products", "brands", "categories", "smart-home"].includes(parts[0])
    ? parts[0]
    : "products";
  // NAS batches keep exact official images in batch subfolders
  // (nas-batch1-a, nas-batch2-a, nas-media) so provenance batches stay
  // auditable; legacy products/<slug>/<file> still resolves to the
  // flat seed directory.
  const batchFolder = /^nas-(batch\d+-[a-z0-9-]+|media)$/.test(parts[1] ?? "")
    ? `${parts[1]}/`
    : "";
  return `/images/${folder}/${batchFolder}${filename}`;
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
  // An AI/illustrative image must never be described as a photograph.
  if (media && media.is_ai_generated) return `${productName} illustrative image`;
  return `${productName} product photo`;
}

/** Label shown wherever an AI-generated image appears. */
export const ILLUSTRATIVE_IMAGE_LABEL =
  "Illustrative image — not a product photograph";

/**
 * Provenance line for one media row: the required attribution when
 * there is one, otherwise the recorded source and licence. Returns
 * null when nothing is recorded — provenance is never invented.
 * @param {ProductMedia|null|undefined} media
 * @returns {string|null}
 */
export function mediaProvenanceText(media) {
  if (!media) return null;
  if (media.attribution_required && media.attribution_text) {
    return media.attribution_text;
  }
  const parts = [];
  if (media.source_name) parts.push(`Image: ${media.source_name}`);
  if (media.licence) parts.push(media.licence);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * Display shape for one media row (product image or brand logo):
 * src, alt, illustrative flag/label, caption and provenance.
 * @param {ProductMedia|null|undefined} media
 * @param {string} fallbackName
 * @returns {{ src: string, alt: string, isIllustrative: boolean,
 *   illustrativeLabel: string|null, caption: string|null,
 *   attributionText: string|null, provenanceText: string|null } | null}
 */
export function mediaDisplay(media, fallbackName) {
  const src = productImageSrc(media);
  if (!src) return null;
  const isIllustrative = media.is_ai_generated === true;
  return {
    src,
    alt: productImageAlt(media, fallbackName),
    isIllustrative,
    illustrativeLabel: isIllustrative ? ILLUSTRATIVE_IMAGE_LABEL : null,
    caption: media.caption || null,
    attributionText: media.attribution_required
      ? media.attribution_text || null
      : null,
    provenanceText: mediaProvenanceText(media),
  };
}

/**
 * The brand logo to show, or null for the initial-letter fallback.
 * A logo is a trademark: it is shown only when the media row is a
 * logo whose commercial use is confirmed (commercial_use_allowed
 * true, which the database only allows with licence evidence or a
 * permission reference). Unknown/false never means yes, and an
 * AI-generated "logo" is never a brand's logo.
 * Note RLS: the logo media row must also carry brand_id = the brand
 * (product_media_public_read), or the public embed returns null.
 * @param {object|null|undefined} brand Brand row with optional
 *   `logo_media` embed.
 * @returns {ReturnType<typeof mediaDisplay>}
 */
export function brandLogoImage(brand) {
  const media = brand?.logo_media;
  const editorialLogo =
    media?.commercial_use_allowed === false &&
    /editorial\s*\/\s*nominative/i.test(media.permission_reference ?? "");
  if (!media || (media.commercial_use_allowed !== true && !editorialLogo)) {
    // Sanity brandProfile logo, already gated on confirmed
    // commercial use + not AI-generated where it was built
    // (sanityBrandLogo); re-checked here so a hand-assembled
    // object can never smuggle an illustrative "logo" through.
    const sanityLogo = brand?.sanityLogo;
    if (
      sanityLogo &&
      typeof sanityLogo.src === "string" &&
      sanityLogo.src &&
      sanityLogo.isIllustrative !== true
    ) {
      return {
        ...sanityLogo,
        alt: sanityLogo.alt || `${brand.name} logo`,
        isIllustrative: false,
        illustrativeLabel: null,
      };
    }
    return null;
  }
  if (media.is_ai_generated) return null;
  if (media.media_type && media.media_type !== "logo") return null;
  const display = mediaDisplay(media, brand.name);
  if (!display) return null;
  return {
    ...display,
    alt: media.alt_text || `${brand.name} logo`,
    isIllustrative: false,
    illustrativeLabel: null,
  };
}

/**
 * The image a product card shows: the product's embedded primary
 * media (from the `primary_media` embed on the product query), or
 * null when the product has no primary image. Cards render the
 * "Product image not yet available" placeholder for null.
 * @param {object} product A product row with an optional
 *   `primary_media` embed (a product_media row or null).
 * @returns {ReturnType<typeof mediaDisplay>}
 */
export function productCardImage(product) {
  if (!product || !product.primary_media) return null;
  return mediaDisplay(product.primary_media, product.name);
}

/**
 * CSS object-position for a full-bleed product image frame. Every
 * product image fills its frame edge to edge (object-cover, the
 * ecommerce pattern): an opaque lifestyle photo covers the frame
 * with no letterbox bars, and a transparent packshot shows the
 * light-blue productImage field behind it. Cover crops, so the
 * crop is focal-safe: a recorded Sanity hotspot (focalPoint, or a
 * raw hotspot on the image value) anchors the crop on the product;
 * with no hotspot recorded the centre is used, never a guess.
 * @param {object|null|undefined} image Display shape, optionally
 *   carrying focalPoint {x, y} or hotspot {x, y} in 0..1.
 * @returns {string} e.g. "50% 50%".
 */
export function productImageObjectPosition(image) {
  const point = image?.focalPoint ?? image?.hotspot ?? null;
  const x = point && Number.isFinite(point.x) ? point.x : null;
  const y = point && Number.isFinite(point.y) ? point.y : null;
  if (x === null || y === null || x < 0 || x > 1 || y < 0 || y > 1) {
    return "50% 50%";
  }
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}
