import Card from "@/components/ui/Card";
import ProductThumb from "@/components/products/ProductThumb";
import { productCardImage } from "@/lib/products/media";

/**
 * FeaturedComparisonCard — one featured comparison on the homepage:
 * two products of the same type, side by side, linking to their
 * compare page. Both products show their small thumbnail (the same
 * ProductThumb used in the compatibility picker and the compare
 * tray), so the card reads as a head-to-head at a glance. The
 * whole card links to /compare/<slug>+<slug>; the type label is
 * the shared product type, never a popularity claim.
 * @param {object} props
 * @param {import("@/lib/compare/featured").FeaturedComparison} props.pair
 * @param {string} [props.typeName] The shared product type name.
 * @returns {import("react").ReactElement}
 */
export default function FeaturedComparisonCard({ pair, typeName }) {
  const [first, second] = pair.products;
  const firstBrand = first.brands ? first.brands.name : null;
  const secondBrand = second.brands ? second.brands.name : null;

  return (
    <Card href={pair.href}>
      {typeName ? <p className="eyebrow">{typeName}</p> : null}
      <div className="mt-3 flex items-center gap-3">
        <ProductThumb
          image={productCardImage(first)}
          name={first.name}
          size="lg"
        />
        <span
          aria-hidden="true"
          className="text-sm font-semibold text-muted"
        >
          vs
        </span>
        <ProductThumb
          image={productCardImage(second)}
          name={second.name}
          size="lg"
        />
      </div>
      <h3 className="mt-4 line-clamp-2 text-lg font-semibold text-ink">
        {first.name}{" "}
        <span className="font-normal text-muted">vs</span> {second.name}
      </h3>
      <p className="mt-1 text-sm text-muted">
        {[firstBrand, secondBrand].filter(Boolean).join(" · ") ||
          "Two products of the same kind"}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
        Compare →
      </span>
      <span className="sr-only">
        Compare {first.name} with {second.name}
      </span>
    </Card>
  );
}
