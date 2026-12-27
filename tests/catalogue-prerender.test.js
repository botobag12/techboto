import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("product/brand static params union Supabase and Sanity detailed profiles", () => {
  const product = read("src/app/products/[slug]/page.js");
  assert.match(product, /listSanityProductProfiles/);
  assert.match(product, /getPublishedProductSlugs/);
  const brand = read("src/app/brands/[slug]/page.js");
  assert.match(brand, /listSanityBrandProfiles/);
  assert.match(brand, /getBrands\(\)/);
});

test("static generation captures complete bare HTML from local server, gates blog", () => {
  const script = read("scripts/generate-static-assets.mjs");
  assert.match(script, /--from-server/);
  assert.match(script, /sitemap\.xml/);
  assert.match(script, /counts\.blog === 0/);
  assert.match(script, /NEXT_PUBLIC_SANITY_PROJECT_ID/);
  // Functional query variants must keep falling through static-first.
  const staticFirst = read("src/lib/cloudflare/static-first.js");
  assert.match(staticFirst, /functional/i);
});
