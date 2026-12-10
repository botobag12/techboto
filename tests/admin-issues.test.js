// Tests for the admin reported-issues library
// (src/lib/admin/issues.js) and its Zod schema
// (src/lib/admin/validation.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are the status
// transitions — resolved and rejected are terminal, investigating
// is not — and that every resolution writes its application-level
// audit row with the actor and the note. reported_data_issues has
// no row-level audit trigger (DATABASE_SCHEMA.md §2.19), so the
// explicit app-level row is the only record of a resolution.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { adminIssueResolveSchema } from "../src/lib/admin/validation.js";
import {
  listAdminIssues,
  getAdminIssueById,
  countOpenIssues,
  setAdminIssueStatus,
} from "../src/lib/admin/issues.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const PRODUCT_ID = "22222222-2222-4222-8222-222222222222";
const ISSUE_OPEN = "33333333-3333-4333-8333-333333333333";
const ISSUE_OPEN_2 = "44444444-4444-4334-8344-444444444444";
const ISSUE_RESOLVED = "55555555-5555-4555-8555-555555555555";

/**
 * A reported_data_issues row with test defaults, overridden per test.
 * @param {object} [overrides]
 * @returns {object} The issue row.
 */
function baseIssue(overrides = {}) {
  return {
    product_id: PRODUCT_ID,
    reporter_user_id: null,
    reporter_email: "reader@example.test",
    issue_type: "wrong_spec",
    field_key: "sensor_resolution_mp",
    description: "The resolution is listed as 24 MP but the spec sheet says 24.2 MP.",
    status: "open",
    admin_notes: null,
    resolved_by: null,
    resolved_at: null,
    ...overrides,
  };
}

/**
 * A seeded fake client: two open issues and one already resolved.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    products: [
      { id: PRODUCT_ID, name: "EOS R6 Mark II", slug: "canon-eos-r6-mark-ii" },
    ],
    reported_data_issues: [
      baseIssue({ id: ISSUE_OPEN }),
      baseIssue({
        id: ISSUE_OPEN_2,
        issue_type: "wrong_price",
        field_key: null,
        description: "The price position looks wrong.",
      }),
      baseIssue({
        id: ISSUE_RESOLVED,
        status: "resolved",
        admin_notes: "Fixed — value corrected from the spec sheet.",
        resolved_by: ADMIN_ID,
        resolved_at: "2026-12-09T10:00:00.000Z",
      }),
    ],
    admin_audit_log: [],
  });
}

test("resolve schema: resolving without a note is rejected", () => {
  const parsed = adminIssueResolveSchema.safeParse({
    status: "resolved",
    note: "",
  });
  assert.equal(parsed.success, false);
});

test("resolve schema: investigating needs no note", () => {
  const parsed = adminIssueResolveSchema.safeParse({
    status: "investigating",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.note, "");
});

test("list: defaults to open issues, with the product lookup", async () => {
  const fake = seed();
  const result = await listAdminIssues(fake, {});
  assert.equal(result.total, 2);
  assert.deepEqual(
    result.issues.map((issue) => issue.id).sort(),
    [ISSUE_OPEN, ISSUE_OPEN_2].sort(),
  );
  assert.equal(result.products.get(PRODUCT_ID).name, "EOS R6 Mark II");
  assert.equal(await countOpenIssues(fake), 2);
});

test("detail: returns the issue with the affected product", async () => {
  const fake = seed();
  const loaded = await getAdminIssueById(fake, ISSUE_OPEN);
  assert.equal(loaded.issue.id, ISSUE_OPEN);
  assert.equal(loaded.product.name, "EOS R6 Mark II");
  assert.equal(loaded.product.slug, "canon-eos-r6-mark-ii");
  assert.equal(await getAdminIssueById(fake, "missing"), null);
});

test("resolve: records who resolved it, when, and the note", async () => {
  const fake = seed();
  const result = await setAdminIssueStatus(fake, ADMIN_ID, ISSUE_OPEN, {
    status: "resolved",
    note: "Checked the spec sheet — corrected to 24.2 MP.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.issue.status, "resolved");
  assert.equal(result.issue.resolved_by, ADMIN_ID);
  assert.ok(result.issue.resolved_at);
  assert.equal(
    result.issue.admin_notes,
    "Checked the spec sheet — corrected to 24.2 MP.",
  );
  assert.equal(await countOpenIssues(fake), 1);
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "update");
  assert.equal(audit[0].table_name, "reported_data_issues");
  assert.equal(audit[0].actor_id, ADMIN_ID);
  assert.equal(audit[0].record_id, ISSUE_OPEN);
  assert.equal(audit[0].previous_values.status, "open");
  assert.equal(audit[0].new_values.status, "resolved");
});

test("investigate: moves to investigating without resolving", async () => {
  const fake = seed();
  const result = await setAdminIssueStatus(fake, ADMIN_ID, ISSUE_OPEN, {
    status: "investigating",
    note: "Checking the spec sheet.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.issue.status, "investigating");
  assert.equal(result.issue.resolved_by, null);
  assert.equal(result.issue.resolved_at, null);
});

test("reject: is terminal, like resolving", async () => {
  const fake = seed();
  const result = await setAdminIssueStatus(fake, ADMIN_ID, ISSUE_OPEN_2, {
    status: "rejected",
    note: "Not a data error — the listed price position is correct.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.issue.status, "rejected");
  assert.equal(result.issue.resolved_by, ADMIN_ID);
});

test("terminal: a resolved issue cannot be reopened", async () => {
  const fake = seed();
  const result = await setAdminIssueStatus(fake, ADMIN_ID, ISSUE_RESOLVED, {
    status: "investigating",
    note: "Reopening.",
  });
  assert.equal(result.ok, false);
  assert.match(result.error, /already resolved/);
  assert.equal(fake.tables.admin_audit_log.length, 0);
  const stored = fake.tables.reported_data_issues.find(
    (row) => row.id === ISSUE_RESOLVED,
  );
  assert.equal(stored.status, "resolved");
});
