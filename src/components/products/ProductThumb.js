/**
 * ProductThumb — the small square product thumbnail used wherever a
 * product appears as a link or a list entry: the compatibility
 * picker, the compare sticky bar and table headers, and the compare
 * tray and index. One component so the sizing, cropping and
 * no-image placeholder are the same everywhere.
 *
 * The photo fills the square (object-cover) — the same "cover the
 * whole box" treatment as the listing images. A product with no
 * image shows the neutral "No image" placeholder, never a fake
 * photo. The thumbnail is decorative where the product name sits
 * next to it, so callers pass alt "" there; elsewhere pass the
 * product's alt text.
 * @param {object} props
 * @param {{ src: string, alt: string } | null} [props.image] The
 *   product's image ({ src, alt }) or null when there is none.
 * @param {string} props.name Product name, used in the placeholder's
 *   accessible label.
 * @param {"sm"|"md"|"lg"} [props.size] sm is 32px, md is 44px, lg is
 *   48px. Defaults to "md".
 * @param {string} [props.className] Extra classes.
 * @returns {import("react").ReactElement}
 */
export default function ProductThumb({
  image = null,
  name,
  size = "md",
  className = "",
}) {
  const sizeClass =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-11 w-11";
  const textClass = size === "lg" ? "text-xs" : "text-[10px]";

  if (image && image.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image.src}
        alt={image.alt ?? ""}
        loading="lazy"
        className={`shrink-0 rounded-md border border-line bg-surface object-cover ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={`No image available for ${name}`}
      className={`flex shrink-0 items-center justify-center rounded-md border border-dashed border-line bg-surface px-0.5 text-center leading-none text-muted ${sizeClass} ${textClass} ${className}`}
    >
      No image
    </span>
  );
}
