import { createElement } from "react";

// Written with React.createElement (no JSX) on purpose: the test
// runner is plain `node --test` with no JSX transform, so a JSX
// component could not be imported by its unit test (see
// tests/compare-sections.test.js) — the same constraint as
// src/components/PageBanner.js and
// src/components/compatibility/SelectedProductShowcase.js.
//
// PriceComparison — the relative price section on /compare/[slug].
// It renders ONLY relative positions and bar widths: a position
// label ("Cheapest", "Middle", "Most expensive") and a bar whose
// width is proportional to price. Amounts never reach this
// component — the page feeds it the output of rankProductPrices()
// (src/lib/compare/pricing.js), which contains no price figure.
// Prices in different currencies are ranked within each currency
// only, never against each other.

const BADGE_CLASSES =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border border-line bg-surface text-ink";

/**
 * One product's row: name, position label or "Price not
 * recorded", and the proportional bar (decorative — the label
 * carries the information for screen readers).
 * @param {object} product { id, name, slug }
 * @param {import("@/lib/compare/pricing").RankedPrice} entry
 * @returns {import("react").ReactElement}
 */
function priceRow(product, entry) {
  const label = entry.hasPrice
    ? entry.positionLabel + (entry.tied ? " (tied)" : "")
    : "Price indicator: Not specified";
  return createElement(
    "div",
    {
      key: product.id,
      className: "border-b border-line py-4 last:border-b-0",
    },
    createElement(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2" },
      createElement(
        "a",
        {
          href: `/products/${product.slug}`,
          className: "font-medium text-brand hover:underline",
        },
        product.name,
      ),
      createElement(
        "span",
        {
          className: entry.hasPrice ? BADGE_CLASSES : "text-sm text-muted",
        },
        label,
      ),
    ),
    entry.barWidthPct !== null
      ? createElement(
          "div",
          {
            "aria-hidden": "true",
            className: "mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface",
          },
          createElement("div", {
            className: "h-full rounded-full bg-brand",
            style: { width: `${entry.barWidthPct}%` },
          }),
        )
      : null,
  );
}

/**
 * @param {object} props
 * @param {Array<import("@/lib/products/queries").Product>} props.products
 *   The compared products, in display order.
 * @param {import("@/lib/compare/pricing").PriceRanking|null} props.ranking
 *   The relative ranking, or null when prices could not be loaded.
 * @param {boolean} [props.loadError] True when the price fetch failed.
 * @returns {import("react").ReactElement}
 */
export default function PriceComparison({ products, ranking, loadError }) {
  const entryById = new Map(
    (ranking?.entries ?? []).map((entry) => [entry.productId, entry]),
  );
  const entryFor = (product) =>
    entryById.get(product.id) ?? {
      productId: product.id,
      hasPrice: false,
      currency: null,
      positionLabel: null,
      barWidthPct: null,
      tied: false,
    };

  let body;
  if (loadError || !ranking) {
    body = createElement(
      "p",
      { className: "mt-3 max-w-3xl text-muted" },
      "Prices could not be loaded right now. The specifications above " +
        "are unaffected.",
    );
  } else if (ranking.status === "none") {
    body = createElement(
      "p",
      { className: "mt-3 max-w-3xl text-muted" },
      "Price indicator: Not specified for every product here. No " +
        "reliable relative price indicator is recorded yet, so there " +
        "is nothing to compare on price and no indicator is invented.",
    );
  } else if (ranking.status === "single-price") {
    body = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "mt-3 max-w-3xl text-muted" },
        "Only one product in this comparison has a recorded price, so " +
          "the prices cannot be ranked against each other.",
      ),
      createElement(
        "div",
        { className: "mt-4 rounded-lg border border-line bg-white px-5" },
        products.map((product) => priceRow(product, entryFor(product))),
      ),
    );
  } else if (ranking.status === "mixed-currency") {
    const unpriced = products.filter(
      (product) => !entryFor(product).hasPrice,
    );
    body = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "mt-3 max-w-3xl text-muted" },
        "These products\u2019 prices are in different currencies, so " +
          "they cannot be ranked against each other \u2014 no exchange " +
          "rate is applied. Each currency is ranked on its own.",
      ),
      ranking.groups.map((group) =>
        createElement(
          "div",
          { key: group.currency, className: "mt-6" },
          createElement(
            "h3",
            { className: "text-base font-semibold text-ink" },
            `Prices in ${group.currency}`,
          ),
          createElement(
            "div",
            {
              className: "mt-2 rounded-lg border border-line bg-white px-5",
            },
            group.entries.map((entry) => {
              const product = products.find(
                (item) => item.id === entry.productId,
              );
              return product ? priceRow(product, entry) : null;
            }),
          ),
        ),
      ),
      unpriced.length > 0
        ? createElement(
            "div",
            { className: "mt-6" },
            createElement(
              "h3",
              { className: "text-base font-semibold text-ink" },
              "Price indicator: Not specified",
            ),
            createElement(
              "div",
              {
                className: "mt-2 rounded-lg border border-line bg-white px-5",
              },
              unpriced.map((product) => priceRow(product, entryFor(product))),
            ),
          )
        : null,
    );
  } else {
    body = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "mt-3 max-w-3xl text-muted" },
        "Price indicators are relative only, ranked from recorded " +
        "manufacturer list prices held in the background data. " +
          "Bars are proportional to price \u2014 the longest bar is the " +
          "most expensive. No exact prices are shown.",
      ),
      createElement(
        "div",
        { className: "mt-4 rounded-lg border border-line bg-white px-5" },
        products.map((product) => priceRow(product, entryFor(product))),
      ),
    );
  }

  return createElement(
    "section",
    { "aria-labelledby": "price-comparison-heading" },
    createElement("p", { className: "eyebrow" }, "Price"),
    createElement(
      "h2",
      { id: "price-comparison-heading", className: "mt-2 text-2xl font-bold" },
      "Price comparison",
    ),
    body,
  );
}
