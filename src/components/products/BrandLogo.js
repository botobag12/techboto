import { brandLogoImage } from "@/lib/products/media";

/**
 * BrandLogo — the brand's real logo when a licensed logo media row
 * exists (brands.logo_media_id, commercial use confirmed), otherwise
 * the neutral initial-letter tile. An unconfirmed, AI-generated or
 * non-logo image is never shown as a brand's logo (brandLogoImage).
 * The logo sits on white with object-contain so wide wordmarks are
 * never cropped. Decorative next to the brand name by default;
 * pass decorative={false} where the logo stands alone.
 * @param {object} props
 * @param {object} props.brand Brand row, optionally with `logo_media`.
 * @param {"sm"|"md"|"lg"} [props.size] sm 24px, md 48px, lg 64px.
 * @param {boolean} [props.decorative] Defaults to true (alt="").
 * @returns {import("react").ReactElement}
 */
export default function BrandLogo({ brand, size = "md", decorative = true }) {
  const logo = brandLogoImage(brand);
  const box =
    size === "sm"
      ? "h-6 w-10"
      : size === "lg"
        ? "h-16 w-24"
        : "h-12 w-20";
  const tile =
    size === "sm" ? "h-6 w-6 text-xs" : size === "lg" ? "h-16 w-16 text-2xl" : "h-12 w-12 text-xl";

  if (logo) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-sm ${box}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo.src}
          alt={decorative ? "" : logo.alt}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl bg-brand-soft font-bold text-brand shadow-sm ${tile}`}
    >
      {(brand?.name || "?").charAt(0).toUpperCase()}
    </span>
  );
}
