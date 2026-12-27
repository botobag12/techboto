import Link from "next/link";
import CompareToggle from "@/components/compare/CompareToggle";
import { productCardImage, productImageObjectPosition } from "@/lib/products/media";
import { productCardLine } from "@/lib/products/card-line";
import { sanityProfileCardImage } from "@/lib/sanity/images";
import { brandDisplayName } from "@/lib/brands/display";

export const PRICE_POSITION_LABELS = {
  cheaper: "Cheaper than similar products",
  similar: "Similarly priced",
  more_expensive: "More expensive than similar products",
  unavailable: null,
};

/**
 * ProductCard — one product in a listing grid, image-dominant by
 * owner direction (2026-12-22): the product image carries the
 * card, under it only the product name and ONE line — the
 * SEO/recommendation line (verdict headline, else SEO title, else
 * tagline; see productCardLine). No paragraph text, brand row,
 * badges or provenance caption under the image; the full summary,
 * verdict, provenance and price position live on the product page.
 * Every image fills its square frame edge to edge (object-cover,
 * the ecommerce pattern, owner direction 2026-12-22): an opaque
 * lifestyle photo covers the frame with no letterbox bars, and a
 * transparent packshot shows the light-blue productImage field
 * behind it so white products stay visible. The cover crop is
 * focal-safe — a recorded Sanity hotspot anchors it on the
 * product, otherwise it crops from the centre.
 * Two honest exceptions stay visible: an AI/illustrative image is
 * labelled on the image itself, and a licence-required attribution
 * renders as one tiny truncated line. Never an exact price
 * (PROJECT_REQUIREMENTS.md §10). The compare toggle sits outside
 * the card link, over the top-right corner, so adding a product to
 * the comparison tray never navigates away.
 * @param {object} props
 * @param {import("@/lib/products/queries").Product} props.product
 *   Catalogue row, or a synthetic row for a Sanity-only detailed
 *   profile (slug/name/model/tagline/brands).
 * @param {object} [props.profile] Published Sanity productProfile
 *   summary; its featured image is the card image wherever the
 *   product is listed, catalogue media is the fallback.
 * @param {string} [props.brandName] Brand display name when the
 *   product row carries no brands embed.
 * @returns {import("react").ReactElement}
 */
export default function ProductCard({ product, profile = null, brandName: brandNameProp = null }) {
  const brandName = brandDisplayName(brandNameProp || (product.brands ? product.brands.name : null));
  const image =
    sanityProfileCardImage(profile, product.name) ?? productCardImage(product);
  const line = productCardLine(profile, product);
  // Brand identity without a separate row: prefix the name only
  // when the name does not already carry the brand.
  const displayName =
    brandName && !product.name.toLowerCase().includes(brandName.toLowerCase())
      ? `${brandName} ${product.name}`
      : product.name;

  return (
    // The compare toggle sits outside the card link (a button inside
    // a link is invalid HTML) and is positioned over the card's
    // top-right corner; it never navigates to the product page.
    <div className="relative h-full">
      <Link
        prefetch={false}
        href={`/products/${product.slug}`}
        className="group block h-full rounded-xl border border-line bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
      >
        {image ? (
          <div className="relative overflow-hidden rounded-lg border border-brand/20 bg-productImage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              style={{ objectPosition: productImageObjectPosition(image) }}
              loading="lazy"
            />
            {image.isIllustrative ? (
              <span className="absolute bottom-2 left-2 rounded-full bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Illustrative image
              </span>
            ) : null}
          </div>
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-dashed border-brand/30 bg-productImage px-4 text-center text-sm text-muted">
            Product image not yet available
          </div>
        )}
        <h3 className="mt-3 line-clamp-2 min-h-10 text-base font-semibold leading-snug text-ink">
          {displayName}
          {product.model && !displayName.includes(product.model) ? (
            <span className="font-normal text-muted">{" "}{product.model}</span>
          ) : null}
        </h3>
        {line ? (
          <p className="mt-1 truncate text-sm text-muted" title={line}>
            {line}
          </p>
        ) : null}
        {image?.attributionText ? (
          <p className="mt-1 truncate text-[11px] text-muted" title={image.attributionText}>
            {image.attributionText}
          </p>
        ) : null}
      </Link>
      <div className="absolute right-3 top-3">
        <CompareToggle product={{ ...product, card_image: image }} />
      </div>
    </div>
  );
}
