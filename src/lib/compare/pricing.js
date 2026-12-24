/**
 * Relative price ranking for a comparison — pure functions.
 *
 * The ranking is computed server-side from manufacturer list prices
 * (price_records) and only relative positions ever reach the page:
 * a position label ("Cheapest", "Middle", "Most expensive") and a
 * bar width as a percentage. Amounts and currency values-as-money
 * never appear in the output — the JSON of a ranking contains no
 * price figure at all, which the tests assert. Bars are proportional
 * to price with the most expensive product at 100%, so the gap
 * between products is visible without revealing any price.
 *
 * Prices in different currencies are never ranked against each
 * other: no exchange rate exists in the data and none is invented.
 * Each currency is ranked on its own, with a plain note saying so.
 * A product with no usable price record is "Price not recorded" —
 * never guessed, never treated as cheapest.
 */

/**
 * @typedef {object} PriceInput
 * @property {string} productId
 * @property {number|string|null} amount Latest active manufacturer
 *   list price, or null when the product has no price record.
 *   Strings are coerced; anything that is not a finite number
 *   above zero is treated as no usable price.
 * @property {string|null} currency ISO 4217 code, or null.
 */

/**
 * @typedef {object} RankedPrice
 * @property {string} productId
 * @property {boolean} hasPrice False when no usable price record.
 * @property {string|null} currency Uppercase ISO code, or null.
 * @property {string|null} positionLabel "Cheapest", "Middle",
 *   "2nd cheapest", "2nd most expensive", "Most expensive", or
 *   "Price recorded" when a single product has a price; null when
 *   the product has no price.
 * @property {number|null} barWidthPct Bar width as a percentage of
 *   the most expensive price in the group (most expensive = 100);
 *   null when the product has no price or the prices cannot be
 *   ranked.
 * @property {boolean} tied True when another product shares the
 *   same price.
 */

/**
 * @typedef {object} PriceRanking
 * @property {"ranked"|"mixed-currency"|"single-price"|"none"} status
 *   "ranked" — two or more prices in one currency; "mixed-currency"
 *   — prices in more than one currency, ranked within each currency;
 *   "single-price" — exactly one product has a price, so nothing
 *   can be ranked; "none" — no product has a usable price.
 * @property {string|null} currency The single currency when the
 *   ranking is in one currency, otherwise null.
 * @property {RankedPrice[]} entries One per input product, in the
 *   input order.
 * @property {Array<{ currency: string, entries: RankedPrice[] }>|null}
 *   Per-currency rankings when mixed; null otherwise.
 */

/** Bar widths below this are too thin to see, so they are raised. */
const MIN_BAR_WIDTH_PCT = 3;

/**
 * Position label for a rank within a group of distinct prices.
 * @param {number} distinctIndex Index among distinct prices, cheapest first.
 * @param {number} distinctCount How many distinct prices the group has.
 * @returns {string}
 */
function positionLabelFor(distinctIndex, distinctCount) {
  if (distinctIndex === 0) return "Cheapest";
  if (distinctIndex === distinctCount - 1) return "Most expensive";
  if (distinctCount === 3) return "Middle";
  if (distinctIndex === 1) return "2nd cheapest";
  return "2nd most expensive";
}

/**
 * Rank one currency group. Amounts are compared, never exposed.
 * @param {Array<{ productId: string, amount: number, currency: string }>} priced
 * @returns {RankedPrice[]}
 */
function rankGroup(priced) {
  const distinct = [...new Set(priced.map((item) => item.amount))].sort(
    (a, b) => a - b,
  );
  const maxAmount = distinct[distinct.length - 1];
  const counts = new Map();
  for (const item of priced) {
    counts.set(item.amount, (counts.get(item.amount) ?? 0) + 1);
  }
  return priced.map((item) => ({
    productId: item.productId,
    hasPrice: true,
    currency: item.currency,
    positionLabel: positionLabelFor(
      distinct.indexOf(item.amount),
      distinct.length,
    ),
    barWidthPct: Math.max(
      MIN_BAR_WIDTH_PCT,
      Math.round((item.amount / maxAmount) * 100),
    ),
    tied: counts.get(item.amount) > 1,
  }));
}

/**
 * Rank the compared products by their recorded prices.
 * @param {PriceInput[]} prices One entry per compared product.
 * @returns {PriceRanking}
 */
export function rankProductPrices(prices) {
  const entries = (prices ?? []).map((item) => {
    const amount = Number(item?.amount);
    const currency =
      typeof item?.currency === "string" && item.currency.trim() !== ""
        ? item.currency.trim().toUpperCase()
        : null;
    const usable =
      Number.isFinite(amount) && amount > 0 && currency !== null;
    return {
      productId: item?.productId,
      amount: usable ? amount : null,
      currency: usable ? currency : null,
    };
  });

  const priced = entries.filter((item) => item.amount !== null);

  const blank = (item) => ({
    productId: item.productId,
    hasPrice: false,
    currency: null,
    positionLabel: null,
    barWidthPct: null,
    tied: false,
  });

  if (priced.length === 0) {
    return {
      status: "none",
      currency: null,
      entries: entries.map(blank),
      groups: null,
    };
  }

  if (priced.length === 1) {
    return {
      status: "single-price",
      currency: priced[0].currency,
      entries: entries.map((item) =>
        item.amount === null
          ? blank(item)
          : {
              productId: item.productId,
              hasPrice: true,
              currency: item.currency,
              positionLabel: "Price recorded",
              barWidthPct: null,
              tied: false,
            },
      ),
      groups: null,
    };
  }

  const currencies = [...new Set(priced.map((item) => item.currency))];
  if (currencies.length > 1) {
    const groups = currencies.map((currency) => {
      const group = priced.filter((item) => item.currency === currency);
      return { currency, entries: rankGroup(group) };
    });
    const rankedById = new Map(
      groups.flatMap((group) => group.entries).map((entry) => [entry.productId, entry]),
    );
    return {
      status: "mixed-currency",
      currency: null,
      entries: entries.map((item) =>
        item.amount === null ? blank(item) : rankedById.get(item.productId),
      ),
      groups,
    };
  }

  const ranked = rankGroup(priced);
  const rankedById = new Map(ranked.map((entry) => [entry.productId, entry]));
  return {
    status: "ranked",
    currency: currencies[0],
    entries: entries.map((item) =>
      item.amount === null ? blank(item) : rankedById.get(item.productId),
    ),
    groups: null,
  };
}

/** Public labels for the authorised relative price_position band. */
export const PRICE_POSITION_INDICATORS = {
  cheaper: "Lower priced than similar products",
  similar: "Similarly priced to similar products",
  more_expensive: "Higher priced than similar products",
};

/**
 * Build the one public price indicator shown in compare headers,
 * summaries and the price row. Sources, in order: the relative
 * ranking derived server-side from backend price records, and the
 * authorised relative `price_position` band. Exact amounts never
 * enter or leave this function. When neither source has reliable
 * evidence the indicator is honestly "Not specified".
 * @param {object} [input]
 * @param {string|null} [input.pricePosition] cheaper|similar|more_expensive|unavailable
 * @param {RankedPrice|null} [input.rankingEntry] rankProductPrices entry
 * @param {string|null} [input.rankingStatus]
 * @returns {{label: string, detail: string, source: string, hasIndicator: boolean, leader: boolean}}
 */
export function priceIndicatorFor({ pricePosition = null, rankingEntry = null, rankingStatus = null } = {}) {
  const band = PRICE_POSITION_INDICATORS[pricePosition] ?? null;
  const ranked = rankingEntry?.hasPrice ? rankingEntry.positionLabel : null;
  const leader = ranked === "Cheapest" || (!ranked && pricePosition === "cheaper");
  if (ranked && band) {
    return {
      label: `${band} · ${ranked}${rankingEntry.tied ? " (tied)" : ""} here`,
      detail: "Relative indicator only; no exact price is shown.",
      source: "backend-price-ranking+price-position",
      hasIndicator: true,
      leader,
    };
  }
  if (ranked) {
    return {
      label: rankingStatus === "single-price"
        ? "Price recorded · relative position not specified"
        : `${ranked}${rankingEntry.tied ? " (tied)" : ""} in this comparison`,
      detail: "Relative indicator only; no exact price is shown.",
      source: "backend-price-ranking",
      hasIndicator: rankingStatus !== "single-price",
      leader,
    };
  }
  if (band) {
    return {
      label: band,
      detail: "Relative indicator only; no exact price is shown.",
      source: "price-position",
      hasIndicator: true,
      leader,
    };
  }
  return {
    label: "Not specified",
    detail: "No reliable relative price indicator is recorded yet.",
    source: "none",
    hasIndicator: false,
    leader: false,
  };
}
