// Tests for the publish gate (src/lib/admin/publish-gate.js).
//
// The gate is a pure function over already-loaded rows, so every leg
// is tested here without a database. The publish action enforces the
// same function before any write (tests/admin-products.test.js
// covers the action refusing when the gate fails).
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  checkPublishGate,
  PUBLISH_GATE_FAILURES,
} from "../src/lib/admin/publish-gate.js";

const verifiedProduct = { verification_status: "verified", primary_media_id: null };
const licensedMedia = { id: "media-1", commercial_use_allowed: true };

test("a verified product with a source and no primary image may publish", () => {
  const result = checkPublishGate({
    product: verifiedProduct,
    sourceCount: 1,
    primaryMedia: null,
  });
  assert.equal(result.allowed, true);
  assert.deepEqual(result.failures, []);
});

test("a verified product with a licensed primary image may publish", () => {
  const result = checkPublishGate({
    product: verifiedProduct,
    sourceCount: 2,
    primaryMedia: licensedMedia,
  });
  assert.equal(result.allowed, true);
});

test("an unverified product is refused", () => {
  for (const status of ["unverified", "pending", "disputed"]) {
    const result = checkPublishGate({
      product: { verification_status: status, primary_media_id: null },
      sourceCount: 3,
      primaryMedia: null,
    });
    assert.equal(result.allowed, false);
    assert.ok(result.failures.includes(PUBLISH_GATE_FAILURES.NOT_VERIFIED));
  }
});

test("a product with no sources is refused", () => {
  const result = checkPublishGate({
    product: verifiedProduct,
    sourceCount: 0,
    primaryMedia: null,
  });
  assert.equal(result.allowed, false);
  assert.ok(result.failures.includes(PUBLISH_GATE_FAILURES.NO_SOURCES));
});

test("an unlicensed primary image is refused", () => {
  for (const commercialUse of [false, null]) {
    const result = checkPublishGate({
      product: verifiedProduct,
      sourceCount: 1,
      primaryMedia: { id: "media-1", commercial_use_allowed: commercialUse },
    });
    assert.equal(result.allowed, false);
    assert.ok(
      result.failures.includes(PUBLISH_GATE_FAILURES.IMAGE_NOT_LICENSED),
    );
  }
});

test("an explicit override with a reason allows an unlicensed image", () => {
  const result = checkPublishGate({
    product: verifiedProduct,
    sourceCount: 1,
    primaryMedia: { id: "media-1", commercial_use_allowed: false },
    licenceOverride: true,
    licenceOverrideReason: "Manufacturer press-kit terms allow editorial use.",
  });
  assert.equal(result.allowed, true);
});

test("an override without a reason is refused", () => {
  for (const reason of ["", "   "]) {
    const result = checkPublishGate({
      product: verifiedProduct,
      sourceCount: 1,
      primaryMedia: { id: "media-1", commercial_use_allowed: false },
      licenceOverride: true,
      licenceOverrideReason: reason,
    });
    assert.equal(result.allowed, false);
    assert.ok(
      result.failures.includes(PUBLISH_GATE_FAILURES.OVERRIDE_WITHOUT_REASON),
    );
  }
});

test("an AI-generated primary image is refused, override cannot bypass", () => {
  const ai = { ...licensedMedia, is_ai_generated: true };
  assert.equal(
    checkPublishGate({ product: verifiedProduct, sourceCount: 1, primaryMedia: ai }).allowed,
    false,
  );
  const overridden = checkPublishGate({
    product: verifiedProduct, sourceCount: 1, primaryMedia: ai,
    licenceOverride: true, licenceOverrideReason: "Press-kit terms allow it.",
  });
  assert.ok(overridden.failures.includes(PUBLISH_GATE_FAILURES.AI_PRIMARY_IMAGE));
});

test("required attribution without text is refused", () => {
  const result = checkPublishGate({
    product: verifiedProduct, sourceCount: 1,
    primaryMedia: { ...licensedMedia, attribution_required: true, attribution_text: "  " },
  });
  assert.equal(result.allowed, false);
  assert.ok(result.failures.includes(PUBLISH_GATE_FAILURES.ATTRIBUTION_TEXT_MISSING));
  const ok = checkPublishGate({
    product: verifiedProduct, sourceCount: 1,
    primaryMedia: { ...licensedMedia, attribution_required: true, attribution_text: "Photo: Maker" },
  });
  assert.equal(ok.allowed, true);
});

test("all failing legs are reported together", () => {
  const result = checkPublishGate({
    product: { verification_status: "pending", primary_media_id: "media-1" },
    sourceCount: 0,
    primaryMedia: { id: "media-1", commercial_use_allowed: null },
  });
  assert.equal(result.allowed, false);
  assert.equal(result.failures.length, 3);
});
