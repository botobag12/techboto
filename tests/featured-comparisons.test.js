// Tests for the featured-comparisons picker
// (src/lib/compare/featured.js): deterministic same-type pairs from
// the live catalogue, for the homepage. No usage data is involved —
// the rule is: first two products alphabetically within each type,
// one pair per type, round-robin across categories for variety.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { pickFeaturedComparisons } from "../src/lib/compare/featured.js";

/**
 * A published product fixture.
 * @param {object} [overrides]
 * @returns {object}
 */
function productFixture(overrides = {}) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    category_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    product_type_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    name: "Anker 565 USB-C Hub",
    model: "A8393",
    slug: "anker-565-usb-c-hub",
    brands: { name: "Anker", slug: "anker" },
    primary_media: null,
    ...overrides,
  };
}

test("returns no pairs for empty or invalid input", () => {
  assert.deepEqual(pickFeaturedComparisons([]), []);
  assert.deepEqual(pickFeaturedComparisons(null), []);
  assert.deepEqual(pickFeaturedComparisons(undefined), []);
  assert.deepEqual(pickFeaturedComparisons("nope"), []);
});

test("pairs only products of the same type", () => {
  const pairs = pickFeaturedComparisons([
    productFixture({
      id: "1",
      name: "Alpha Dock",
      slug: "alpha-dock",
      product_type_id: "type-a",
    }),
    productFixture({
      id: "2",
      name: "Beta Dock",
      slug: "beta-dock",
      product_type_id: "type-a",
    }),
    productFixture({
      id: "3",
      name: "Gamma Camera",
      slug: "gamma-camera",
      product_type_id: "type-b",
    }),
    productFixture({
      id: "4",
      name: "Delta Camera",
      slug: "delta-camera",
      product_type_id: "type-b",
    }),
  ]);
  assert.equal(pairs.length, 2);
  for (const pair of pairs) {
    const types = new Set(pair.products.map((p) => p.product_type_id));
    assert.equal(types.size, 1);
    assert.equal(pair.products.length, 2);
  }
});

test("skips types with fewer than two products", () => {
  const pairs = pickFeaturedComparisons([
    productFixture({ id: "1", name: "Solo Lens", slug: "solo-lens" }),
    productFixture({
      id: "2",
      name: "Alpha Dock",
      slug: "alpha-dock",
      product_type_id: "type-a",
    }),
    productFixture({
      id: "3",
      name: "Beta Dock",
      slug: "beta-dock",
      product_type_id: "type-a",
    }),
  ]);
  assert.equal(pairs.length, 1);
  assert.deepEqual(
    pairs[0].products.map((p) => p.slug),
    ["alpha-dock", "beta-dock"],
  );
});

test("takes the first two products alphabetically within a type", () => {
  const pairs = pickFeaturedComparisons([
    productFixture({ id: "1", name: "Zulu Dock", slug: "zulu-dock" }),
    productFixture({ id: "2", name: "Alpha Dock", slug: "alpha-dock" }),
    productFixture({ id: "3", name: "Mike Dock", slug: "mike-dock" }),
  ]);
  assert.equal(pairs.length, 1);
  assert.deepEqual(
    pairs[0].products.map((p) => p.name),
    ["Alpha Dock", "Mike Dock"],
  );
});

test("never repeats a product across pairs", () => {
  const pairs = pickFeaturedComparisons(
    [
      { type: "type-a", names: ["A One", "A Two", "A Three", "A Four"] },
      { type: "type-b", names: ["B One", "B Two"] },
      { type: "type-c", names: ["C One", "C Two"] },
    ].flatMap(({ type, names }) =>
      names.map((name, i) =>
        productFixture({
          id: `${type}-${i}`,
          name,
          slug: name.toLowerCase().replace(/ /g, "-"),
          product_type_id: type,
        }),
      ),
    ),
    { limit: 3 },
  );
  const slugs = pairs.flatMap((pair) => pair.products.map((p) => p.slug));
  assert.equal(new Set(slugs).size, slugs.length);
});

test("is deterministic regardless of input order", () => {
  const products = [
    productFixture({ id: "1", name: "Alpha Dock", slug: "alpha-dock" }),
    productFixture({ id: "2", name: "Beta Dock", slug: "beta-dock" }),
    productFixture({
      id: "3",
      name: "Gamma Camera",
      slug: "gamma-camera",
      product_type_id: "type-b",
      category_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    }),
    productFixture({
      id: "4",
      name: "Delta Camera",
      slug: "delta-camera",
      product_type_id: "type-b",
      category_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    }),
  ];
  const forward = pickFeaturedComparisons(products);
  const reversed = pickFeaturedComparisons([...products].reverse());
  assert.deepEqual(
    reversed.map((p) => p.href),
    forward.map((p) => p.href),
  );
});

test("spreads pairs across categories (round-robin)", () => {
  const pairs = pickFeaturedComparisons(
    [
      { category: "cat-a", type: "type-a1", names: ["A1 One", "A1 Two"] },
      { category: "cat-a", type: "type-a2", names: ["A2 One", "A2 Two"] },
      { category: "cat-b", type: "type-b1", names: ["B1 One", "B1 Two"] },
      { category: "cat-c", type: "type-c1", names: ["C1 One", "C1 Two"] },
    ].flatMap(({ category, type, names }) =>
      names.map((name, i) =>
        productFixture({
          id: `${type}-${i}`,
          name,
          slug: name.toLowerCase().replace(/ /g, "-"),
          category_id: category,
          product_type_id: type,
        }),
      ),
    ),
    { limit: 3 },
  );
  assert.equal(pairs.length, 3);
  // One pair per category in the first round — never two from cat-a.
  assert.deepEqual(
    pairs.map((p) => p.categoryId),
    ["cat-a", "cat-b", "cat-c"],
  );
});

test("respects the limit", () => {
  const pairs = pickFeaturedComparisons(
    [
      productFixture({ id: "1", name: "A One", slug: "a-one" }),
      productFixture({ id: "2", name: "A Two", slug: "a-two" }),
      productFixture({
        id: "3",
        name: "B One",
        slug: "b-one",
        product_type_id: "type-b",
      }),
      productFixture({
        id: "4",
        name: "B Two",
        slug: "b-two",
        product_type_id: "type-b",
      }),
    ],
    { limit: 1 },
  );
  assert.equal(pairs.length, 1);
});

test("builds the alphabetical compare href", () => {
  const pairs = pickFeaturedComparisons([
    productFixture({ id: "1", name: "Zulu Dock", slug: "zulu-dock" }),
    productFixture({ id: "2", name: "Alpha Dock", slug: "alpha-dock" }),
  ]);
  assert.equal(pairs[0].href, "/compare/alpha-dock+zulu-dock");
  assert.equal(pairs[0].key, "alpha-dock+zulu-dock");
});

test("skips products missing slug, name, type or category", () => {
  const pairs = pickFeaturedComparisons([
    productFixture({ id: "1", name: "Alpha Dock", slug: "alpha-dock" }),
    productFixture({ id: "2", name: "Beta Dock", slug: "beta-dock" }),
    productFixture({ id: "3", name: "", slug: "nameless-dock" }),
    productFixture({ id: "4", name: "Slugless Dock", slug: "" }),
    productFixture({
      id: "5",
      name: "Typeless Dock",
      slug: "typeless-dock",
      product_type_id: null,
    }),
    productFixture({
      id: "6",
      name: "Categoryless Dock",
      slug: "categoryless-dock",
      category_id: null,
    }),
  ]);
  assert.equal(pairs.length, 1);
  assert.deepEqual(
    pairs[0].products.map((p) => p.slug),
    ["alpha-dock", "beta-dock"],
  );
});
