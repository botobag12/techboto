import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { brandLogoImage } from "../src/lib/products/media.js";

// Brand logos on the homepage (owner report 2026-12-22): the
// homepage brand strip hardcoded an initial-letter tile over the
// raw catalogue list, so no logo ever appeared there even though
// /brands showed them. The strip now renders the three-source
// merged directory (catalogue ∪ Sanity ∪ basic) through BrandLogo,
// the merge carries the Sanity logo and enriches basic brands
// with their logo media row, and the initial tile remains the
// honest fallback when no confirmed logo exists.
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const home = read("src/app/page.js");
const service = read("src/lib/directory/service.js");
const basicCards = read("src/components/directory/BasicListingCards.js");
const images = read("src/lib/sanity/images.js");

test("homepage brand strip: merged detailed brands through BrandLogo, no hardcoded initial", () => {
  assert.match(home, /brandDirectory\.detailed\.slice\(0, ?8\)/);
  assert.match(home, /<BrandLogo brand=\{brand\} \/>/);
  assert.doesNotMatch(home, /brand\.name\.charAt\(0\)/);
});

test("merge: Sanity logo carried, basic brands enriched with logo media", () => {
  assert.match(service, /sanityLogo:\s*\n?\s*existing\?\.sanityLogo \?\?/);
  assert.match(service, /sanityBrandLogo\(profile,/);
  assert.match(service, /logo_media: b\.logo_media \?\? rowBySlug\.get\(b\.slug\)\?\.logo_media \?\? null/);
});

test("basic cards: real logo when merged in, initial tile otherwise", () => {
  assert.match(basicCards, /brandLogoImage\(listing\)/);
  assert.match(basicCards, /listing\.name\.charAt\(0\)\.toUpperCase\(\)/);
});

test("sanity logo gate: confirmed commercial use, never AI-generated", () => {
  assert.match(images, /export function sanityBrandLogo/);
  assert.match(images, /provenance\?\.commercialUseAllowed !== true\) return null/);
  assert.match(images, /provenance\?\.isAiGenerated === true\) return null/);
});

test("brandLogoImage: Supabase logo wins, gated Sanity logo is the fallback", () => {
  const sanityLogo = { src: "https://cdn.sanity.io/logo.png", alt: "Aqara logo", isIllustrative: false };
  assert.equal(brandLogoImage({ name: "Aqara", sanityLogo }).src, sanityLogo.src);
  assert.equal(
    brandLogoImage({ name: "Aqara", sanityLogo: { ...sanityLogo, isIllustrative: true } }),
    null,
  );
  assert.equal(brandLogoImage({ name: "Aqara" }), null);
  assert.equal(brandLogoImage(null), null);
});
