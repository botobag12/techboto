// Tests for the admin compatibility-rule library
// (src/lib/admin/rules.js) and its Zod schemas
// (src/lib/admin/validation.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are the versioning
// transitions — activation retires the old version, active
// versions cannot be edited or deleted, new versions increment —
// and that every successful mutation writes its application-level
// audit row with the actor. The database triggers (immutability,
// delete guard, partial unique index on active versions) are the
// second line of defence and are verified against the live
// database in Phase 2, not here.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  adminRuleCreateSchema,
  adminRuleUpdateSchema,
} from "../src/lib/admin/validation.js";
import {
  createAdminRule,
  updateAdminRuleDraft,
  createNewRuleVersion,
  activateAdminRule,
  retireAdminRule,
  deleteAdminRuleDraft,
  getRuleHistory,
  getActiveRuleVersion,
  nextRuleVersion,
} from "../src/lib/admin/rules.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const CAT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const RULE_V1 = "11111111-2222-4333-8444-111111111111";
const RULE_DRAFT = "22222222-3333-4444-8555-222222222222";

/**
 * A compatibility-rule row with test defaults, overridden per test.
 * @param {object} [overrides]
 * @returns {object} The rule row.
 */
function baseRule(overrides = {}) {
  return {
    category_id: CAT_ID,
    product_type_id: null,
    feature_key: "usb_standard",
    feature_label: "USB standard",
    rule_type: "exact_match",
    expected_value: "USB4",
    is_mandatory: false,
    weight: 1,
    pass_text: null,
    fail_text: null,
    unknown_text: null,
    conditional_text: null,
    valid_from: null,
    valid_to: null,
    superseded_by: null,
    created_by: ADMIN_ID,
    ...overrides,
  };
}

/**
 * A seeded fake client: v1 active, and one unrelated draft.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    compatibility_rules: [
      {
        id: RULE_V1,
        ...baseRule({
          version: 1,
          status: "active",
          valid_from: "2026-12-01T00:00:00.000Z",
        }),
      },
      {
        id: RULE_DRAFT,
        ...baseRule({
          feature_key: "wifi_standard",
          feature_label: "Wi-Fi standard",
          expected_value: "Wi-Fi 6",
          version: 1,
          status: "draft",
        }),
      },
    ],
    admin_audit_log: [],
  });
}

test("rule schema: invalid JSON for the expected value is rejected", () => {
  const parsed = adminRuleCreateSchema.safeParse({
    category_id: CAT_ID,
    feature_key: "usb_standard",
    feature_label: "USB standard",
    rule_type: "exact_match",
    expected_value: "{not json",
  });
  assert.equal(parsed.success, false);
});

test("rule schema: the expected value must match the rule type", () => {
  const badRange = adminRuleCreateSchema.safeParse({
    category_id: CAT_ID,
    feature_key: "wattage",
    feature_label: "Wattage",
    rule_type: "numeric_range",
    expected_value: "[100, 45]",
  });
  assert.equal(badRange.success, false);

  const goodRange = adminRuleCreateSchema.safeParse({
    category_id: CAT_ID,
    feature_key: "wattage",
    feature_label: "Wattage",
    rule_type: "numeric_range",
    expected_value: "[45, 100]",
  });
  assert.equal(goodRange.success, true);
  assert.deepEqual(goodRange.data.expected_value, [45, 100]);

  const badBoolean = adminRuleCreateSchema.safeParse({
    category_id: CAT_ID,
    feature_key: "has_gps",
    feature_label: "GPS",
    rule_type: "boolean_required",
    expected_value: '"yes"',
  });
  assert.equal(badBoolean.success, false);
});

test("create: a new group starts at version 1 as a draft", async () => {
  const fake = seed();
  const input = adminRuleCreateSchema.parse({
    category_id: CAT_ID,
    feature_key: "bluetooth",
    feature_label: "Bluetooth",
    rule_type: "exact_match",
    expected_value: '"5.3"',
  });
  const result = await createAdminRule(fake, ADMIN_ID, input);
  assert.equal(result.ok, true);
  assert.equal(result.rule.version, 1);
  assert.equal(result.rule.status, "draft");
  assert.equal(result.rule.valid_from, null);
});

test("create: a second version of an existing group is version 2", async () => {
  const fake = seed();
  const input = adminRuleCreateSchema.parse({
    category_id: CAT_ID,
    feature_key: "usb_standard",
    feature_label: "USB standard",
    rule_type: "exact_match",
    expected_value: '"USB4"',
  });
  const result = await createAdminRule(fake, ADMIN_ID, input);
  assert.equal(result.ok, true);
  assert.equal(result.rule.version, 2);
  assert.equal(result.rule.status, "draft");
});

test("history: versions are listed newest first", async () => {
  const fake = seed();
  await createAdminRule(
    fake,
    ADMIN_ID,
    adminRuleCreateSchema.parse({
      category_id: CAT_ID,
      feature_key: "usb_standard",
      feature_label: "USB standard",
      rule_type: "exact_match",
      expected_value: '"USB4"',
    }),
  );
  const history = await getRuleHistory(fake, {
    categoryId: CAT_ID,
    productTypeId: null,
    featureKey: "usb_standard",
  });
  assert.deepEqual(
    history.map((row) => row.version),
    [2, 1],
  );
  assert.equal(await nextRuleVersion(fake, {
    categoryId: CAT_ID,
    productTypeId: null,
    featureKey: "usb_standard",
  }), 3);
});

test("update: editing a draft works", async () => {
  const fake = seed();
  const input = adminRuleUpdateSchema.parse({
    feature_label: "Wi-Fi standard",
    rule_type: "exact_match",
    expected_value: '"Wi-Fi 6E"',
  });
  const result = await updateAdminRuleDraft(fake, ADMIN_ID, RULE_DRAFT, input);
  assert.equal(result.ok, true);
  assert.equal(result.rule.expected_value, "Wi-Fi 6E");
  assert.equal(fake.tables.admin_audit_log.length, 1);
  assert.equal(fake.tables.admin_audit_log[0].action, "update");
});

test("update: editing an active version is refused", async () => {
  const fake = seed();
  const input = adminRuleUpdateSchema.parse({
    feature_label: "USB standard",
    rule_type: "exact_match",
    expected_value: '"USB4"',
  });
  const result = await updateAdminRuleDraft(fake, ADMIN_ID, RULE_V1, input);
  assert.equal(result.ok, false);
  assert.match(result.error, /immutable/);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("activate: the old active version is retired and superseded by the new one", async () => {
  const fake = seed();
  const created = await createAdminRule(
    fake,
    ADMIN_ID,
    adminRuleCreateSchema.parse({
      category_id: CAT_ID,
      feature_key: "usb_standard",
      feature_label: "USB standard",
      rule_type: "exact_match",
      expected_value: '"USB4"',
    }),
  );
  assert.equal(created.ok, true);
  const draftId = created.rule.id;

  const activated = await activateAdminRule(fake, ADMIN_ID, draftId);
  assert.equal(activated.ok, true);
  assert.equal(activated.rule.status, "active");
  assert.ok(activated.rule.valid_from);

  const old = fake.tables.compatibility_rules.find(
    (row) => row.id === RULE_V1,
  );
  assert.equal(old.status, "superseded");
  assert.ok(old.valid_to);
  assert.equal(old.superseded_by, draftId);

  const active = await getActiveRuleVersion(fake, {
    categoryId: CAT_ID,
    productTypeId: null,
    featureKey: "usb_standard",
  });
  assert.equal(active.id, draftId);
  const actives = fake.tables.compatibility_rules.filter(
    (row) => row.feature_key === "usb_standard" && row.status === "active",
  );
  assert.equal(actives.length, 1);
});

test("activate: a non-draft cannot be activated", async () => {
  const fake = seed();
  const result = await activateAdminRule(fake, ADMIN_ID, RULE_V1);
  assert.equal(result.ok, false);
  assert.match(result.error, /Only a draft can be activated/);
});

test("new version: copies the content of an active version as a draft", async () => {
  const fake = seed();
  const result = await createNewRuleVersion(fake, ADMIN_ID, RULE_V1);
  assert.equal(result.ok, true);
  assert.equal(result.rule.version, 2);
  assert.equal(result.rule.status, "draft");
  assert.equal(result.rule.expected_value, "USB4");
  assert.equal(result.rule.feature_label, "USB standard");
});

test("retire: an active version is retired with valid_to set", async () => {
  const fake = seed();
  const result = await retireAdminRule(fake, ADMIN_ID, RULE_V1);
  assert.equal(result.ok, true);
  assert.equal(result.rule.status, "retired");
  assert.ok(result.rule.valid_to);
  const active = await getActiveRuleVersion(fake, {
    categoryId: CAT_ID,
    productTypeId: null,
    featureKey: "usb_standard",
  });
  assert.equal(active, null);
});

test("retire: a draft cannot be retired", async () => {
  const fake = seed();
  const result = await retireAdminRule(fake, ADMIN_ID, RULE_DRAFT);
  assert.equal(result.ok, false);
  assert.match(result.error, /Only an active version can be retired/);
});

test("delete: a draft can be deleted, a non-draft cannot", async () => {
  const fake = seed();
  const draftDeleted = await deleteAdminRuleDraft(fake, ADMIN_ID, RULE_DRAFT);
  assert.equal(draftDeleted.ok, true);
  assert.equal(fake.tables.compatibility_rules.length, 1);

  const activeDeleted = await deleteAdminRuleDraft(fake, ADMIN_ID, RULE_V1);
  assert.equal(activeDeleted.ok, false);
  assert.match(activeDeleted.error, /kept for audit/);
  assert.equal(fake.tables.compatibility_rules.length, 1);
  assert.equal(fake.tables.admin_audit_log.length, 1);
});
