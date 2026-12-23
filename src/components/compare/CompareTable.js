"use client";

import { useState } from "react";
import AreaSection from "./AreaSection";

/**
 * CompareTable — the full specification record, grouped by area
 * (ARCHITECTURE.md §6). Every specification the shared product type
 * defines is shown; nothing is hidden because it is equal or
 * missing. Areas are collapsible sections, each with its per-area
 * leader, with a Collapse all / Show all control — the same
 * progressive-disclosure pattern as the product-page specification
 * table, so the reader learns the layout once.
 * @param {object} props
 * @param {import("@/lib/compare/engine").ComparisonResult} props.comparison
 * @returns {import("react").ReactElement}
 */
export default function CompareTable({ comparison }) {
  const areas = comparison.areas.map((area) => area.area);

  // All areas open by default; the buttons below collapse or expand
  // every area at once.
  const [openAreas, setOpenAreas] = useState(() => new Set(areas));
  const allOpen = areas.length > 0 && areas.every((area) => openAreas.has(area));

  /**
   * Toggle one area, keeping the rest as they are.
   * @param {string} area
   */
  function toggleArea(area) {
    setOpenAreas((previous) => {
      const next = new Set(previous);
      if (next.has(area)) next.delete(area);
      else next.add(area);
      return next;
    });
  }

  return (
    <section aria-labelledby="full-table-heading">
      <p className="eyebrow">Complete record</p>
      <h2 id="full-table-heading" className="mt-2 text-2xl font-bold">
        Full specifications
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Available features first, grouped by area; tinted rows are
        where the products differ. “Not specified” means the value
        has not been recorded for that product — it is never guessed,
        and it never counts for or against the product. Values
        specified for nobody are listed separately at the end.
      </p>
      {areas.length > 1 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secondary px-3 py-1.5 text-sm"
            onClick={() => setOpenAreas(new Set())}
            disabled={openAreas.size === 0}
          >
            Collapse all
          </button>
          <button
            type="button"
            className="btn-secondary px-3 py-1.5 text-sm"
            onClick={() => setOpenAreas(new Set(areas))}
            disabled={allOpen}
          >
            Show all
          </button>
        </div>
      ) : null}
      <div className="mt-4 space-y-4">
        {comparison.areas.map((areaComparison) => (
          <AreaSection
            key={areaComparison.area}
            areaComparison={areaComparison}
            products={comparison.products}
            open={openAreas.has(areaComparison.area)}
            onToggle={() => toggleArea(areaComparison.area)}
          />
        ))}
      </div>
      {comparison.summary?.unspecifiedByProduct?.some((entry) => entry.labels.length) ? (
        <div className="mt-6 rounded-lg border border-line bg-surface px-4 py-3">
          <h3 className="font-semibold text-ink">Unspecified values</h3>
          <p className="mt-1 text-sm text-muted">
            These recorded-feature gaps are shown for honesty. They are not
            treated as absent features and never decide the pick.
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {comparison.summary.unspecifiedByProduct.map((entry) => (
              <li key={entry.productId}>
                <span className="font-medium text-ink">{entry.name}: </span>
                <span className="text-muted">
                  {entry.labels.length ? entry.labels.join(", ") : "Nothing unspecified"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
