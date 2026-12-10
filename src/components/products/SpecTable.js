"use client";

import { useState } from "react";
import Table from "@/components/ui/Table";

/**
 * SpecTable — specification definitions and values for one product,
 * grouped by area. Each area is a collapsible section (all open by
 * default) with a Collapse all / Show all control, so a long
 * specification record can be scanned area by area — the same
 * progressive-disclosure pattern as the comparison table. A missing
 * or unconfirmed value renders as "Not specified" — never guessed
 * (PROJECT_REQUIREMENTS.md §8), and the same wording as the
 * comparison tables, so missing values read identically everywhere.
 * @param {object} props
 * @param {import("@/lib/products/queries").SpecificationDefinition[]} props.definitions
 * @param {{[key: string]: string|null|undefined}} [props.values]
 * @returns {import("react").ReactElement}
 */
export default function SpecTable({ definitions, values = {} }) {
  const groups = new Map();
  for (const definition of definitions) {
    const area = definition.area || "General";
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(definition);
  }
  const areas = [...groups.keys()];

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
    <div>
      {areas.length > 1 ? (
        <div className="mb-4 flex flex-wrap gap-2">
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
      <div className="space-y-4">
        {[...groups.entries()].map(([area, defs]) => {
          const isOpen = openAreas.has(area);
          const specifiedCount = defs.filter(
            (definition) =>
              values[definition.key] !== null &&
              values[definition.key] !== undefined &&
              values[definition.key] !== "",
          ).length;
          return (
            <section
              key={area}
              className="overflow-hidden rounded-lg border border-line"
            >
              <h3 className="m-0">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-3 bg-surface px-4 py-3 text-left"
                  aria-expanded={isOpen}
                  onClick={() => toggleArea(area)}
                >
                  <svg
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`}
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 3l5 5-5 5" />
                  </svg>
                  <span className="border-l-4 border-brand pl-3 text-base font-semibold text-ink">
                    {area}
                  </span>
                  <span className="ml-auto shrink-0 text-sm font-normal text-muted">
                    {specifiedCount} of {defs.length} specified
                  </span>
                </button>
              </h3>
              {isOpen ? (
                <div className="border-t border-line">
                  <Table
                    bare
                    caption={`${area} specifications`}
                    headers={["Specification", "Value"]}
                    rows={defs.map((definition) => {
                      const label = definition.unit
                        ? `${definition.label} (${definition.unit})`
                        : definition.label;
                      const value = values[definition.key];
                      const cell =
                        value === null || value === undefined || value === "" ? (
                          <span className="text-muted">Not specified</span>
                        ) : (
                          value
                        );
                      return [label, cell];
                    })}
                  />
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
