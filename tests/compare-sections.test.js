// Rendering tests for the compare page's two new sections
// (src/components/compare/PriceComparison.js and
// src/components/compare/FinalRecommendation.js).
//
// Both components are written with React.createElement (no JSX) so
// they can be imported by the plain `node --test` runner, which has
// no JSX transform. Rendering is checked with renderToStaticMarkup.
// The key property under test, alongside the copy, is the no-leak
// rule: exact prices are never rendered — amounts used in the
// fixtures must not appear anywhere in the HTML.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PriceComparison from "../src/components/compare/PriceComparison.js";
import FinalRecommendation from "../src/components/compare/FinalRecommendation.js";
import { rankProductPrices } from "../src/lib/compare/pricing.js";
import { selectComparisonWinner } from "../src/lib/compare/scoring.js";

const product = (overrides) => ({
  id: "p-a",
  category_id: "cat-photo",
  product_type_id: "type-cam",
  brand_id: "b-a",
  name: "Camera A",
  model: "A1",
  slug: "camera-a",
  status: "published",
  verification_status: "verified",
  price_position: "cheaper",
  brands: { name: "Brand A", slug: "brand-a" },
  primary_media: null,
  ...overrides,
});

const camA = product({});
const camB = product({
  id: "p-b",
  name: "Camera B",
  model: "B2",
  slug: "camera-b",
  price_position: "more_expensive",
  brands: { name: "Brand B", slug: "brand-b" },
});
const camC = product({
  id: "p-c",
  name: "Camera C",
  model: "C3",
  slug: "camera-c",
  brands: { name: "Brand C", slug: "brand-c" },
});

const rankingFor = (prices) => rankProductPrices(prices);

const winnerFor = (areas, products) =>
  selectComparisonWinner({ products, areas });

// --- Price comparison --------------------------------------------------------

test("PriceComparison ranks products with labels and bars, and leaks no exact price", () => {
  // Distinctive amounts: any leak would put these figures in the HTML.
  const ranking = rankingFor([
    { productId: "p-a", amount: 2499.99, currency: "USD" },
    { productId: "p-b", amount: 999.5, currency: "USD" },
    { productId: "p-c", amount: 1750.25, currency: "USD" },
  ]);
  const html = renderToStaticMarkup(
    createElement(PriceComparison, {
      products: [camA, camB, camC],
      ranking,
      loadError: false,
    }),
  );
  assert.ok(html.includes("Price comparison"));
  assert.ok(html.includes("Most expensive"));
  assert.ok(html.includes("Cheapest"));
  assert.ok(html.includes("Middle"));
  assert.ok(html.includes("Camera A"));
  // Bars are present as proportional widths, with no numbers on them.
  assert.ok(html.includes('width:100%'));
  assert.ok(html.includes('width:40%'));
  // No exact price anywhere: not in text, not in attributes.
  assert.equal(html.includes("2499"), false);
  assert.equal(html.includes("999.5"), false);
  assert.equal(html.includes("1750"), false);
  assert.equal(html.includes("$"), false);
  assert.equal(html.includes("USD 2"), false);
});

test("PriceComparison shows Price indicator: Not specified and never treats it as cheapest", () => {
  const ranking = rankingFor([
    { productId: "p-a", amount: 200, currency: "USD" },
    { productId: "p-b", amount: null, currency: null },
    { productId: "p-c", amount: 100, currency: "USD" },
  ]);
  const html = renderToStaticMarkup(
    createElement(PriceComparison, {
      products: [camA, camB, camC],
      ranking,
      loadError: false,
    }),
  );
  assert.ok(html.includes("Price indicator: Not specified"));
  assert.ok(html.includes("Cheapest"));
  // The unpriced product has no bar.
  assert.equal((html.match(/width:/g) || []).length, 2);
});

test("PriceComparison refuses to rank across currencies", () => {
  const ranking = rankingFor([
    { productId: "p-a", amount: 100, currency: "USD" },
    { productId: "p-b", amount: 50, currency: "GBP" },
    { productId: "p-c", amount: 200, currency: "USD" },
  ]);
  const html = renderToStaticMarkup(
    createElement(PriceComparison, {
      products: [camA, camB, camC],
      ranking,
      loadError: false,
    }),
  );
  assert.ok(html.includes("different currencies"));
  assert.ok(html.includes("no exchange rate"));
  assert.ok(html.includes("Prices in USD"));
  assert.ok(html.includes("Prices in GBP"));
  // No currency symbol or amount appears — the ranking is relative
  // only. (Bar widths like width:100% are percentages, not prices.)
  assert.equal(html.includes("$"), false);
  assert.equal(html.includes("£"), false);
});

test("PriceComparison is honest when no prices exist or prices fail to load", () => {
  const none = renderToStaticMarkup(
    createElement(PriceComparison, {
      products: [camA, camB],
      ranking: rankingFor([
        { productId: "p-a", amount: null, currency: null },
        { productId: "p-b", amount: null, currency: null },
      ]),
      loadError: false,
    }),
  );
  assert.ok(none.includes("Price indicator: Not specified for every product here"));

  const failed = renderToStaticMarkup(
    createElement(PriceComparison, {
      products: [camA, camB],
      ranking: null,
      loadError: true,
    }),
  );
  assert.ok(failed.includes("Prices could not be loaded right now"));
});

// --- Final recommendation ----------------------------------------------------

test("FinalRecommendation names the winner, its areas and its price position", () => {
  const winner = winnerFor(
    [
      { area: "Imaging", leaderProductIds: ["p-a"] },
      { area: "Design", leaderProductIds: ["p-a"] },
      { area: "Power", leaderProductIds: ["p-b"] },
      { area: "Build", leaderProductIds: null },
    ],
    [camA, camB],
  );
  const ranking = rankingFor([
    { productId: "p-a", amount: 100, currency: "USD" },
    { productId: "p-b", amount: 300, currency: "USD" },
  ]);
  const html = renderToStaticMarkup(
    createElement(FinalRecommendation, {
      products: [camA, camB],
      winner,
      ranking,
    }),
  );
  assert.ok(html.includes("Final recommendation"));
  assert.ok(html.includes("Camera A"));
  assert.ok(html.includes("comes out ahead"));
  assert.ok(html.includes("leads 2 of the 4 areas outright"));
  assert.ok(html.includes("Imaging and Design"));
  assert.ok(html.includes("the cheapest of the two"));
  // The basis is stated, and it is never "best for you".
  assert.ok(html.includes("based only on the specifications compared"));
  assert.ok(html.includes("not a recommendation for you personally"));
  assert.equal(html.toLowerCase().includes("best for you"), false);
  // Price never decides the winner.
  assert.ok(html.includes("Price does not decide the winner"));
});

test("FinalRecommendation declares a tie honestly", () => {
  const winner = winnerFor(
    [
      { area: "Imaging", leaderProductIds: ["p-a"] },
      { area: "Design", leaderProductIds: ["p-b"] },
    ],
    [camA, camB],
  );
  const html = renderToStaticMarkup(
    createElement(FinalRecommendation, {
      products: [camA, camB],
      winner,
      ranking: rankingFor([
        { productId: "p-a", amount: 100, currency: "USD" },
        { productId: "p-b", amount: 100, currency: "USD" },
      ]),
    }),
  );
  assert.ok(html.includes("No single winner"));
  assert.ok(html.includes("Camera A and Camera B tie"));
  assert.ok(html.includes("Each leads 1 of the 2 areas outright"));
  // Both tied products are listed with their areas.
  assert.ok(html.includes("leads Imaging"));
  assert.ok(html.includes("leads Design"));
});

test("FinalRecommendation says so when there is no clear winner", () => {
  const winner = winnerFor(
    [
      { area: "Imaging", leaderProductIds: null },
      { area: "Design", leaderProductIds: null },
    ],
    [camA, camB],
  );
  const html = renderToStaticMarkup(
    createElement(FinalRecommendation, {
      products: [camA, camB],
      winner,
      ranking: rankingFor([
        { productId: "p-a", amount: null, currency: null },
        { productId: "p-b", amount: null, currency: null },
      ]),
    }),
  );
  assert.ok(html.includes("No clear winner"));
  assert.ok(html.includes("No product leads any area outright"));
  assert.ok(html.includes("No price is recorded for any of these products"));
});

test("FinalRecommendation states the winner's price position is not recorded when it has none", () => {
  const winner = winnerFor(
    [{ area: "Imaging", leaderProductIds: ["p-a"] }],
    [camA, camB],
  );
  const html = renderToStaticMarkup(
    createElement(FinalRecommendation, {
      products: [camA, camB],
      winner,
      ranking: rankingFor([
        { productId: "p-a", amount: null, currency: null },
        { productId: "p-b", amount: 300, currency: "USD" },
      ]),
    }),
  );
  assert.ok(html.includes("Camera A"));
  assert.ok(html.includes("its price is not recorded"));
});
