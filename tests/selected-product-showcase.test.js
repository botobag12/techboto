// Unit tests for the selected-product showcase
// (src/components/compatibility/SelectedProductShowcase.js).
//
// The component is written with React.createElement (no JSX) so it
// can be imported by the plain `node --test` runner, which has no
// JSX transform — no existing unit test imports a JSX component.
// Rendering is checked with renderToStaticMarkup. The spec table
// inside the showcase mirrors SpecTable.js in structure and
// classes (grouped by area, collapsible, "Not specified" for a
// missing value); SpecTable itself is JSX and cannot be imported
// here, so the mirror is tested through this component.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SelectedProductShowcase from "../src/components/compatibility/SelectedProductShowcase.js";

/**
 * A picked product fixture with a photo.
 * @param {object} [overrides]
 * @returns {object}
 */
function productFixture(overrides = {}) {
  return {
    name: "Canon EOS R6 Mark II",
    model: "R6 II",
    image: {
      src: "/images/products/canon-eos-r6-mark-ii.webp",
      alt: "Canon EOS R6 Mark II product photo",
    },
    ...overrides,
  };
}

/**
 * Specification definitions across two areas.
 * @returns {Array<object>}
 */
function definitionsFixture() {
  return [
    {
      key: "sensor_resolution",
      label: "Sensor resolution",
      area: "Imaging",
      unit: "MP",
    },
    { key: "iso_range", label: "ISO range", area: "Imaging", unit: null },
    {
      key: "battery_life",
      label: "Battery life",
      area: "Power",
      unit: "shots",
    },
  ];
}

test("Showcase: renders the full-width photo with correct src and alt", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "ready",
      definitions: definitionsFixture(),
      values: {
        sensor_resolution: "24.2",
        iso_range: "100–102400",
        battery_life: "580",
      },
    }),
  );
  assert.ok(
    html.includes('src="/images/products/canon-eos-r6-mark-ii.webp"'),
  );
  assert.ok(html.includes('alt="Canon EOS R6 Mark II product photo"'));
  // Big and full-width: the 16:9 hero treatment, not a thumbnail.
  assert.ok(html.includes("aspect-[16/9]"));
  assert.ok(html.includes("w-full object-cover"));
  assert.ok(html.includes("Canon EOS R6 Mark II"));
});

test("Showcase: renders spec rows grouped by area with Not specified for a missing value", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "ready",
      definitions: definitionsFixture(),
      values: {
        sensor_resolution: "24.2",
        iso_range: null,
        battery_life: "580",
      },
    }),
  );
  // Areas, in definition order.
  assert.ok(html.includes(">Imaging<"));
  assert.ok(html.includes(">Power<"));
  assert.ok(html.indexOf("Imaging") < html.indexOf("Power"));
  // Labels carry their units, values render, a missing value is
  // honest — never guessed.
  assert.ok(html.includes("Sensor resolution (MP)"));
  assert.ok(html.includes("24.2"));
  assert.ok(html.includes("Battery life (shots)"));
  assert.ok(html.includes("580"));
  assert.ok(html.includes("Not specified"));
  // Per-area specified counts, as on the compare page.
  assert.ok(html.includes("1 of 2 specified"));
  assert.ok(html.includes("1 of 1 specified"));
  // Collapse all / Show all controls exist when areas > 1.
  assert.ok(html.includes("Collapse all"));
  assert.ok(html.includes("Show all"));
});

test("Showcase: shows the neutral placeholder when the product has no image", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture({ image: null }),
      specsStatus: "ready",
      definitions: definitionsFixture(),
      values: { sensor_resolution: "24.2" },
    }),
  );
  assert.ok(html.includes("Product image not yet available"));
  assert.equal(html.includes("<img"), false);
});

test("Showcase: shows the honest error copy when specs fail to load", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "error",
      definitions: [],
      values: {},
    }),
  );
  assert.ok(html.includes("Specifications unavailable right now"));
  // The photo still shows — only the specs failed.
  assert.ok(
    html.includes('src="/images/products/canon-eos-r6-mark-ii.webp"'),
  );
});

test("Showcase: shows a loading line while specs are loading", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "loading",
      definitions: [],
      values: {},
    }),
  );
  assert.ok(html.includes("Loading specifications…"));
  assert.equal(html.includes("Specifications unavailable right now"), false);
});

test("Showcase: says plainly when the product type has no spec definitions", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "ready",
      definitions: [],
      values: {},
    }),
  );
  assert.ok(
    html.includes(
      "No specification definitions exist for this product type yet.",
    ),
  );
});

test("Showcase: exactly one h2 — the product name", () => {
  const html = renderToStaticMarkup(
    createElement(SelectedProductShowcase, {
      product: productFixture(),
      specsStatus: "ready",
      definitions: definitionsFixture(),
      values: { sensor_resolution: "24.2" },
    }),
  );
  assert.equal((html.match(/<h2/g) || []).length, 1);
  assert.match(html, /<h2[^>]*>Canon EOS R6 Mark II/);
});
