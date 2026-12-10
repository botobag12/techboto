// Tests for the sign-in flow helpers (src/lib/auth/redirects.js,
// src/lib/auth/validation.js).
//
// The post-sign-in redirect target comes from the `next` query
// parameter, which the user (or an attacker) controls — so the
// resolver is tested as a pure function: only safe same-site paths
// pass through, everything else lands on the admin dashboard.
// The login schema is tested for the same reason: the action must
// reject a bad email or an empty password before Supabase is ever
// called. The redirect itself and the Supabase call are verified
// by the Playwright smoke test (unauthenticated /admin lands on a
// working /auth/login page).
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { resolvePostLoginRedirect } from "../src/lib/auth/redirects.js";
import { loginFormSchema } from "../src/lib/auth/validation.js";

test("safe same-site paths pass through", () => {
  for (const next of ["/admin", "/admin/products", "/admin/categories/new", "/search?q=x"]) {
    assert.equal(resolvePostLoginRedirect(next), next);
  }
});

test("missing or empty targets go to the dashboard", () => {
  for (const next of [undefined, null, "", 42, {}]) {
    assert.equal(resolvePostLoginRedirect(next), "/admin");
  }
});

test("absolute URLs and protocol-relative URLs are rejected", () => {
  for (const next of [
    "https://evil.example.com",
    "http://evil.example.com/admin",
    "//evil.example.com/admin",
    "javascript:alert(1)",
  ]) {
    assert.equal(resolvePostLoginRedirect(next), "/admin");
  }
});

test("a bare path without a leading slash is rejected", () => {
  assert.equal(resolvePostLoginRedirect("admin"), "/admin");
});

test("the sign-in page itself is rejected (it would loop)", () => {
  for (const next of ["/auth/login", "/auth/login?next=/admin", "/auth/login/"]) {
    assert.equal(resolvePostLoginRedirect(next), "/admin");
  }
});

test("a valid login payload passes, defaulting next to /admin", () => {
  const parsed = loginFormSchema.safeParse({
    email: "owner@example.test",
    password: "correct horse battery staple",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.next, "/admin");
  assert.equal(parsed.data.email, "owner@example.test");
});

test("an explicit safe next target is preserved", () => {
  const parsed = loginFormSchema.safeParse({
    email: "owner@example.test",
    password: "x",
    next: "/admin/products",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.next, "/admin/products");
});

test("a bad email or an empty password is rejected", () => {
  assert.equal(
    loginFormSchema.safeParse({ email: "not-an-email", password: "x" }).success,
    false,
  );
  assert.equal(
    loginFormSchema.safeParse({ email: "owner@example.test", password: "" })
      .success,
    false,
  );
  assert.equal(
    loginFormSchema.safeParse({ email: "", password: "x" }).success,
    false,
  );
});
