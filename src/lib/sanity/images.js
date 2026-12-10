import imageUrlBuilder from "@sanity/image-url";

/**
 * Sanity image URLs (CDN) for editorial images.
 *
 * Built from the public project id / dataset only — no client and no
 * token — so an image URL can be derived anywhere, including in
 * metadata. When Sanity is not configured, or the source has no asset
 * reference, this returns null and callers render no image instead of
 * a broken one.
 * @param {object|null|undefined} source A Sanity image value.
 * @param {object} [options]
 * @param {number} [options.width] Resize width in pixels.
 * @returns {string|null}
 */
export function sanityImageUrl(source, { width } = {}) {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!projectId || !source || !source.asset) return null;
  try {
    const builder = imageUrlBuilder({
      projectId,
      dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    });
    let image = builder.image(source);
    if (width) image = image.width(width);
    return image.url();
  } catch {
    return null;
  }
}
