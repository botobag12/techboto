import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildProductProfileSummariesQuery } from "../src/lib/directory/sanity-queries.js";
import { productCardLine } from "../src/lib/products/card-line.js";
import { productImageObjectPosition } from "../src/lib/products/media.js";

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
  for (const path of ["src/components/directory/ListingBrowser.js", "src/app/brands/[slug]/page.js"]) {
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
    "src/app/categories/[slug]/page.js",
  ]) {
    assert.match(read(path), /profile=\{profileBySlug\.get\(product\.slug\)/, path);
  }
  // Search renders merged listing rows, which carry the Sanity
  // profile on the row itself.
  assert.match(read("src/app/search/page.js"), /profile=\{row\.profile\}/);
});

test("card is image-dominant: name plus one line, no paragraph text", () => {
  const { query } = buildProductProfileSummariesQuery({});
  assert.match(query, /seoTitle/);
  assert.match(query, /verdict \{ headline \}/);

  const card = read("src/components/products/ProductCard.js");
  assert.match(card, /aspect-square w-full object-cover/);
  assert.match(card, /truncate text-sm text-muted/);
  assert.doesNotMatch(card, /line-clamp-2 text-sm/);
  assert.doesNotMatch(card, /ImageProvenance/);
  assert.doesNotMatch(card, /Verified<\/Badge>/);

  const basic = read("src/components/directory/BasicListingCards.js");
  assert.doesNotMatch(basic, /line-clamp-3/);
  assert.match(basic, /truncate text-sm text-muted/);
});

test("product images are full-bleed cover: no letterbox bars anywhere", () => {
  // Owner screenshot 2026-12-22: transparent packshots filled the
  // frame on light blue while wide lifestyle photos sat letterboxed
  // between blue bars. Every product frame is now object-cover
  // edge to edge (ecommerce pattern); the light-blue field only
  // shows through a transparent packshot, and no surface may go
  // back to contain/multiply letterboxing.
  // One shared token; muted placeholder text on #D6E8FA is 4.79:1.
  assert.match(read("tailwind.config.mjs"), /productImage: "#D6E8FA"/);
  assert.match(read("src/app/globals.css"), /--product-image: #d6e8fa/);

  // Listing cards (products, brands, homepage, search, categories,
  // related products all render ProductCard), both detail pages,
  // the compare header and every ProductThumb (compare tray/index/
  // sticky bar/table headers, compatibility picker) fill the frame
  // with object-cover over the light-blue field.
  for (const path of [
    "src/components/products/ProductCard.js",
    "src/components/products/ProductThumb.js",
    "src/components/directory/SanityProductProfilePage.js",
    "src/app/products/[slug]/page.js",
    "src/app/compare/[slug]/page.js",
  ]) {
    const source = read(path);
    assert.match(source, /bg-productImage/, path);
    assert.match(source, /object-cover/, path);
    assert.doesNotMatch(source, /object-contain/, path);
    assert.doesNotMatch(source, /mix-blend-multiply/, path);
  }

  // Basic-listing placeholder tiles use the same field.
  assert.match(read("src/components/directory/BasicListingCards.js"), /bg-productImage/);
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

test("cover crop is focal-safe: recorded hotspot anchors, else centre", () => {
  assert.equal(productImageObjectPosition({ focalPoint: { x: 0.67, y: 0.4 } }), "67% 40%");
  assert.equal(productImageObjectPosition({ hotspot: { x: 0.2, y: 0.8 } }), "20% 80%");
  assert.equal(productImageObjectPosition({}), "50% 50%");
  assert.equal(productImageObjectPosition(null), "50% 50%");
  assert.equal(productImageObjectPosition({ focalPoint: { x: 2, y: 0.5 } }), "50% 50%");

  const withHotspot = sanityProfileCardImage(
    {
      featuredImage: {
        asset: { _ref: "image-abc123-1600x900-jpg" },
        hotspot: { x: 0.67, y: 0.45 },
      },
      featuredImageProvenance: { sourceName: "Yale" },
    },
    "Yale Linus Smart Lock L2",
  );
  assert.deepEqual(withHotspot.focalPoint, { x: 0.67, y: 0.45 });
});
