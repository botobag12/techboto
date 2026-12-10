import AreaSection from "./AreaSection";

/**
 * CompareTable — the full specification record, grouped by area
 * (ARCHITECTURE.md §6). Every specification the shared product type
 * defines is shown; nothing is hidden because it is equal or
 * missing. Areas are collapsible sections, each with its per-area
 * leader.
 * @param {object} props
 * @param {import("@/lib/compare/engine").ComparisonResult} props.comparison
 * @returns {import("react").ReactElement}
 */
export default function CompareTable({ comparison }) {
  return (
    <section aria-labelledby="full-table-heading">
      <h2 id="full-table-heading" className="text-2xl font-bold">
        Full specifications
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Every specification for this product type, grouped by area.
        Tinted rows are the specifications where the products differ;
        “Not specified” means the value has not been recorded for that
        product — it is never guessed, and it never counts for or
        against the product.
      </p>
      <div className="mt-4 space-y-4">
        {comparison.areas.map((areaComparison) => (
          <AreaSection
            key={areaComparison.area}
            areaComparison={areaComparison}
            products={comparison.products}
          />
        ))}
      </div>
    </section>
  );
}
