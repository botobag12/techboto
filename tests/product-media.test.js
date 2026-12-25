// Tests for the product image path: fetchPrimaryMedia /
// getPrimaryMedia (src/lib/products/media.js and the wrapper in
// src/lib/products/queries.js) and the pure image helpers
// (src/lib/products/media.js) that the product detail page and
// ProductCard render from.
//
// The query implementation lives in media.js with the client passed
// in (the admin-lib pattern), so it runs against the in-memory fake
// client (tests/fake-supabase.js). The queries.js wrapper only adds
// the public client and cannot be imported under node:test (it uses
// the `@/` alias), like every other function in that file. The
// helpers are pure functions over the media row, so they are tested
// without a database.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  fetchPrimaryMedia,
  productImageSrc,
  productImageAlt,
  productCardImage,
  brandLogoImage,
  mediaProvenanceText,
  ILLUSTRATIVE_IMAGE_LABEL,
} from "../src/lib/products/media.js";
import { FakeSupabase } from "./fake-supabase.js";

const PRODUCT_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PRODUCT_ID = "22222222-2222-4222-8222-222222222222";
const MEDIA_ID = "33333333-3333-4333-8333-333333333333";
const SECONDARY_ID = "44444444-4444-4334-8344-444444444444";

/**
 * A product_media fixture row (a licensed primary image).
 * @param {object} [overrides]
 * @returns {object}
 */
function mediaRow(overrides = {}) {
  return {
    id: MEDIA_ID,
    product_id: PRODUCT_ID,
    media_type: "product_photo",
    storage_path: "products/canon-eos-r6-mark-ii/canon-eos-r6-mark-ii.jpg",
    original_url: "https://example.canon.com/images/r6ii.jpg",
    alt_text: "Canon EOS R6 Mark II mirrorless camera",
    caption: null,
    source_name: "Canon media resources",
    licence: "Manufacturer media use",
    attribution_required: false,
    attribution_text: null,
    licence_verified_at: "2026-12-10T00:00:00Z",
    is_ai_generated: false,
    sort_order: 0,
    is_primary: true,
    licence_evidence_url: "https://www.canon.com/terms",
    permission_reference: null,
    commercial_use_allowed: true,
    ...overrides,
  };
}

test("productImageSrc maps a storage path to the local image URL", () => {
  assert.equal(
    productImageSrc(mediaRow()),
    "/images/products/canon-eos-r6-mark-ii.jpg",
  );
  assert.equal(
    productImageSrc(
      mediaRow({ storage_path: "products/some-product/main.webp" }),
    ),
    "/images/products/main.webp",
  );
});

test("productImageSrc returns null without a media row or path", () => {
  assert.equal(productImageSrc(null), null);
  assert.equal(productImageSrc(undefined), null);
  assert.equal(productImageSrc(mediaRow({ storage_path: null })), null);
  assert.equal(productImageSrc(mediaRow({ storage_path: "" })), null);
});

test("productImageAlt prefers the media alt text, falls back to the product name", () => {
  assert.equal(
    productImageAlt(mediaRow(), "EOS R6 Mark II"),
    "Canon EOS R6 Mark II mirrorless camera",
  );
  assert.equal(
    productImageAlt(mediaRow({ alt_text: "" }), "EOS R6 Mark II"),
    "EOS R6 Mark II product photo",
  );
  assert.equal(
    productImageAlt(null, "EOS R6 Mark II"),
    "EOS R6 Mark II product photo",
  );
});

test("productCardImage returns src/alt for an embedded primary image", () => {
  const product = {
    name: "EOS R6 Mark II",
    primary_media: mediaRow(),
  };
  assert.deepEqual(productCardImage(product), {
    src: "/images/products/canon-eos-r6-mark-ii.jpg",
    alt: "Canon EOS R6 Mark II mirrorless camera",
    isIllustrative: false,
    illustrativeLabel: null,
    caption: null,
    attributionText: null,
    provenanceText: "Image: Canon media resources · Manufacturer media use",
  });
});

test("productCardImage exposes attribution text only when required", () => {
  const product = {
    name: "EOS R6 Mark II",
    primary_media: mediaRow({
      attribution_required: true,
      attribution_text: "Photo: Canon",
    }),
  };
  assert.equal(productCardImage(product).attributionText, "Photo: Canon");

  const unrequired = {
    name: "EOS R6 Mark II",
    primary_media: mediaRow({
      attribution_required: false,
      attribution_text: "Photo: Canon",
    }),
  };
  assert.equal(productCardImage(unrequired).attributionText, null);
});

test("productCardImage returns null without a primary image", () => {
  assert.equal(productCardImage({ name: "EOS R6 Mark II" }), null);
  assert.equal(
    productCardImage({ name: "EOS R6 Mark II", primary_media: null }),
    null,
  );
  assert.equal(
    productCardImage({
      name: "EOS R6 Mark II",
      primary_media: mediaRow({ storage_path: null }),
    }),
    null,
  );
});

test("fetchPrimaryMedia returns the product's primary image row", async () => {
  const fake = new FakeSupabase({
    product_media: [
      mediaRow(),
      mediaRow({ id: SECONDARY_ID, is_primary: false, sort_order: 1 }),
      mediaRow({ id: "55555555-5555-4555-8555-555555555555", product_id: OTHER_PRODUCT_ID }),
    ],
  });
  const found = await fetchPrimaryMedia(fake, PRODUCT_ID);
  assert.equal(found.id, MEDIA_ID);
  assert.equal(found.is_primary, true);
});

test("fetchPrimaryMedia returns null when the product has no primary image", async () => {
  const fake = new FakeSupabase({
    product_media: [
      mediaRow({ id: SECONDARY_ID, is_primary: false }),
    ],
  });
  assert.equal(await fetchPrimaryMedia(fake, PRODUCT_ID), null);

  const empty = new FakeSupabase({ product_media: [] });
  assert.equal(await fetchPrimaryMedia(fake, PRODUCT_ID), null);
  assert.equal(await fetchPrimaryMedia(empty, PRODUCT_ID), null);
});

test("an AI primary image is labelled illustrative, never a product photo", () => {
  const image = productCardImage({
    name: "Hub M3",
    primary_media: mediaRow({ is_ai_generated: true, alt_text: "" }),
  });
  assert.equal(image.isIllustrative, true);
  assert.equal(image.illustrativeLabel, ILLUSTRATIVE_IMAGE_LABEL);
  assert.equal(image.alt, "Hub M3 illustrative image");
});

test("provenance prefers required attribution, else source and licence", () => {
  assert.equal(
    mediaProvenanceText(mediaRow({ attribution_required: true, attribution_text: "Photo: Canon" })),
    "Photo: Canon",
  );
  assert.equal(mediaProvenanceText(mediaRow({ source_name: null, licence: null })), null);
  assert.equal(mediaProvenanceText(null), null);
});

test("brandLogoImage shows only a confirmed, non-AI logo", () => {
  const logo = mediaRow({
    media_type: "logo",
    storage_path: "brands/aqara/logo.svg",
    alt_text: "",
    source_name: "Aqara brand assets",
  });
  const shown = brandLogoImage({ name: "Aqara", logo_media: logo });
  assert.equal(shown.src, "/images/brands/logo.svg");
  assert.equal(shown.alt, "Aqara logo");
  assert.equal(shown.provenanceText, "Image: Aqara brand assets · Manufacturer media use");
  // Unknown/false licence, AI logo, wrong type, or no logo: initial tile.
  for (const bad of [
    { ...logo, commercial_use_allowed: null },
    { ...logo, commercial_use_allowed: false },
    { ...logo, is_ai_generated: true },
    { ...logo, media_type: "product_photo" },
    null,
  ]) {
    assert.equal(brandLogoImage({ name: "Aqara", logo_media: bad }), null);
  }
  assert.equal(brandLogoImage({ name: "Aqara" }), null);
  assert.equal(brandLogoImage(null), null);
});

test("brandLogoImage shows an official editorial/nominative logo without claiming a licence", () => {
  const logo = mediaRow({
    media_type: "logo",
    storage_path: "brands/nas-batch1-a/qnap-logo.svg",
    commercial_use_allowed: false,
    permission_reference: "Editorial/nominative brand identification only",
    licence: "No express commercial licence; editorial/nominative use",
  });
  const shown = brandLogoImage({ name: "QNAP", logo_media: logo });
  assert.equal(shown.src, "/images/brands/nas-batch1-a/qnap-logo.svg");
  assert.equal(brandLogoImage({ name: "QNAP", logo_media: { ...logo, permission_reference: null } }), null);
});
