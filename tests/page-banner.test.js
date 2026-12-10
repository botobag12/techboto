// Unit tests for the slim page banner (src/components/PageBanner.js).
//
// The component is written with React.createElement (no JSX) so it
// can be imported by the plain `node --test` runner, which has no
// JSX transform — no existing unit test imports a JSX component.
// Rendering is checked with renderToStaticMarkup.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import PageBanner from "../src/components/PageBanner.js";

test("PageBanner: renders the title as h1, the image src and an empty alt", () => {
  const html = renderToStaticMarkup(
    PageBanner({
      title: "Categories",
      subtitle: "Five categories of technology.",
      image: "/images/banners/categories.webp",
      imageWidth: 2352,
      imageHeight: 1008,
    }),
  );
  assert.match(html, /<h1[^>]*>Categories<\/h1>/);
  assert.ok(html.includes('src="/images/banners/categories.webp"'));
  assert.ok(html.includes('alt=""'));
  assert.ok(html.includes("Five categories of technology."));
  assert.ok(html.includes('width="2352"'));
  assert.ok(html.includes('height="1008"'));
});

test("PageBanner: without a subtitle, renders no paragraph", () => {
  const html = renderToStaticMarkup(
    PageBanner({
      title: "Compare products",
      image: "/images/banners/compare.webp",
    }),
  );
  assert.match(html, /<h1[^>]*>Compare products<\/h1>/);
  assert.equal(html.includes("<p"), false);
  // Default intrinsic dimensions (2352x1008) apply when not passed.
  assert.ok(html.includes('width="2352"'));
  assert.ok(html.includes('height="1008"'));
});

test("PageBanner: exactly one h1 and the decorative image is aria-hidden", () => {
  const html = renderToStaticMarkup(
    PageBanner({
      title: "Guides",
      subtitle: "Learn before you buy.",
      image: "/images/banners/guides.webp",
      imageWidth: 2352,
      imageHeight: 1008,
    }),
  );
  assert.equal((html.match(/<h1/g) || []).length, 1);
  assert.ok(html.includes('aria-hidden="true"'));
});
