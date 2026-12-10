"use client";

import { createElement, useState } from "react";

// Written with React.createElement (no JSX) on purpose: the test
// runner is plain `node --test` with no JSX transform, so a JSX
// component could not be imported by its unit test (see
// tests/selected-product-showcase.test.js) — the same constraint
// as src/components/PageBanner.js.
//
// The specification table below mirrors src/components/products/
// SpecTable.js (and through it the compare page's tables) in
// structure and classes — same grouping by area, same collapsible
// sections with Collapse all / Show all, same "n of m specified"
// counts, same two-column Specification | Value rows, same
// "Not specified" for a missing value. It is reimplemented here
// rather than imported because SpecTable is JSX and cannot be
// imported by the test runner; keep the two in step if either
// changes. The compare table's multi-product concepts (per-area
// leaders, difference tinting, "Best" badges, scoring) do not
// apply to one product and are deliberately absent.

/**
 * SelectedProductShowcase — the big product panel on
 * /compatibility (CompatibilityChecker). Once a product is picked,
 * it shows the product's photo big and full-width, with the
 * product's specifications underneath, grouped by area exactly
 * like the compare page's tables. The photo comes from the picker
 * product view (already the full primary-image URL); the specs
 * are fetched by the parent from
 * /api/products/[slug]/specifications and passed in as props, so
 * this component stays pure and testable.
 * @param {object} props
 * @param {{ name: string, model: string|null,
 *   image: { src: string, alt: string } | null }} props.product
 *   The picked product (picker view shape).
 * @param {"idle"|"loading"|"ready"|"error"} props.specsStatus Whether
 *   the specifications have loaded ("idle" is the first render
 *   before the fetch starts; it renders as loading).
 * @param {import("@/lib/products/queries").SpecificationDefinition[]} [props.definitions]
 *   Specification definitions for the product's type.
 * @param {{[key: string]: string|null}} [props.values] Formatted
 *   specification values by definition key (null = not specified).
 * @returns {import("react").ReactElement}
 */
export default function SelectedProductShowcase({
  product,
  specsStatus,
  definitions = [],
  values = {},
}) {
  // Areas the reader collapsed; everything is open by default.
  // A collapsed set (rather than an open set) is used on purpose:
  // the definitions arrive after mount, so an open set initialised
  // from the first render would be empty and every area would
  // start closed once the data landed.
  const [collapsedAreas, setCollapsedAreas] = useState(() => new Set());

  const groups = new Map();
  for (const definition of definitions) {
    const area = definition.area || "General";
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(definition);
  }
  const areas = [...groups.keys()];
  const allOpen =
    areas.length > 0 && areas.every((area) => !collapsedAreas.has(area));

  /**
   * Toggle one area, keeping the rest as they are.
   * @param {string} area
   * @returns {void}
   */
  function toggleArea(area) {
    setCollapsedAreas((previous) => {
      const next = new Set(previous);
      if (next.has(area)) next.delete(area);
      else next.add(area);
      return next;
    });
  }

  const image = product.image;
  const photo = image
    ? createElement(
        "div",
        {
          className:
            "overflow-hidden rounded-xl border border-line bg-surface shadow-sm",
        },
        createElement("img", {
          src: image.src,
          alt: image.alt,
          className: "aspect-[16/9] w-full object-cover",
        }),
      )
    : createElement(
        "div",
        {
          className:
            "flex aspect-[16/9] w-full items-center justify-center rounded-xl border border-dashed border-line bg-surface px-4 text-center text-muted",
        },
        "Product image not yet available",
      );

  let specsBlock;
  if (specsStatus === "loading" || specsStatus === "idle") {
    specsBlock = createElement(
      "p",
      { role: "status", className: "mt-3 text-sm text-muted" },
      "Loading specifications…",
    );
  } else if (specsStatus === "error") {
    specsBlock = createElement(
      "p",
      {
        role: "alert",
        className: "mt-3 text-sm text-status-incompatible",
      },
      "Specifications unavailable right now",
    );
  } else if (definitions.length === 0) {
    specsBlock = createElement(
      "p",
      { className: "mt-3 text-sm text-muted" },
      "No specification definitions exist for this product type yet.",
    );
  } else {
    specsBlock = createElement(
      "div",
      { className: "mt-4" },
      areas.length > 1
        ? createElement(
            "div",
            { className: "mb-4 flex flex-wrap gap-2" },
            createElement(
              "button",
              {
                type: "button",
                className: "btn-secondary px-3 py-1.5 text-sm",
                onClick: () => setCollapsedAreas(new Set(areas)),
                disabled: collapsedAreas.size === 0,
              },
              "Collapse all",
            ),
            createElement(
              "button",
              {
                type: "button",
                className: "btn-secondary px-3 py-1.5 text-sm",
                onClick: () => setCollapsedAreas(new Set()),
                disabled: allOpen,
              },
              "Show all",
            ),
          )
        : null,
      createElement(
        "div",
        { className: "space-y-4" },
        [...groups.entries()].map(([area, defs]) => {
          const isOpen = !collapsedAreas.has(area);
          const specifiedCount = defs.filter(
            (definition) =>
              values[definition.key] !== null &&
              values[definition.key] !== undefined &&
              values[definition.key] !== "",
          ).length;
          return createElement(
            "section",
            {
              key: area,
              className: "overflow-hidden rounded-lg border border-line",
            },
            createElement(
              "h3",
              { className: "m-0" },
              createElement(
                "button",
                {
                  type: "button",
                  className:
                    "flex w-full cursor-pointer items-center gap-3 bg-surface px-4 py-3 text-left",
                  "aria-expanded": isOpen,
                  onClick: () => toggleArea(area),
                },
                createElement(
                  "svg",
                  {
                    "aria-hidden": true,
                    className: `h-4 w-4 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-90" : ""
                    }`,
                    viewBox: "0 0 16 16",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                  },
                  createElement("path", { d: "M6 3l5 5-5 5" }),
                ),
                createElement(
                  "span",
                  {
                    className:
                      "border-l-4 border-brand pl-3 text-base font-semibold text-ink",
                  },
                  area,
                ),
                createElement(
                  "span",
                  {
                    className: "ml-auto shrink-0 text-sm font-normal text-muted",
                  },
                  `${specifiedCount} of ${defs.length} specified`,
                ),
              ),
            ),
            isOpen
              ? createElement(
                  "div",
                  { className: "border-t border-line" },
                  createElement(
                    "div",
                    { className: "overflow-x-auto" },
                    createElement(
                      "table",
                      {
                        className:
                          "w-full border-collapse bg-white text-left text-sm",
                      },
                      createElement(
                        "caption",
                        { className: "sr-only" },
                        `${area} specifications`,
                      ),
                      createElement(
                        "thead",
                        null,
                        createElement(
                          "tr",
                          { className: "border-b border-line bg-surface" },
                          createElement(
                            "th",
                            {
                              scope: "col",
                              className:
                                "sticky left-0 bg-surface px-4 py-3 font-semibold text-ink",
                            },
                            "Specification",
                          ),
                          createElement(
                            "th",
                            {
                              scope: "col",
                              className:
                                "sticky left-0 bg-surface px-4 py-3 font-semibold text-ink",
                            },
                            "Value",
                          ),
                        ),
                      ),
                      createElement(
                        "tbody",
                        null,
                        defs.map((definition) => {
                          const label = definition.unit
                            ? `${definition.label} (${definition.unit})`
                            : definition.label;
                          const value = values[definition.key];
                          const cell =
                            value === null ||
                            value === undefined ||
                            value === "" ? (
                              createElement(
                                "span",
                                { className: "text-muted" },
                                "Not specified",
                              )
                            ) : (
                              value
                            );
                          return createElement(
                            "tr",
                            {
                              key: definition.key,
                              className:
                                "border-b border-line last:border-b-0 odd:bg-white even:bg-surface/50",
                            },
                            createElement(
                              "td",
                              { className: "tnum px-4 py-3 align-top" },
                              label,
                            ),
                            createElement(
                              "td",
                              { className: "tnum px-4 py-3 align-top" },
                              cell,
                            ),
                          );
                        }),
                      ),
                    ),
                  ),
                )
              : null,
          );
        }),
      ),
    );
  }

  return createElement(
    "section",
    {
      "aria-labelledby": "selected-product-heading",
      className: "mt-10",
    },
    createElement("p", { className: "eyebrow" }, "Selected product"),
    createElement(
      "h2",
      {
        id: "selected-product-heading",
        className: "mt-2 text-2xl font-bold text-ink",
      },
      product.name,
      product.model
        ? createElement(
            "span",
            { className: "font-normal text-muted" },
            ` ${product.model}`,
          )
        : null,
    ),
    createElement("figure", { className: "mt-6" }, photo),
    createElement(
      "div",
      { className: "mt-8" },
      createElement(
        "h3",
        { className: "text-xl font-semibold text-ink" },
        "Specifications",
      ),
      specsBlock,
    ),
  );
}
