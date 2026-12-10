import test from "node:test";
import assert from "node:assert/strict";
import {
  blockPlainText,
  groupPortableTextBlocks,
  isExternalUrl,
  portableTextToParagraphs,
} from "../src/lib/sanity/portableText.js";
import { sanityImageUrl } from "../src/lib/sanity/images.js";

const span = (text, marks = []) => ({ _type: "span", text, marks });
const block = (children, extra = {}) => ({
  _type: "block",
  style: "normal",
  children,
  ...extra,
});

test("blockPlainText: joins spans, ignores marks", () => {
  assert.equal(
    blockPlainText(block([span("Hello "), span("world", ["strong"])])),
    "Hello world",
  );
  assert.equal(blockPlainText(null), "");
  assert.equal(blockPlainText({ _type: "block" }), "");
});

test("portableTextToParagraphs: only non-empty text blocks", () => {
  assert.deepEqual(
    portableTextToParagraphs([
      block([span("First")]),
      { _type: "image", asset: { _ref: "image-abc" } },
      block([span("   ")]),
      block([span("Second")]),
    ]),
    ["First", "Second"],
  );
  assert.deepEqual(portableTextToParagraphs(null), []);
});

test("isExternalUrl: site-relative links are internal, schemes are external", () => {
  assert.equal(isExternalUrl("/guides/choosing-a-camera"), false);
  assert.equal(isExternalUrl("/products/anker-565"), false);
  assert.equal(isExternalUrl("https://example.com/page"), true);
  assert.equal(isExternalUrl("http://example.com"), true);
  assert.equal(isExternalUrl("mailto:hello@example.com"), true);
  assert.equal(isExternalUrl(""), false);
  assert.equal(isExternalUrl(null), false);
});

test("groupPortableTextBlocks: consecutive bullets group into one list", () => {
  const grouped = groupPortableTextBlocks([
    block([span("Intro")]),
    block([span("One")], { listItem: "bullet" }),
    block([span("Two")], { listItem: "bullet" }),
    block([span("Middle")]),
    block([span("Three")], { listItem: "bullet" }),
  ]);
  assert.equal(grouped.length, 4);
  assert.equal(grouped[0]._type, "block");
  assert.equal(grouped[1]._type, "list");
  assert.equal(grouped[1].items.length, 2);
  assert.equal(grouped[2]._type, "block");
  assert.equal(grouped[3]._type, "list");
  assert.equal(grouped[3].items.length, 1);
});

test("groupPortableTextBlocks: non-bullet items and bad input pass through", () => {
  assert.deepEqual(groupPortableTextBlocks(null), []);
  assert.deepEqual(groupPortableTextBlocks(undefined), []);
  // A numbered list item is not a bullet — it passes through
  // unchanged (numbered lists are not supported by the renderer).
  const grouped = groupPortableTextBlocks([
    block([span("One")], { listItem: "number" }),
  ]);
  assert.equal(grouped.length, 1);
  assert.equal(grouped[0]._type, "block");
});

test("sanityImageUrl: null when Sanity is unconfigured or source has no asset", () => {
  delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  assert.equal(sanityImageUrl({ asset: { _ref: "image-abc-100x100-jpg" } }), null);
  assert.equal(sanityImageUrl(null), null);
  assert.equal(sanityImageUrl({}), null);
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "testproject";
  assert.equal(sanityImageUrl(null), null);
  assert.equal(sanityImageUrl({}), null);
  delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
});

test("sanityImageUrl: builds a CDN URL from an asset reference", () => {
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "testproject";
  process.env.NEXT_PUBLIC_SANITY_DATASET = "production";
  const url = sanityImageUrl(
    { asset: { _ref: "image-abc123-1200x800-jpg" } },
    { width: 800 },
  );
  assert.ok(url.startsWith("https://cdn.sanity.io/images/testproject/production/"));
  assert.ok(url.includes("abc123-1200x800.jpg"));
  assert.ok(url.includes("w=800"));
  delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  delete process.env.NEXT_PUBLIC_SANITY_DATASET;
});
