/**
 * ImageProvenance — the caption under a product/brand image: the
 * illustrative-image label first (when the image is AI-generated,
 * it is never presented as a product photograph), then the caption
 * and the recorded provenance (required attribution, or source and
 * licence). Renders nothing when there is nothing honest to say —
 * provenance is never invented.
 * @param {object} props
 * @param {object|null} props.image Display shape from mediaDisplay()
 *   / productCardImage() / brandLogoImage().
 * @param {string} [props.className]
 * @returns {import("react").ReactElement|null}
 */
export default function ImageProvenance({ image, className = "" }) {
  if (!image) return null;
  const lines = [
    image.illustrativeLabel,
    image.caption,
    image.provenanceText,
  ].filter(Boolean);
  if (!lines.length) return null;
  return (
    <figcaption className={`text-xs leading-relaxed text-muted ${className}`}>
      {image.illustrativeLabel ? (
        <span className="font-semibold text-ink">
          {image.illustrativeLabel}
          {lines.length > 1 ? " · " : ""}
        </span>
      ) : null}
      {lines.slice(image.illustrativeLabel ? 1 : 0).join(" · ")}
    </figcaption>
  );
}
