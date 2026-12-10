import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export const PRICE_POSITION_LABELS = {
  cheaper: "Cheaper than similar products",
  similar: "Similarly priced",
  more_expensive: "More expensive than similar products",
  unavailable: null,
};

/**
 * ProductCard — one product in a listing grid. Shows the brand, name,
 * model, tagline and the relative price position only — never an exact
 * price (PROJECT_REQUIREMENTS.md §10). The whole card links to the
 * product detail page (`/products/[slug]`, built in a later Phase 3
 * slice); with no published products yet, no card is rendered.
 * @param {object} props
 * @param {import("@/lib/products/queries").Product} props.product
 * @returns {import("react").ReactElement}
 */
export default function ProductCard({ product }) {
  const brandName = product.brands ? product.brands.name : null;
  const priceLabel = product.price_position
    ? PRICE_POSITION_LABELS[product.price_position]
    : null;

  return (
    <Card href={`/products/${product.slug}`}>
      <div className="flex flex-wrap items-center gap-2">
        {brandName ? (
          <span className="text-sm font-medium text-brand">{brandName}</span>
        ) : null}
        {product.verification_status === "verified" ? (
          <Badge tone="navy">Verified</Badge>
        ) : null}
      </div>
      <h3 className="mt-2 text-lg font-semibold text-ink">
        {product.name}
        {product.model ? (
          <span className="font-normal text-muted"> {product.model}</span>
        ) : null}
      </h3>
      {product.tagline ? (
        <p className="mt-1 text-sm text-muted">{product.tagline}</p>
      ) : null}
      {priceLabel ? (
        <p className="mt-3">
          <Badge tone="neutral">{priceLabel}</Badge>
        </p>
      ) : null}
    </Card>
  );
}
