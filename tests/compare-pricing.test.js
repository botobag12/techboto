// Tests for the relative price ranking (src/lib/compare/pricing.js).
// Pure functions — no database — so they run with node --test.
//
// The ranking is computed server-side from manufacturer list prices
// and only relative positions ever reach the page. These tests assert
// both the ranking and the no-leak property: the stringified ranking
// must contain no price figure at all.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { rankProductPrices } from "../src/lib/compare/pricing.js";

const prices = (overrides) => ({
  productId: "p-a",
  amount: 100,
  currency: "USD",
  ...overrides,
});

test("rankProductPrices ranks three products cheapest, middle, most expensive with proportional bars", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 300 }),
    prices({ productId: "p-b", amount: 100 }),
    prices({ productId: "p-c", amount: 200 }),
  ]);
  assert.equal(ranking.status, "ranked");
  assert.equal(ranking.currency, "USD");
  assert.deepEqual(
    ranking.entries.map((entry) => entry.positionLabel),
    ["Most expensive", "Cheapest", "Middle"],
  );
  // Bars are proportional to price, most expensive = 100.
  assert.deepEqual(
    ranking.entries.map((entry) => entry.barWidthPct),
    [100, 33, 67],
  );
  assert.deepEqual(
    ranking.entries.map((entry) => entry.hasPrice),
    [true, true, true],
  );
});

test("rankProductPrices ranks two products and four products", () => {
  const two = rankProductPrices([
    prices({ productId: "p-a", amount: 50 }),
    prices({ productId: "p-b", amount: 150 }),
  ]);
  assert.deepEqual(
    two.entries.map((entry) => entry.positionLabel),
    ["Cheapest", "Most expensive"],
  );

  const four = rankProductPrices([
    prices({ productId: "p-a", amount: 400 }),
    prices({ productId: "p-b", amount: 100 }),
    prices({ productId: "p-c", amount: 300 }),
    prices({ productId: "p-d", amount: 200 }),
  ]);
  assert.deepEqual(
    four.entries.map((entry) => entry.positionLabel),
    ["Most expensive", "Cheapest", "2nd most expensive", "2nd cheapest"],
  );
  assert.deepEqual(
    four.entries.map((entry) => entry.barWidthPct),
    [100, 25, 75, 50],
  );
});

test("rankProductPrices shares the position on a tie and marks it tied", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 100 }),
    prices({ productId: "p-b", amount: 100 }),
    prices({ productId: "p-c", amount: 300 }),
  ]);
  assert.deepEqual(
    ranking.entries.map((entry) => entry.positionLabel),
    ["Cheapest", "Cheapest", "Most expensive"],
  );
  assert.deepEqual(
    ranking.entries.map((entry) => entry.tied),
    [true, true, false],
  );
  assert.deepEqual(
    ranking.entries.map((entry) => entry.barWidthPct),
    [33, 33, 100],
  );
});

test("rankProductPrices shows Price not recorded and never treats a missing price as cheapest", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 200 }),
    prices({ productId: "p-b", amount: null, currency: null }),
    prices({ productId: "p-c", amount: 100 }),
  ]);
  assert.equal(ranking.status, "ranked");
  const missing = ranking.entries[1];
  assert.equal(missing.hasPrice, false);
  assert.equal(missing.positionLabel, null);
  assert.equal(missing.barWidthPct, null);
  assert.equal(ranking.entries[2].positionLabel, "Cheapest");
});

test("rankProductPrices treats zero, negative and non-numeric amounts as no usable price", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 0 }),
    prices({ productId: "p-b", amount: -50 }),
    prices({ productId: "p-c", amount: "not a price" }),
    prices({ productId: "p-d", amount: Number.NaN }),
  ]);
  assert.equal(ranking.status, "none");
  assert.ok(ranking.entries.every((entry) => entry.hasPrice === false));
});

test("rankProductPrices never ranks across currencies", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 100, currency: "USD" }),
    prices({ productId: "p-b", amount: 50, currency: "GBP" }),
    prices({ productId: "p-c", amount: 200, currency: "USD" }),
  ]);
  assert.equal(ranking.status, "mixed-currency");
  assert.equal(ranking.currency, null);
  // Each currency is ranked on its own: the £50 product is the
  // cheapest in GBP even though 50 < 100 numerically.
  const byId = new Map(ranking.entries.map((entry) => [entry.productId, entry]));
  assert.equal(byId.get("p-a").positionLabel, "Cheapest");
  assert.equal(byId.get("p-b").positionLabel, "Cheapest");
  assert.equal(byId.get("p-c").positionLabel, "Most expensive");
  assert.equal(ranking.groups.length, 2);
  assert.deepEqual(
    ranking.groups.map((group) => group.currency).sort(),
    ["GBP", "USD"],
  );
});

test("rankProductPrices reports a single price without ranking it", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 150 }),
    prices({ productId: "p-b", amount: null, currency: null }),
  ]);
  assert.equal(ranking.status, "single-price");
  assert.equal(ranking.entries[0].positionLabel, "Price recorded");
  assert.equal(ranking.entries[0].barWidthPct, null);
  assert.equal(ranking.entries[1].hasPrice, false);
});

test("rankProductPrices reports none when no product has a usable price", () => {
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: null, currency: null }),
    prices({ productId: "p-b", amount: null, currency: null }),
  ]);
  assert.equal(ranking.status, "none");
  assert.ok(ranking.entries.every((entry) => entry.positionLabel === null));
});

test("rankProductPrices output contains no price figure", () => {
  // Distinctive amounts: if any of them leaked into the ranking
  // output, the stringified form would contain them.
  const ranking = rankProductPrices([
    prices({ productId: "p-a", amount: 2499.99 }),
    prices({ productId: "p-b", amount: 999.5 }),
    prices({ productId: "p-c", amount: 1750.25 }),
  ]);
  const serialised = JSON.stringify(ranking);
  assert.equal(serialised.includes("2499"), false);
  assert.equal(serialised.includes("999.5"), false);
  assert.equal(serialised.includes("1750"), false);
  // Only relative information survives: labels and bar widths.
  assert.ok(serialised.includes("Most expensive"));
  assert.ok(serialised.includes("Cheapest"));
});
