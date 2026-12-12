// Tests for stripTitleSuffix (src/lib/site.js).
//
// Sanity seoTitles often already end with "| TechBoto"; the root
// layout template ("%s | TechBoto") adds it again, rendering
// "… | TechBoto | TechBoto". The helper strips a stored suffix so
// every title ends with exactly one.

import test from "node:test";
import assert from "node:assert/strict";
import { stripTitleSuffix } from "../src/lib/site.js";

test("strips pipe suffix", () => {
  assert.equal(
    stripTitleSuffix("What Is Aperture? | TechBoto"),
    "What Is Aperture?"
  );
});

test("strips dash variants and extra spacing", () => {
  assert.equal(stripTitleSuffix("Guide — TechBoto"), "Guide");
  assert.equal(stripTitleSuffix("Guide  -  TechBoto "), "Guide");
});

test("leaves plain titles untouched", () => {
  assert.equal(stripTitleSuffix("What Is Aperture?"), "What Is Aperture?");
  assert.equal(
    stripTitleSuffix("TechBoto — Find the Right Technology"),
    "TechBoto — Find the Right Technology"
  );
});
