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
    let image = builder.image(source).auto("format").quality(75);
    if (width) image = image.width(width);
    return image.url();
  } catch {
    return null;
  }
}

/**
 * Card display shape for a Sanity brandProfile logo — same shape
 * as brandLogoImage() for Supabase logo media, so BrandLogo renders
 * one component whichever source supplied the logo. Trademark
 * discipline mirrors normalizeLogo in the directory join: the logo
 * is exposed only when commercial use is confirmed in its
 * provenance and it is not AI-generated; otherwise null and the
 * caller falls back to the honest initial-letter tile. A logo
 * with no provenance recorded is never shown on a guess.
 * @param {object|null|undefined} profile Sanity brandProfile.
 * @param {string} fallbackName Brand name for alt fallback.
 * @returns {object|null}
 */
export function sanityBrandLogo(profile, fallbackName) {
  const provenance = profile?.logoProvenance ?? null;
  if (provenance?.commercialUseAllowed !== true) return null;
  if (provenance?.isAiGenerated === true) return null;
  const src = sanityImageUrl(profile?.logo, { width: 400 });
  if (!src) return null;
  const attributionText =
    provenance.attributionRequired && provenance.attributionText
      ? provenance.attributionText
      : null;
  const provenanceParts = [];
  if (provenance.sourceName) provenanceParts.push(`Logo: ${provenance.sourceName}`);
  if (provenance.licence) provenanceParts.push(provenance.licence);
  return {
    src,
    alt: profile.logo?.alt || `${fallbackName} logo`,
    isIllustrative: false,
    illustrativeLabel: null,
    caption: profile.logo?.caption || null,
    attributionText,
    provenanceText: attributionText || provenanceParts.join(" · ") || null,
  };
}

/**
 * Card display shape for a Sanity productProfile featured image —
 * same shape as mediaDisplay() for catalogue media, so listing
 * cards render one image component whichever source supplied it.
 * Null when the profile has no usable featured image; callers fall
 * back to catalogue media, then the honest placeholder. An
 * AI-generated image stays labelled illustrative, never a photo.
 * @param {object|null|undefined} profile Sanity productProfile (summary or full).
 * @param {string} fallbackName Product name for alt fallback.
 * @returns {object|null}
 */
export function sanityProfileCardImage(profile, fallbackName) {
  const src = sanityImageUrl(profile?.featuredImage, { width: 800 });
  if (!src) return null;
  const provenance = profile.featuredImageProvenance ?? null;
  const isIllustrative = provenance?.isAiGenerated === true;
  const attributionText =
    provenance?.attributionRequired && provenance?.attributionText
      ? provenance.attributionText
      : null;
  const provenanceParts = [];
  if (provenance?.sourceName) provenanceParts.push(`Image: ${provenance.sourceName}`);
  if (provenance?.licence) provenanceParts.push(provenance.licence);
  const hotspot = profile.featuredImage?.hotspot;
  return {
    src,
    // Recorded focal point anchors the full-bleed cover crop on
    // the product; absent hotspot means centre crop downstream.
    focalPoint:
      hotspot && Number.isFinite(hotspot.x) && Number.isFinite(hotspot.y)
        ? { x: hotspot.x, y: hotspot.y }
        : null,
    alt:
      profile.featuredImage?.alt ||
      (isIllustrative
        ? `${fallbackName} illustrative image`
        : `${fallbackName} product image`),
    isIllustrative,
    illustrativeLabel: isIllustrative
      ? "Illustrative image — not a product photograph"
      : null,
    caption: profile.featuredImage?.caption || null,
    attributionText,
    provenanceText: attributionText || provenanceParts.join(" · ") || null,
  };
}
