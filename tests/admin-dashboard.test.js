// Tests for the extended admin dashboard statistics
// (getAdminDashboardStats in src/lib/admin/products.js).
//
// Slice 3 adds catalogue counts (active categories, product types,
// brands), media and source totals, and the verification queue
// (products still waiting for a verdict, newest first, at most
// eight). The pre-existing counts (products by status and by
// verification, open issues, recent audit rows) are asserted too,
// so a regression in the shared helper shows up here.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { getAdminDashboardStats } from "../src/lib/admin/products.js";
import { FakeSupabase } from "./fake-supabase.js";

/**
 * A seeded fake client with a small spread of products, issues,
 * audit rows and catalogue rows.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    products: [
      {
        id: "11111111-1111-4111-8111-111111111111", name: "Old draft",
        slug: "old-draft", status: "draft", verification_status: "unverified",
        created_at: "2026-12-01T00:00:00.000Z",
      },
      {
        id: "22222222-2222-4222-8222-222222222222", name: "Verified one",
        slug: "verified-one", status: "published",
        verification_status: "verified",
        created_at: "2026-12-02T00:00:00.000Z",
      },
      {
        id: "33333333-3333-4333-8333-333333333333", name: "Needs review",
        slug: "needs-review", status: "published",
        verification_status: "pending",
        created_at: "2026-12-09T00:00:00.000Z",
      },
      {
        id: "44444444-4444-4444-8444-444444444444", name: "Disputed one",
        slug: "disputed-one", status: "archived",
        verification_status: "disputed",
        created_at: "2026-12-03T00:00:00.000Z",
      },
    ],
    reported_data_issues: [
      { id: "a", status: "open" },
      { id: "b", status: "resolved" },
    ],
    admin_audit_log: [
      {
        id: "c", actor_id: "u1", action: "insert", table_name: "products",
        record_id: "x", created_at: "2026-12-09T10:00:00.000Z",
      },
      {
        id: "d", actor_id: "u1", action: "update", table_name: "brands",
        record_id: "y", created_at: "2026-12-09T09:00:00.000Z",
      },
    ],
    categories: [
      { id: "c1", is_active: true },
      { id: "c2", is_active: true },
      { id: "c3", is_active: false },
    ],
    product_types: [
      { id: "t1", is_active: true },
      { id: "t2", is_active: true },
      { id: "t3", is_active: false },
    ],
    brands: [
      { id: "b1", is_active: true },
      { id: "b2", is_active: false },
    ],
    product_media: [{ id: "m1" }, { id: "m2" }, { id: "m3" }],
    product_sources: [{ id: "s1" }, { id: "s2" }],
  });
}

test("dashboard stats count everything the dashboard shows", async () => {
  const stats = await getAdminDashboardStats(seed());

  assert.deepEqual(stats.byStatus, { draft: 1, published: 2, archived: 1 });
  assert.deepEqual(stats.byVerification, {
    unverified: 1,
    pending: 1,
    verified: 1,
    disputed: 1,
  });
  assert.equal(stats.openIssues, 1);
  assert.deepEqual(stats.catalogue, {
    categories: 2,
    productTypes: 2,
    brands: 1,
    brandsPublished: 1,
  });
  assert.equal(stats.mediaCount, 3);
  assert.equal(stats.sourceCount, 2);
  assert.equal(stats.recentAudit.length, 2);
  assert.equal(stats.recentAudit[0].action, "insert");
});

test("the verification queue holds pending and unverified, newest first", async () => {
  const stats = await getAdminDashboardStats(seed());
  assert.equal(stats.verificationQueue.length, 2);
  assert.equal(stats.verificationQueue[0].slug, "needs-review");
  assert.equal(stats.verificationQueue[1].slug, "old-draft");
});

test("an empty database gives honest zeroes and an empty queue", async () => {
  const stats = await getAdminDashboardStats(new FakeSupabase({}));
  assert.deepEqual(stats.byStatus, { draft: 0, published: 0, archived: 0 });
  assert.deepEqual(stats.byVerification, {
    unverified: 0,
    pending: 0,
    verified: 0,
    disputed: 0,
  });
  assert.equal(stats.openIssues, 0);
  assert.deepEqual(stats.catalogue, {
    categories: 0,
    productTypes: 0,
    brands: 0,
    brandsPublished: 0,
  });
  assert.equal(stats.mediaCount, 0);
  assert.equal(stats.sourceCount, 0);
  assert.deepEqual(stats.recentAudit, []);
  assert.deepEqual(stats.verificationQueue, []);
});
