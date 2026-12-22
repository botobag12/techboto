import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildProductProfileSummariesQuery } from "../src/lib/directory/sanity-queries.js";
import { productCardLine } from "../src/lib/products/card-line.js";

process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "testproj";
const { sanityProfileCardImage } = await import("../src/lib/sanity/images.js");

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("listing summaries project the featured image + provenance", () => {
  const { query } = buildProductProfileSummariesQuery({});
  assert.match(query, /featuredImage/);
  assert.match(query, /featuredImageProvenance/);
});

test("sanity profile card image: src/alt/provenance, illustrative labelled", () => {
  const image = sanityProfileCardImage(
    {
      featuredImage: {
        asset: { _ref: "image-abc123-800x600-jpg" },
        alt: "Aqara Hub M3 front view",
      },
      featuredImageProvenance: { sourceName: "Aqara", isAiGenerated: false },
    },
    "Aqara Hub M3",
  );
  assert.match(image.src, /cdn\.sanity\.io/);
  assert.equal(image.alt, "Aqara Hub M3 front view");
  assert.equal(image.isIllustrative, false);
  assert.match(image.provenanceText, /Aqara/);

  const illustrative = sanityProfileCardImage(
    {
      featuredImage: { asset: { _ref: "image-def456-800x600-jpg" } },
      featuredImageProvenance: { isAiGenerated: true },
    },
    "Example",
  );
  assert.equal(illustrative.isIllustrative, true);
  assert.match(illustrative.alt, /illustrative/);
  assert.equal(sanityProfileCardImage({ featuredImage: null }, "X"), null);
});

test("no text-only detailed-profile cards in product listings", () => {
  for (const path of ["src/app/products/page.js", "src/app/brands/[slug]/page.js"]) {
    const source = read(path);
    assert.doesNotMatch(source, /eyebrow">Detailed profile</, path);
    assert.match(source, /profile=\{/, path);
  }
  const card = read("src/components/products/ProductCard.js");
  assert.match(card, /sanityProfileCardImage\(profile, product\.name\) \?\? productCardImage\(product\)/);
});

test("homepage, search and category cards pass the Sanity profile", () => {
  for (const path of [
    "src/app/page.js",
    "src/app/search/page.js",
    "src/app/categories/[slug]/page.js",
  ]) {
    assert.match(read(path), /profile=\{profileBySlug\.get\(product\.slug\)/, path);
  }
});

test("card is image-dominant: name plus one line, no paragraph text", () => {
  const { query } = buildProductProfileSummariesQuery({});
  assert.match(query, /seoTitle/);
  assert.match(query, /verdict \{ headline \}/);

  const card = read("src/components/products/ProductCard.js");
  assert.match(card, /aspect-square w-full object-contain/);
  assert.match(card, /truncate text-sm text-muted/);
  assert.doesNotMatch(card, /line-clamp-2 text-sm/);
  assert.doesNotMatch(card, /ImageProvenance/);
  assert.doesNotMatch(card, /Verified<\/Badge>/);

  const basic = read("src/components/directory/BasicListingCards.js");
  assert.doesNotMatch(basic, /line-clamp-3/);
  assert.match(basic, /truncate text-sm text-muted/);
});

test("productCardLine prefers verdict headline, then SEO title, then tagline", () => {
  assert.equal(
    productCardLine(
      { verdict: { headline: "We recommend the Abode Mini Door/Window Sensor" }, seoTitle: "X | TechBoto" },
      { tagline: "A paragraph. More text." },
    ),
    "We recommend the Abode Mini Door/Window Sensor",
  );
  assert.equal(
    productCardLine({ seoTitle: "Abode Mini Door/Window Sensor review | TechBoto" }, null),
    "Abode Mini Door/Window Sensor review",
  );
  assert.equal(
    productCardLine(null, { tagline: "First sentence here. Second sentence follows." }),
    "First sentence here.",
  );
  assert.equal(productCardLine(null, null), null);
});
