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
        Every specification for this product type, grouped by area.
        Tinted rows are the specifications where the products differ;
        “Not specified” means the value has not been recorded for that
        product — it is never guessed, and it never counts for or
        against the product.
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
    </section>
  );
}
