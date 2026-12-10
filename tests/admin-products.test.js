// Tests for the admin product library (src/lib/admin/products.js),
// the admin Zod schemas (src/lib/admin/validation.js) and the slug
// helper (src/lib/utils/slugs.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are that the right rows
// are written, that the publish gate refuses before any write, and
// that every successful mutation writes its application-level audit
// row with the actor. The database trigger rows (verification
// history, row-level audit) are verified against the live database
// in Phase 2 (triggers_validation.sql 33/33), not here.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { slugify, isValidSlug } from "../src/lib/utils/slugs.js";
import {
  adminProductCreateSchema,
  adminProductUpdateSchema,
  adminSourceSchema,
  adminPriceSchema,
  adminVerifySchema,
  adminPublishSchema,
  adminProductListSchema,
} from "../src/lib/admin/validation.js";
import {
  parseSpecFormValue,
  createAdminProduct,
  updateAdminProduct,
  publishAdminProduct,
  verifyAdminProduct,
  upsertAdminSpecValue,
  addAdminSource,
  addAdminPriceRecord,
} from "../src/lib/admin/products.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const CAT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const TYPE_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const BRAND_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const PRODUCT_VERIFIED = "22222222-2222-4222-8222-222222222222";
const PRODUCT_UNVERIFIED = "33333333-3333-4333-8333-333333333333";
const PRODUCT_UNLICENSED = "44444444-4444-4334-8344-444444444444";
const MEDIA_UNLICENSED = "55555555-5555-4555-8555-555555555555";
const SOURCE_VERIFIED = "66666666-6666-4666-8666-666666666666";
const SOURCE_UNLICENSED = "77777777-7777-4777-8777-777777777777";

/**
 * A seeded fake client: one verified product with a source, one
 * unverified product without one, and one verified product whose
 * primary image is not licensed for commercial use — the three
 * publish-gate shapes.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    categories: [
      { id: CAT_ID, name: "Photography", slug: "photography", sort_order: 1, is_active: true },
    ],
    brands: [{ id: BRAND_ID, name: "Canon", slug: "canon", is_active: true }],
    product_types: [
      { id: TYPE_ID, category_id: CAT_ID, name: "Mirrorless camera", slug: "mirrorless-camera", sort_order: 1, is_active: true },
    ],
    products: [
      {
        id: PRODUCT_VERIFIED, category_id: CAT_ID, product_type_id: TYPE_ID,
        brand_id: BRAND_ID, name: "EOS R6 Mark II", model: "R6 II",
        slug: "canon-eos-r6-mark-ii", tagline: null, description: null,
        release_date: null, status: "draft", verification_status: "verified",
        verified_at: null, verified_by: null, price_position: null,
        primary_media_id: null, created_by: ADMIN_ID,
      },
      {
        id: PRODUCT_UNVERIFIED, category_id: CAT_ID, product_type_id: TYPE_ID,
        brand_id: BRAND_ID, name: "EOS R50", model: "R50",
        slug: "canon-eos-r50", tagline: null, description: null,
        release_date: null, status: "draft", verification_status: "unverified",
        verified_at: null, verified_by: null, price_position: null,
        primary_media_id: null, created_by: ADMIN_ID,
      },
      {
        id: PRODUCT_UNLICENSED, category_id: CAT_ID, product_type_id: TYPE_ID,
        brand_id: BRAND_ID, name: "EOS R8", model: "R8",
        slug: "canon-eos-r8", tagline: null, description: null,
        release_date: null, status: "draft", verification_status: "verified",
        verified_at: null, verified_by: null, price_position: null,
        primary_media_id: MEDIA_UNLICENSED, created_by: ADMIN_ID,
      },
    ],
    product_sources: [
      {
        id: SOURCE_VERIFIED, product_id: PRODUCT_VERIFIED,
        source_type: "manufacturer_website", title: "R6 Mark II specs",
        url: "https://example.test/canon/r6-ii", publisher: "Canon",
        accessed_at: "2026-12-10", notes: null, created_by: ADMIN_ID,
      },
      {
        id: SOURCE_UNLICENSED, product_id: PRODUCT_UNLICENSED,
        source_type: "manufacturer_website", title: "R8 specs",
        url: "https://example.test/canon/r8", publisher: "Canon",
        accessed_at: "2026-12-10", notes: null, created_by: ADMIN_ID,
      },
    ],
    product_media: [
      {
        id: MEDIA_UNLICENSED, product_id: PRODUCT_UNLICENSED,
        media_type: "product_photo", storage_path: "products/r8/main.webp",
        alt_text: "EOS R8", source_name: "Canon media resources",
        licence: "Manufacturer media use", commercial_use_allowed: false,
        is_primary: true,
      },
    ],
    specification_definitions: [
      { id: "d-text", product_type_id: TYPE_ID, key: "cpu_model", label: "Processor", area: "Hardware", data_type: "text", unit: null, enum_values: null, list_element_type: null, display_order: 1 },
      { id: "d-number", product_type_id: TYPE_ID, key: "sensor_resolution_mp", label: "Resolution", area: "Imaging", data_type: "number", unit: "MP", enum_values: null, list_element_type: null, display_order: 2 },
      { id: "d-boolean", product_type_id: TYPE_ID, key: "has_ibis", label: "In-body stabilisation", area: "Imaging", data_type: "boolean", unit: null, enum_values: null, list_element_type: null, display_order: 3 },
      { id: "d-enum", product_type_id: TYPE_ID, key: "sensor_size", label: "Sensor size", area: "Imaging", data_type: "enum", unit: null, enum_values: ["Full-frame", "APS-C"], list_element_type: null, display_order: 4 },
      { id: "d-date", product_type_id: TYPE_ID, key: "release", label: "Release", area: "General", data_type: "date", unit: null, enum_values: null, list_element_type: null, display_order: 5 },
      { id: "d-list", product_type_id: TYPE_ID, key: "memory_card_slots", label: "Memory card slots", area: "Storage", data_type: "list", unit: null, enum_values: null, list_element_type: "text", display_order: 6 },
    ],
    product_specifications: [],
    price_records: [],
    admin_audit_log: [],
    product_verification_history: [],
    reported_data_issues: [],
  });
}

const validCreate = {
  name: "EOS R7",
  slug: "canon-eos-r7",
  brand_id: BRAND_ID,
  category_id: CAT_ID,
  product_type_id: TYPE_ID,
  model: "R7",
  tagline: null,
  description: null,
  release_date: null,
  price_position: null,
};

// --- Slugs ---------------------------------------------------------------

test("slugify normalises names to URL slugs", () => {
  assert.equal(slugify("Canon EOS R6 Mark II"), "canon-eos-r6-mark-ii");
  assert.equal(slugify("USB-C Hub! (Thunderbolt)"), "usb-c-hub-thunderbolt");
  assert.equal(slugify("  spaced   out  "), "spaced-out");
  assert.equal(slugify(""), "");
});

test("isValidSlug accepts only lowercase letters, numbers and hyphens", () => {
  assert.equal(isValidSlug("canon-eos-r6"), true);
  assert.equal(isValidSlug("Canon"), false);
  assert.equal(isValidSlug("with space"), false);
  assert.equal(isValidSlug(""), false);
  assert.equal(isValidSlug("under_score"), false);
});

// --- Admin Zod schemas ---------------------------------------------------

test("adminProductCreateSchema accepts a valid product and rejects bad input", () => {
  assert.equal(adminProductCreateSchema.safeParse(validCreate).success, true);
  assert.equal(
    adminProductCreateSchema.safeParse({ ...validCreate, slug: "Bad Slug" }).success,
    false,
  );
  assert.equal(
    adminProductCreateSchema.safeParse({ ...validCreate, brand_id: "not-a-uuid" }).success,
    false,
  );
  assert.equal(
    adminProductCreateSchema.safeParse({ ...validCreate, model: "" }).success,
    false,
  );
  assert.equal(
    adminProductCreateSchema.safeParse({ ...validCreate, price_position: "cheap" }).success,
    false,
  );
});

test("adminProductUpdateSchema forbids category, type and status", () => {
  const parsed = adminProductUpdateSchema.safeParse({
    name: "EOS R6 Mark II",
    slug: "canon-eos-r6-mark-ii",
    brand_id: BRAND_ID,
    model: "R6 II",
    category_id: CAT_ID,
    status: "published",
  });
  assert.equal(parsed.success, true);
  assert.equal("category_id" in parsed.data, false);
  assert.equal("status" in parsed.data, false);
});

test("adminSourceSchema requires https URLs", () => {
  const base = {
    source_type: "manufacturer_website",
    title: "Specs",
    publisher: "Canon",
  };
  assert.equal(
    adminSourceSchema.safeParse({ ...base, url: "https://example.test/x" }).success,
    true,
  );
  assert.equal(
    adminSourceSchema.safeParse({ ...base, url: "http://example.test/x" }).success,
    false,
  );
  assert.equal(
    adminSourceSchema.safeParse({ ...base, url: "not a url" }).success,
    false,
  );
  assert.equal(
    adminSourceSchema.safeParse({ ...base, source_type: "blog" }).success,
    false,
  );
});

test("adminPriceSchema requires a positive price and ISO currency", () => {
  const base = {
    merchant_name: "Shop",
    price: 1999.0,
    currency: "usd",
    collected_at: "2026-12-10",
    source_type: "manual_entry",
  };
  const parsed = adminPriceSchema.safeParse(base);
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.currency, "USD");
  assert.equal(
    adminPriceSchema.safeParse({ ...base, price: -5 }).success,
    false,
  );
  assert.equal(
    adminPriceSchema.safeParse({ ...base, currency: "US" }).success,
    false,
  );
  assert.equal(
    adminPriceSchema.safeParse({ ...base, collected_at: "10/12/2026" }).success,
    false,
  );
});

test("adminVerifySchema and adminPublishSchema accept their shapes", () => {
  assert.equal(
    adminVerifySchema.safeParse({ new_status: "verified", note: "Checked." }).success,
    true,
  );
  assert.equal(
    adminVerifySchema.safeParse({ new_status: "bogus" }).success,
    false,
  );
  const publish = adminPublishSchema.safeParse({
    licence_override: "on",
    licence_override_reason: "Press-kit terms allow it.",
  });
  assert.equal(publish.success, true);
  assert.equal(publish.data.licence_override, true);
  assert.equal(adminPublishSchema.safeParse({}).data.licence_override, false);
});

test("adminProductListSchema parses filters and falls back on bad input", () => {
  const parsed = adminProductListSchema.safeParse({
    q: "canon",
    status: "draft",
    verification: "verified",
    page: "2",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.page, 2);
  assert.equal(
    adminProductListSchema.safeParse({ status: "bogus" }).success,
    false,
  );
  assert.equal(
    adminProductListSchema.safeParse({ page: "0" }).success,
    false,
  );
});

// --- Spec value parsing --------------------------------------------------

const def = (id) => seed().tables.specification_definitions.find((item) => item.id === id);

test("parseSpecFormValue builds the right column per data type", () => {
  assert.deepEqual(parseSpecFormValue(def("d-text"), "DIGIC X"), {
    value_text: "DIGIC X",
  });
  assert.deepEqual(parseSpecFormValue(def("d-number"), "24.2"), {
    value_number: 24.2,
  });
  assert.deepEqual(parseSpecFormValue(def("d-boolean"), "true"), {
    value_boolean: true,
  });
  assert.deepEqual(parseSpecFormValue(def("d-enum"), "APS-C"), {
    value_text: "APS-C",
  });
  assert.deepEqual(parseSpecFormValue(def("d-date"), "2026-03-01"), {
    value_text: "2026-03-01",
  });
  assert.deepEqual(parseSpecFormValue(def("d-list"), "SD, CFexpress"), {
    value_json: ["SD", "CFexpress"],
  });
});

test("parseSpecFormValue refuses invalid values with readable messages", () => {
  assert.throws(() => parseSpecFormValue(def("d-number"), "not-a-number"), /not a valid number/);
  assert.throws(() => parseSpecFormValue(def("d-boolean"), "maybe"), /yes\/no/);
  assert.throws(() => parseSpecFormValue(def("d-enum"), "Medium format"), /Invalid option/);
  assert.throws(() => parseSpecFormValue(def("d-date"), "2026-02-30"), /not a valid date/);
  assert.throws(() => parseSpecFormValue(def("d-date"), "01/03/2026"), /YYYY-MM-DD/);
  assert.throws(() => parseSpecFormValue(def("d-text"), "   "), /Enter a value/);
});

// --- Mutations against the fake client -----------------------------------

test("createAdminProduct inserts the product and an audit row", async () => {
  const fake = seed();
  const result = await createAdminProduct(fake, ADMIN_ID, validCreate);
  assert.equal(result.ok, true);
  assert.equal(result.product.slug, "canon-eos-r7");
  assert.equal(result.product.status, "draft");
  const rows = fake.tables.products.filter((row) => row.slug === "canon-eos-r7");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].created_by, ADMIN_ID);
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "insert");
  assert.equal(audit[0].actor_id, ADMIN_ID);
  assert.equal(audit[0].table_name, "products");
  assert.equal(audit[0].record_id, result.product.id);
});

test("createAdminProduct refuses a duplicate slug", async () => {
  const fake = seed();
  const result = await createAdminProduct(fake, ADMIN_ID, {
    ...validCreate,
    slug: "canon-eos-r6-mark-ii",
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /slug already exists/);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("updateAdminProduct saves fields and audits the change", async () => {
  const fake = seed();
  const result = await updateAdminProduct(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    name: "EOS R6 Mark II",
    slug: "canon-eos-r6-mark-ii",
    brand_id: BRAND_ID,
    model: "R6 II",
    tagline: "A new tagline",
    description: null,
    release_date: null,
    price_position: "similar",
  });
  assert.equal(result.ok, true);
  assert.equal(result.product.tagline, "A new tagline");
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "update");
  assert.equal(audit[0].previous_values.tagline, null);
  assert.equal(audit[0].new_values.tagline, "A new tagline");
});

test("updateAdminProduct refuses a slug taken by another product", async () => {
  const fake = seed();
  const result = await updateAdminProduct(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    name: "EOS R6 Mark II",
    slug: "canon-eos-r50",
    brand_id: BRAND_ID,
    model: "R6 II",
    tagline: null,
    description: null,
    release_date: null,
    price_position: null,
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /slug already exists/);
});

test("publishAdminProduct publishes a verified product with a source and audits it", async () => {
  const fake = seed();
  const result = await publishAdminProduct(fake, ADMIN_ID, PRODUCT_VERIFIED);
  assert.equal(result.ok, true);
  assert.equal(result.product.status, "published");
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "publish");
  assert.equal(audit[0].actor_id, ADMIN_ID);
  assert.equal(audit[0].record_id, PRODUCT_VERIFIED);
});

test("publishAdminProduct refuses before any write when the gate fails", async () => {
  const fake = seed();
  const callsBefore = fake.calls.length;
  const result = await publishAdminProduct(fake, ADMIN_ID, PRODUCT_UNVERIFIED);
  assert.equal(result.ok, false);
  assert.match(result.error, /verified/);
  assert.match(result.error, /source/);
  const product = fake.tables.products.find((row) => row.id === PRODUCT_UNVERIFIED);
  assert.equal(product.status, "draft");
  assert.equal(fake.tables.admin_audit_log.length, 0);
  assert.equal(
    fake.calls.slice(callsBefore).filter((call) => call.operation === "update").length,
    0,
    "no update may run when the gate refuses",
  );
});

test("publishAdminProduct refuses an unlicensed primary image, unless overridden with a reason", async () => {
  const fake = seed();
  const refused = await publishAdminProduct(fake, ADMIN_ID, PRODUCT_UNLICENSED);
  assert.equal(refused.ok, false);
  assert.match(refused.error, /commercial use/);

  const noReason = await publishAdminProduct(fake, ADMIN_ID, PRODUCT_UNLICENSED, {
    licenceOverride: true,
    licenceOverrideReason: "",
  });
  assert.equal(noReason.ok, false);
  assert.match(noReason.error, /reason/);

  const allowed = await publishAdminProduct(fake, ADMIN_ID, PRODUCT_UNLICENSED, {
    licenceOverride: true,
    licenceOverrideReason: "Press-kit terms allow editorial use.",
  });
  assert.equal(allowed.ok, true);
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(
    audit[0].new_values.licence_override_reason,
    "Press-kit terms allow editorial use.",
  );
});

test("verifyAdminProduct changes the status and audits it", async () => {
  const fake = seed();
  const result = await verifyAdminProduct(fake, ADMIN_ID, PRODUCT_UNVERIFIED, {
    newStatus: "verified",
    note: "Checked against the manufacturer spec sheet.",
    sourceId: null,
  });
  assert.equal(result.ok, true);
  assert.equal(result.product.verification_status, "verified");
  assert.ok(result.product.verified_at);
  assert.equal(result.product.verified_by, ADMIN_ID);
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "verify");
  assert.equal(audit[0].new_values.verification_status, "verified");
  assert.equal(
    audit[0].new_values.note,
    "Checked against the manufacturer spec sheet.",
  );
});

test("verifyAdminProduct refuses a no-op status change", async () => {
  const fake = seed();
  const result = await verifyAdminProduct(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    newStatus: "verified",
    note: "",
    sourceId: null,
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /already verified/);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("upsertAdminSpecValue stores the value and audits it", async () => {
  const fake = seed();
  const value = parseSpecFormValue(def("d-number"), "24.2");
  const result = await upsertAdminSpecValue(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    specDefinitionId: "d-number",
    value,
  });
  assert.equal(result.ok, true);
  const rows = fake.tables.product_specifications;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].value_number, 24.2);
  assert.equal(rows[0].product_id, PRODUCT_VERIFIED);
  assert.equal(fake.tables.admin_audit_log.length, 1);
  assert.equal(fake.tables.admin_audit_log[0].table_name, "product_specifications");
});

test("addAdminSource and addAdminPriceRecord insert rows and audit rows", async () => {
  const fake = seed();
  const source = await addAdminSource(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    source_type: "manual",
    title: "Measured in the lab",
    url: null,
    publisher: null,
    accessed_at: null,
    notes: null,
  });
  assert.equal(source.ok, true);
  assert.equal(fake.tables.product_sources.length, 3);
  const price = await addAdminPriceRecord(fake, ADMIN_ID, PRODUCT_VERIFIED, {
    merchant_name: "Shop",
    merchant_url: null,
    price: 1999,
    currency: "USD",
    collected_at: "2026-12-10",
    source_type: "manual_entry",
    permission_reference: null,
    affiliate_link: null,
  });
  assert.equal(price.ok, true);
  assert.equal(fake.tables.price_records.length, 1);
  assert.equal(fake.tables.admin_audit_log.length, 2);
  assert.deepEqual(
    fake.tables.admin_audit_log.map((row) => row.action),
    ["insert", "insert"],
  );
});
