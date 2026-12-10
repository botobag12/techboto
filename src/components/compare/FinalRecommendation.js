import { createElement } from "react";

// Written with React.createElement (no JSX) on purpose: the test
// runner is plain `node --test` with no JSX transform, so a JSX
// component could not be imported by its unit test (see
// tests/compare-sections.test.js) — the same constraint as
// src/components/PageBanner.js and
// src/components/compare/PriceComparison.js.
//
// FinalRecommendation — the winner of a comparison, on
// /compare/[slug], after the price comparison. The winner is the
// product that leads the most areas outright (see
// selectComparisonWinner in src/lib/compare/scoring.js); a tie is
// declared honestly and no winner is invented. The basis is stated
// in plain terms: which areas the winner leads and its price
// position. Price never decides the winner. The recommendation
// reflects only the specifications compared on this page — the page
// knows nothing about the reader, so it never says "best for you".

const NUMBER_WORDS = { 2: "two", 3: "three", 4: "four" };

const PRICE_PHRASES = {
  Cheapest: "the cheapest",
  "Most expensive": "the most expensive",
  Middle: "the middle-priced one",
  "2nd cheapest": "the second cheapest",
  "2nd most expensive": "the second most expensive",
};

/**
 * "Imaging", "Imaging and Power", "Imaging, Power and Build".
 * @param {string[]} names
 * @returns {string}
 */
function formatList(names) {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The price fragment of the winner sentence, or null when no price
 * position can be stated (prices unloaded, or no price recorded
 * anywhere). Never an exact price — only the relative position.
 * @param {object} product
 * @param {import("@/lib/compare/pricing").PriceRanking|null} ranking
 * @param {Array<import("@/lib/products/queries").Product>} products
 * @returns {string|null}
 */
function priceFragment(product, ranking, products) {
  if (!ranking || ranking.status === "none") return null;
  const entry = (ranking.entries ?? []).find(
    (item) => item.productId === product.id,
  );
  if (!entry || !entry.hasPrice) return "its price is not recorded";
  if (ranking.status === "single-price") {
    return "it is the only product here with a recorded price";
  }
  const phrase = PRICE_PHRASES[entry.positionLabel] ?? "similarly priced";
  const tiedNames = entry.tied
    ? products
        .filter(
          (item) =>
            item.id !== product.id &&
            (ranking.entries ?? []).some(
              (other) =>
                other.productId === item.id &&
                other.hasPrice &&
                other.positionLabel === entry.positionLabel &&
                other.currency === entry.currency,
            ),
        )
        .map((item) => item.name)
    : [];
  const tiedSuffix =
    tiedNames.length > 0 ? ` (tied with ${formatList(tiedNames)})` : "";
  if (ranking.status === "mixed-currency") {
    return (
      `it is ${phrase} of the products priced in ${entry.currency}` +
      tiedSuffix
    );
  }
  return (
    `it is ${phrase} of the ${NUMBER_WORDS[products.length] ?? products.length}` +
    tiedSuffix
  );
}

/**
 * @param {object} props
 * @param {Array<import("@/lib/products/queries").Product>} props.products
 *   The compared products, in display order.
 * @param {import("@/lib/compare/scoring").ComparisonWinner} props.winner
 *   The winner selection from selectComparisonWinner().
 * @param {import("@/lib/compare/pricing").PriceRanking|null} props.ranking
 *   The relative price ranking, or null when prices could not be loaded.
 * @returns {import("react").ReactElement}
 */
export default function FinalRecommendation({ products, winner, ranking }) {
  const nameOf = (productId) => {
    const product = products.find((item) => item.id === productId);
    return product ? product.name : "Unknown product";
  };
  const productById = (productId) =>
    products.find((item) => item.id === productId);

  const priceNote =
    !ranking || ranking.status === "none"
      ? createElement(
          "p",
          { className: "mt-3 text-sm text-muted" },
          ranking
            ? "No price is recorded for any of these products."
            : "Prices could not be loaded, so no price position is shown.",
        )
      : null;

  let verdict;
  if (winner.winnerIds.length === 1) {
    const winnerId = winner.winnerIds[0];
    const winnerProduct = productById(winnerId);
    const wins = winner.areaWins[winnerId] ?? 0;
    const areas = winner.areasLed[winnerId] ?? [];
    const fragment = winnerProduct
      ? priceFragment(winnerProduct, ranking, products)
      : null;
    const leadSentence =
      `It leads ${wins} of the ${winner.totalAreas} ` +
      `area${winner.totalAreas === 1 ? "" : "s"} outright` +
      (areas.length > 0 ? ` (${formatList(areas)})` : "") +
      (fragment ? ` \u2014 and ${fragment}.` : ".");
    verdict = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "text-lg font-semibold text-ink" },
        winnerProduct
          ? createElement(
              "a",
              {
                href: `/products/${winnerProduct.slug}`,
                className: "text-brand hover:underline",
              },
              winnerProduct.name,
            )
          : nameOf(winnerId),
        " comes out ahead.",
      ),
      createElement("p", { className: "mt-2 text-muted" }, leadSentence),
      createElement(
        "p",
        { className: "mt-2 text-sm text-muted" },
        "Price does not decide the winner \u2014 the recommendation is " +
          "decided by area wins only; the price position is shown for context.",
      ),
    );
  } else if (winner.winnerIds.length > 1) {
    const wins = winner.areaWins[winner.winnerIds[0]] ?? 0;
    verdict = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "text-lg font-semibold text-ink" },
        "No single winner \u2014 ",
        `${formatList(winner.winnerIds.map(nameOf))} tie.`,
      ),
      createElement(
        "p",
        { className: "mt-2 text-muted" },
        `Each leads ${wins} of the ${winner.totalAreas} ` +
          `area${winner.totalAreas === 1 ? "" : "s"} outright.`,
      ),
      createElement(
        "ul",
        { className: "mt-2 list-disc space-y-1 pl-5 text-muted" },
        winner.winnerIds.map((productId) => {
          const product = productById(productId);
          const areas = winner.areasLed[productId] ?? [];
          const fragment = product
            ? priceFragment(product, ranking, products)
            : null;
          return createElement(
            "li",
            { key: productId },
            product
              ? createElement(
                  "a",
                  {
                    href: `/products/${product.slug}`,
                    className: "font-medium text-brand hover:underline",
                  },
                  product.name,
                )
              : nameOf(productId),
            areas.length > 0 ? ` leads ${formatList(areas)}` : "",
            fragment ? `; ${fragment}.` : ".",
          );
        }),
      ),
      createElement(
        "p",
        { className: "mt-2 text-sm text-muted" },
        "Price does not decide the winner \u2014 the recommendation is " +
          "decided by area wins only; the price position is shown for context.",
      ),
    );
  } else {
    verdict = createElement(
      "div",
      null,
      createElement(
        "p",
        { className: "text-lg font-semibold text-ink" },
        "No clear winner.",
      ),
      createElement(
        "p",
        { className: "mt-2 text-muted" },
        "No product leads any area outright. The specifications are too " +
          "close, or the differences have no clear direction. The " +
          "biggest differences above show where they actually part ways.",
      ),
    );
  }

  return createElement(
    "section",
    { "aria-labelledby": "final-recommendation-heading" },
    createElement("p", { className: "eyebrow" }, "Final recommendation"),
    createElement(
      "h2",
      {
        id: "final-recommendation-heading",
        className: "mt-2 text-2xl font-bold",
      },
      "Final recommendation",
    ),
    createElement(
      "div",
      { className: "mt-4 rounded-lg border border-line bg-white p-5 shadow-sm" },
      verdict,
      priceNote,
      createElement(
        "p",
        { className: "mt-3 text-sm text-muted" },
        "This is based only on the specifications compared on this " +
          "page. It does not know what you need, so it is not a " +
          "recommendation for you personally \u2014 read the full table " +
          "before buying.",
      ),
    ),
  );
}
