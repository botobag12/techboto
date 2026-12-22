import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import CompareToggle from "@/components/compare/CompareToggle";
import { productCardImage } from "@/lib/products/media";
import { sanityProfileCardImage } from "@/lib/sanity/images";
import BrandLogo from "@/components/products/BrandLogo";
import ImageProvenance from "@/components/products/ImageProvenance";

export const PRICE_POSITION_LABELS = {
  cheaper: "Cheaper than similar products",
  similar: "Similarly priced",
  more_expensive: "More expensive than similar products",
  unavailable: null,
};

/**
 * ProductCard — one product in a listing grid. Shows the primary
 * product photo (or the neutral "Product image not yet available"
 * placeholder when there is none), the brand, name, model, tagline
 * and the relative price position only — never an exact price
 * (PROJECT_REQUIREMENTS.md §10). The whole card links to the product
 * detail page (`/products/[slug]`, built in a later Phase 3 slice);
 * with no published products yet, no card is rendered. The compare
 * toggle (Phase 5) sits outside the card link, over the top-right
 * corner, so adding a product to the comparison tray never
 * navigates away.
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
  const brandName = brandNameProp || (product.brands ? product.brands.name : null);
  const priceLabel = product.price_position
    ? PRICE_POSITION_LABELS[product.price_position]
    : null;
  const image =
    sanityProfileCardImage(profile, product.name) ?? productCardImage(product);

  return (
    // The compare toggle sits outside the card link (a button inside
    // a link is invalid HTML) and is positioned over the card's
    // top-right corner; it never navigates to the product page.
    <div className="relative h-full">
      <Card href={`/products/${product.slug}`}>
      {image ? (
        <figure className="mb-4">
          <div className="relative overflow-hidden rounded-lg border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              className="aspect-[4/3] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              loading="lazy"
            />
            {image.isIllustrative ? (
              <span className="absolute bottom-2 left-2 rounded-full bg-ink/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Illustrative image
              </span>
            ) : null}
          </div>
          <ImageProvenance image={image} className="mt-1.5" />
        </figure>
      ) : (
        <div className="mb-4 flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-line bg-surface px-4 text-center text-sm text-muted">
          Product image not yet available
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {brandName ? (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-brand">
            <BrandLogo brand={product.brands} size="sm" />
            {brandName}
          </span>
        ) : null}
        {product.verification_status === "verified" ? (
          <Badge tone="navy">Verified</Badge>
        ) : null}
      </div>
      <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-ink">
        {product.name}
        {product.model ? (
          <span className="font-normal text-muted"> {product.model}</span>
        ) : null}
      </h3>
      {product.tagline ? (
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.tagline}</p>
      ) : null}
      {priceLabel ? (
        <p className="mt-3">
          <Badge tone="neutral">{priceLabel}</Badge>
        </p>
      ) : null}
      </Card>
      <div className="absolute right-3 top-3">
        <CompareToggle product={{ ...product, card_image: image }} />
      </div>
    </div>
  );
}
