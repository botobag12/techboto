// Tests for the admin guard decision and the audit helper
// (src/lib/auth/guards.js, src/lib/admin/audit.js).
//
// The guard decision is a pure function of the loaded session, so
// its behaviour is tested here without mocking Next.js internals;
// the redirect itself is verified end to end by the Playwright
// smoke test (unauthenticated /admin redirects to /auth/login).
// The audit helper is tested against the in-memory fake client
// (tests/fake-supabase.js): the row must carry the actor, action,
// table and record explicitly, because the row-level trigger cannot
// see the actor through supabase-js (DATABASE_SCHEMA.md §9).
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { decideAdminAccess } from "../src/lib/auth/access.js";
import { logAdminAction } from "../src/lib/admin/audit.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const adminUser = { id: ADMIN_ID, email: "admin@example.test" };

test("no session goes to sign-in", () => {
  assert.deepEqual(decideAdminAccess(null), { action: "redirect-login" });
});

test("a signed-in non-admin goes home, whatever their role", () => {
  for (const role of ["user", "editor", null, undefined, "superuser"]) {
    assert.deepEqual(
      decideAdminAccess({ user: { id: "x" }, role }),
      { action: "redirect-home" },
    );
  }
});

test("an admin session is allowed through", () => {
  assert.deepEqual(decideAdminAccess({ user: adminUser, role: "admin" }), {
    action: "allow",
    user: adminUser,
    role: "admin",
  });
});

test("logAdminAction inserts the audit row with the actor and action", async () => {
  const fake = new FakeSupabase();
  await logAdminAction(fake, {
    actorId: ADMIN_ID,
    action: "publish",
    tableName: "products",
    recordId: "22222222-2222-4222-8222-222222222222",
    previousValues: { status: "draft" },
    newValues: { status: "published" },
  });
  const rows = fake.tables.admin_audit_log;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].actor_id, ADMIN_ID);
  assert.equal(rows[0].action, "publish");
  assert.equal(rows[0].table_name, "products");
  assert.equal(rows[0].record_id, "22222222-2222-4222-8222-222222222222");
  assert.deepEqual(rows[0].previous_values, { status: "draft" });
  assert.deepEqual(rows[0].new_values, { status: "published" });
});

test("logAdminAction defaults table, record and values to null", async () => {
  const fake = new FakeSupabase();
  await logAdminAction(fake, { actorId: ADMIN_ID, action: "login" });
  const row = fake.tables.admin_audit_log[0];
  assert.equal(row.table_name, null);
  assert.equal(row.record_id, null);
  assert.equal(row.previous_values, null);
  assert.equal(row.new_values, null);
});
