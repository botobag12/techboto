/**
 * Transparent comparison scoring (Phase 5).
 *
 * The score is deliberately simple and its basis is shown on the
 * page: every specification with a single leader gives that product
 * points — 1 point, or 2 when the specification is a key spec
 * (is_key_spec). Specifications with no leader (tied, missing
 * values, no direction, or all values equal) give nobody points.
 * Nothing is hidden: the breakdown lists every counted
 * specification, its weight, and who led it, and the methodology
 * page is linked from the comparison page. There is no 0–100 fit
 * score here — that belongs to the compatibility engine (Phase 6).
 * Pure functions, unit-tested in tests/compare.test.js.
 */

/** Points for leading one specification. */
export const SPEC_POINT = 1;
/** Points for leading one key specification. */
export const KEY_SPEC_POINT = 2;

/**
 * @typedef {object} ScoreBreakdownRow
 * @property {string} key Specification key.
 * @property {string} label Specification label.
 * @property {number} weight Points the leader earned.
 * @property {string[]} leaderProductIds The sole leader, or empty
 *   when the spec gave nobody points.
 * @property {import("./engine").ComparedSpec["status"]} status
 */

/**
 * @typedef {object} ComparisonScore
 * @property {{[productId: string]: number}} wins Specifications led
 *   (sole leader), per product.
 * @property {{[productId: string]: number}} points Weighted points,
 *   per product (key specs count double).
 * @property {number} maxPoints Total weighted points available.
 * @property {number} countedSpecs Specifications with a sole leader.
 * @property {number} comparableSpecs Specifications with a value
 *   for every product (the rest are "Not specified" for somebody).
 * @property {ScoreBreakdownRow[]} breakdown One row per comparable
 *   specification, in definition order.
 * @property {string[]} leaders Product ids with the most points
 *   (all of them, when tied).
 * @property {string} summary Plain-language verdict for the page.
 */

/**
 * @typedef {object} ComparisonWinner
 * @property {string[]} winnerIds The sole winner, or every tied
 *   product, or empty when no area has a single leader.
 * @property {{[productId: string]: number}} areaWins Sole
 *   area-leader wins per product (areas led outright).
 * @property {{[productId: string]: string[]}} areasLed Area names
 *   led outright, per product.
 * @property {number} areasWithLeader Areas with a single leader.
 * @property {number} totalAreas All areas in the comparison.
 */

/**
 * The final recommendation: the product that leads the most areas
 * outright. Only areas with a single leader count — a tied area
 * counts for nobody, and an area with no leader counts for nobody.
 * This is deliberately not the weighted spec-points score above:
 * the recommendation is about breadth (most areas won), stated in
 * plain terms on the page, and price never decides it.
 * @param {import("./engine").ComparisonResult} comparison
 * @returns {ComparisonWinner}
 */
export function selectComparisonWinner(comparison) {
  const areaWins = {};
  const areasLed = {};
  for (const product of comparison.products ?? []) {
    areaWins[product.id] = 0;
    areasLed[product.id] = [];
  }
  let areasWithLeader = 0;
  for (const area of comparison.areas ?? []) {
    if (
      Array.isArray(area.leaderProductIds) &&
      area.leaderProductIds.length === 1
    ) {
      areasWithLeader += 1;
      const leaderId = area.leaderProductIds[0];
      areaWins[leaderId] = (areaWins[leaderId] ?? 0) + 1;
      areasLed[leaderId] = areasLed[leaderId] ?? [];
      areasLed[leaderId].push(area.area);
    }
  }
  const maxWins = Math.max(0, ...Object.values(areaWins));
  const winnerIds =
    maxWins > 0
      ? Object.entries(areaWins)
          .filter(([, count]) => count === maxWins)
          .map(([productId]) => productId)
      : [];
  return {
    winnerIds,
    areaWins,
    areasLed,
    areasWithLeader,
    totalAreas: comparison.areas?.length ?? 0,
  };
}

/**
 * Score one comparison result from the engine.
 * @param {import("./engine").ComparisonResult} comparison
 * @returns {ComparisonScore}
 */
export function scoreComparison(comparison) {
  const wins = {};
  const points = {};
  for (const product of comparison.products) {
    wins[product.id] = 0;
    points[product.id] = 0;
  }

  const breakdown = [];
  let maxPoints = 0;
  let countedSpecs = 0;
  let comparableSpecs = 0;

  for (const row of comparison.rows) {
    if (row.status === "missing" || row.status === "not-compared") {
      continue;
    }
    comparableSpecs += 1;
    const weight = row.definition.is_key_spec ? KEY_SPEC_POINT : SPEC_POINT;
    if (row.leaderProductIds.length === 1) {
      const leaderId = row.leaderProductIds[0];
      wins[leaderId] += 1;
      points[leaderId] += weight;
      maxPoints += weight;
      countedSpecs += 1;
    }
    breakdown.push({
      key: row.definition.key,
      label: row.definition.label,
      weight,
      leaderProductIds: row.leaderProductIds,
      status: row.status,
    });
  }

  const topPoints = Math.max(...Object.values(points));
  const leaders = Object.entries(points)
    .filter(([, value]) => value === topPoints && value > 0)
    .map(([productId]) => productId);

  const nameOf = (productId) => {
    const product = comparison.products.find((item) => item.id === productId);
    return product ? product.name : "Unknown product";
  };

  let summary;
  if (countedSpecs === 0) {
    summary =
      "No product leads: the specifications that differ have no clear " +
      "direction, or the values are missing. Read the full table below " +
      "to judge for yourself.";
  } else if (leaders.length === 1) {
    const leaderName = nameOf(leaders[0]);
    summary =
      `${leaderName} leads in ${wins[leaders[0]]} of ${countedSpecs} ` +
      `comparable specifications with a clear leader ` +
      `(${points[leaders[0]]} of ${maxPoints} weighted points; key ` +
      `specifications count double). The rest are tied, equal, or missing data.`;
  } else {
    const names = leaders.map(nameOf).join(" and ");
    summary =
      `${names} are tied on ${topPoints} weighted points each ` +
      `(${countedSpecs} specifications with a clear leader; key ` +
      `specifications count double). The biggest differences below show ` +
      `where they actually part ways.`;
  }

  return {
    wins,
    points,
    maxPoints,
    countedSpecs,
    comparableSpecs,
    breakdown,
    leaders,
    summary,
  };
}
