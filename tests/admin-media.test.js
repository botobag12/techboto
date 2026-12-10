// Tests for the admin media library
// (src/lib/admin/media.js) and its Zod schemas
// (src/lib/admin/validation.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are the licence
// evidence rule, the review-queue surfacing, the primary-image
// transitions, and the signed-upload path building. The storage
// bucket does not exist yet, so the upload URL is tested with a
// stub storage client — a bucket-missing error must surface as
// the clear message that points at the draft SQL, never as a
// generic failure.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { adminMediaCreateSchema } from "../src/lib/admin/validation.js";
import {
  licenceStatus,
  reviewReasons,
  listAdminMedia,
  getMediaReviewQueue,
  createAdminMedia,
  updateAdminMedia,
  setPrimaryAdminMedia,
  clearPrimaryAdminMedia,
  deleteAdminMedia,
  createMediaUploadUrl,
  MEDIA_BUCKET,
} from "../src/lib/admin/media.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const PRODUCT_ID = "22222222-2222-4222-8222-222222222222";
const MEDIA_LICENSED = "33333333-3333-4333-8333-333333333333";
const MEDIA_UNKNOWN_DUE = "44444444-4444-4334-8344-444444444444";
const MEDIA_EXPIRED = "55555555-5555-4555-8555-555555555555";
const MEDIA_PRIMARY = "66666666-6666-4666-8666-666666666666";
const MEDIA_SECOND = "77777777-7777-4777-8777-777777777777";

/**
 * A product_media row with test defaults, overridden per test.
 * @param {object} [overrides]
 * @returns {object} The media row.
 */
function baseMedia(overrides = {}) {
  return {
    product_id: PRODUCT_ID,
    brand_id: null,
    category_id: null,
    media_type: "product_photo",
    storage_path: null,
    original_url: "https://example.test/canon/r6-ii.jpg",
    alt_text: "EOS R6 Mark II",
    caption: null,
    source_name: "Canon media resources",
    creator: null,
    licence: "Manufacturer media use",
    attribution_required: false,
    attribution_text: null,
    licence_verified_at: null,
    is_ai_generated: false,
    sort_order: 0,
    is_primary: false,
    licence_evidence_url: null,
    permission_reference: null,
    commercial_use_allowed: null,
    licence_expires_at: null,
    review_due_at: null,
    reviewed_by: null,
    created_by: ADMIN_ID,
    ...overrides,
  };
}

/**
 * A seeded fake client: one licensed row (not due), one unknown
 * row with a review due, one expired licence, and two rows for
 * one product — one of them primary.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    products: [
      {
        id: PRODUCT_ID, name: "EOS R6 Mark II", slug: "canon-eos-r6-mark-ii",
        primary_media_id: MEDIA_PRIMARY,
      },
    ],
    product_media: [
      baseMedia({
        id: MEDIA_LICENSED, commercial_use_allowed: true,
        licence_evidence_url: "https://example.test/canon/press-terms",
        licence_verified_at: "2026-12-01", review_due_at: "2999-01-01",
      }),
      baseMedia({
        id: MEDIA_UNKNOWN_DUE, commercial_use_allowed: null,
        review_due_at: "2020-01-01",
      }),
      baseMedia({
        id: MEDIA_EXPIRED, commercial_use_allowed: true,
        licence_evidence_url: "https://example.test/canon/press-terms",
        licence_expires_at: "2020-01-01",
      }),
      baseMedia({
        id: MEDIA_PRIMARY, commercial_use_allowed: true,
        licence_evidence_url: "https://example.test/canon/press-terms",
        is_primary: true, alt_text: "EOS R6 Mark II front",
      }),
      baseMedia({
        id: MEDIA_SECOND, commercial_use_allowed: true,
        licence_evidence_url: "https://example.test/canon/press-terms",
        alt_text: "EOS R6 Mark II back",
      }),
    ],
    admin_audit_log: [],
  });
}

test("licenceStatus: tri-state — true / false / null", () => {
  assert.equal(licenceStatus({ commercial_use_allowed: true }), "licensed");
  assert.equal(licenceStatus({ commercial_use_allowed: false }), "unlicensed");
  assert.equal(licenceStatus({ commercial_use_allowed: null }), "unknown");
  assert.equal(licenceStatus({}), "unknown");
});

test("reviewReasons: due, expired and unconfirmed are all named", () => {
  const now = new Date("2026-12-10T00:00:00.000Z");
  assert.deepEqual(
    reviewReasons(
      { commercial_use_allowed: null, review_due_at: "2020-01-01" },
      now,
    ),
    ["Commercial use is unknown", "Licence review is due"],
  );
  assert.deepEqual(
    reviewReasons(
      {
        commercial_use_allowed: true,
        licence_expires_at: "2020-01-01",
        review_due_at: "2999-01-01",
      },
      now,
    ),
    ["Licence has expired"],
  );
  assert.deepEqual(
    reviewReasons(
      {
        commercial_use_allowed: true,
        licence_expires_at: "2999-01-01",
        review_due_at: "2999-01-01",
      },
      now,
    ),
    [],
  );
});

test("create schema: commercial use without evidence is refused", () => {
  const parsed = adminMediaCreateSchema.safeParse({
    media_type: "product_photo",
    alt_text: "EOS R6 Mark II",
    source_name: "Canon media resources",
    licence: "Manufacturer media use",
    commercial_use_allowed: "true",
  });
  assert.equal(parsed.success, false);
});

test("create schema: commercial use with a permission reference is allowed", () => {
  const parsed = adminMediaCreateSchema.safeParse({
    media_type: "product_photo",
    alt_text: "EOS R6 Mark II",
    source_name: "Canon media resources",
    licence: "Manufacturer media use",
    commercial_use_allowed: "true",
    permission_reference: "Canon press-kit permission, ref CPK-4417",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.commercial_use_allowed, true);
});

test("create: commercial use without evidence is refused before any write", async () => {
  const fake = seed();
  const result = await createAdminMedia(fake, ADMIN_ID, {
    ...baseMedia({ id: undefined }),
    commercial_use_allowed: true,
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /licence evidence/);
  assert.equal(fake.tables.product_media.length, 5);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("create: unknown commercial use is stored as null, never assumed yes", async () => {
  const fake = seed();
  const input = adminMediaCreateSchema.parse({
    media_type: "product_photo",
    alt_text: "EOS R6 Mark II side",
    source_name: "Canon media resources",
    licence: "Manufacturer media use",
    original_url: "https://example.test/canon/r6-ii-side.jpg",
  });
  const result = await createAdminMedia(fake, ADMIN_ID, {
    ...input,
    product_id: PRODUCT_ID,
  });
  assert.equal(result.ok, true);
  assert.equal(result.media.commercial_use_allowed, null);
  assert.equal(result.media.is_primary, false);
  assert.equal(fake.tables.admin_audit_log.length, 1);
});

test("update: clearing evidence while commercial use is confirmed is refused", async () => {
  const fake = seed();
  const result = await updateAdminMedia(fake, ADMIN_ID, MEDIA_LICENSED, {
    licence_evidence_url: null,
    permission_reference: null,
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /licence evidence/);
});

test("update: saving records who last verified the licence", async () => {
  const fake = seed();
  const result = await updateAdminMedia(fake, ADMIN_ID, MEDIA_UNKNOWN_DUE, {
    licence_verified_at: "2026-12-10",
  });
  assert.equal(result.ok, true);
  assert.equal(result.media.reviewed_by, ADMIN_ID);
});

test("review queue: due, expired and unconfirmed rows surface; licensed rows do not", async () => {
  const fake = seed();
  const { rows, reasons } = await getMediaReviewQueue(fake, { limit: 20 });
  const ids = rows.map((row) => row.id);
  assert.ok(ids.includes(MEDIA_UNKNOWN_DUE));
  assert.ok(ids.includes(MEDIA_EXPIRED));
  assert.ok(!ids.includes(MEDIA_LICENSED));
  assert.ok(reasons.get(MEDIA_UNKNOWN_DUE).length > 0);
  assert.ok(reasons.get(MEDIA_EXPIRED).includes("Licence has expired"));
});

test("list: the needs-review filter uses the same queue rule", async () => {
  const fake = seed();
  const result = await listAdminMedia(fake, { needsReview: true, perPage: 12 });
  const ids = result.media.map((row) => row.id);
  assert.ok(ids.includes(MEDIA_UNKNOWN_DUE));
  assert.ok(ids.includes(MEDIA_EXPIRED));
  assert.ok(!ids.includes(MEDIA_LICENSED));
  assert.equal(result.products.get(PRODUCT_ID).name, "EOS R6 Mark II");
});

test("set primary: clears the sibling and points the product at the new image", async () => {
  const fake = seed();
  const result = await setPrimaryAdminMedia(
    fake,
    ADMIN_ID,
    PRODUCT_ID,
    MEDIA_SECOND,
  );
  assert.equal(result.ok, true);
  const rows = fake.tables.product_media;
  assert.equal(
    rows.find((row) => row.id === MEDIA_SECOND).is_primary,
    true,
  );
  assert.equal(
    rows.find((row) => row.id === MEDIA_PRIMARY).is_primary,
    false,
  );
  assert.equal(
    fake.tables.products[0].primary_media_id,
    MEDIA_SECOND,
  );
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].table_name, "products");
  assert.equal(audit[0].new_values.primary_media_id, MEDIA_SECOND);
});

test("set primary: an image from another product is refused", async () => {
  const fake = seed();
  const result = await setPrimaryAdminMedia(
    fake,
    ADMIN_ID,
    "99999999-9999-4999-8999-999999999999",
    MEDIA_SECOND,
  );
  assert.equal(result.ok, false);
  assert.match(result.error, /does not belong to the product/);
});

test("clear primary: clears the flag and the product pointer", async () => {
  const fake = seed();
  const result = await clearPrimaryAdminMedia(fake, ADMIN_ID, PRODUCT_ID);
  assert.equal(result.ok, true);
  assert.equal(fake.tables.products[0].primary_media_id, null);
  assert.equal(
    fake.tables.product_media.find((row) => row.id === MEDIA_PRIMARY)
      .is_primary,
    false,
  );
});

test("delete: the primary image is refused", async () => {
  const fake = seed();
  const result = await deleteAdminMedia(fake, ADMIN_ID, MEDIA_PRIMARY);
  assert.equal(result.ok, false);
  assert.match(result.error, /primary image/);
  assert.equal(fake.tables.product_media.length, 5);
});

test("delete: a non-primary row is removed and audit-logged", async () => {
  const fake = seed();
  const result = await deleteAdminMedia(fake, ADMIN_ID, MEDIA_SECOND);
  assert.equal(result.ok, true);
  assert.equal(fake.tables.product_media.length, 4);
  assert.equal(fake.tables.admin_audit_log.length, 1);
  assert.equal(fake.tables.admin_audit_log[0].action, "delete");
});

test("signed upload: the path is server-built under the product slug", async () => {
  let seenBucket = null;
  let seenPath = null;
  const storage = {
    from: (bucket) => {
      seenBucket = bucket;
      return {
        createSignedUploadUrl: async (path) => {
          seenPath = path;
          return {
            data: { signedUrl: "https://example.test/signed", token: "tok-1" },
            error: null,
          };
        },
      };
    },
  };
  const result = await createMediaUploadUrl(
    storage,
    { slug: "canon-eos-r6-mark-ii" },
    "main photo.webp",
  );
  assert.equal(result.ok, true);
  assert.equal(seenBucket, MEDIA_BUCKET);
  assert.equal(seenBucket, "product-media");
  assert.ok(result.path.startsWith("products/canon-eos-r6-mark-ii/"));
  assert.ok(result.path.endsWith("main-photo.webp"));
  assert.equal(result.path, seenPath);
  assert.equal(result.token, "tok-1");
});

test("signed upload: a missing bucket is a clear message, not a generic failure", async () => {
  const storage = {
    from: () => ({
      createSignedUploadUrl: async () => ({
        data: null,
        error: new Error("Bucket not found"),
      }),
    }),
  };
  const result = await createMediaUploadUrl(
    storage,
    { slug: "canon-eos-r6-mark-ii" },
    "main.webp",
  );
  assert.equal(result.ok, false);
  assert.match(result.error, /bucket does not exist yet/);
  assert.match(result.error, /product-media-bucket\.sql/);
});
