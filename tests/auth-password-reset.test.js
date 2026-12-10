// Tests for the forgot-password / reset-password flow
// (src/lib/auth/validation.js, src/lib/auth/redirects.js,
// src/lib/auth/origin.js).
//
// The recovery path is how a locked-out admin gets back in, so
// the rules are pinned directly: the forgot form only checks the
// address (the action never reveals whether it is registered),
// the reset form requires at least 8 characters and two matching
// fields, /auth/reset-password is a valid post-login redirect
// target for the callback, and the reset email's redirect URL is
// built from the request the user is actually on.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  forgotPasswordFormSchema,
  resetPasswordFormSchema,
} from "../src/lib/auth/validation.js";
import { resolvePostLoginRedirect } from "../src/lib/auth/redirects.js";
import { getRequestOrigin } from "../src/lib/auth/origin.js";

test("forgot-password: a valid email passes", () => {
  const parsed = forgotPasswordFormSchema.safeParse({
    email: "owner@example.test",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.email, "owner@example.test");
});

test("forgot-password: surrounding whitespace is trimmed", () => {
  const parsed = forgotPasswordFormSchema.safeParse({
    email: "  owner@example.test  ",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.email, "owner@example.test");
});

test("forgot-password: missing or malformed emails fail", () => {
  for (const email of ["", "not-an-email", "owner@", "@example.test"]) {
    assert.equal(
      forgotPasswordFormSchema.safeParse({ email }).success,
      false,
      `expected ${JSON.stringify(email)} to fail`,
    );
  }
});

test("reset-password: a matching pair of 8+ characters passes", () => {
  const parsed = resetPasswordFormSchema.safeParse({
    password: "correct horse",
    confirmPassword: "correct horse",
  });
  assert.equal(parsed.success, true);
});

test("reset-password: shorter than 8 characters fails", () => {
  for (const password of ["", "short", "1234567"]) {
    assert.equal(
      resetPasswordFormSchema.safeParse({
        password,
        confirmPassword: password,
      }).success,
      false,
      `expected ${JSON.stringify(password)} to fail`,
    );
  }
});

test("reset-password: mismatched fields fail", () => {
  const parsed = resetPasswordFormSchema.safeParse({
    password: "correct horse",
    confirmPassword: "correct housr",
  });
  assert.equal(parsed.success, false);
});

test("reset-password: a missing confirmation fails", () => {
  assert.equal(
    resetPasswordFormSchema.safeParse({ password: "correct horse" })
      .success,
    false,
  );
});

test("the reset page is a valid post-login redirect target", () => {
  assert.equal(
    resolvePostLoginRedirect("/auth/reset-password"),
    "/auth/reset-password",
  );
});

test("getRequestOrigin: localhost uses http", () => {
  assert.equal(
    getRequestOrigin(new Headers({ host: "localhost:3000" })),
    "http://localhost:3000",
  );
});

test("getRequestOrigin: a forwarded proto is honoured", () => {
  assert.equal(
    getRequestOrigin(
      new Headers({
        host: "preview.example.com",
        "x-forwarded-proto": "https",
      }),
    ),
    "https://preview.example.com",
  );
});

test("getRequestOrigin: x-forwarded-host wins over host", () => {
  assert.equal(
    getRequestOrigin(
      new Headers({
        host: "internal.local",
        "x-forwarded-host": "www.techboto.com",
        "x-forwarded-proto": "https",
      }),
    ),
    "https://www.techboto.com",
  );
});

test("getRequestOrigin: a non-local host without a proto defaults to https", () => {
  assert.equal(
    getRequestOrigin(new Headers({ host: "www.techboto.com" })),
    "https://www.techboto.com",
  );
});

test("getRequestOrigin: no host returns null", () => {
  assert.equal(getRequestOrigin(new Headers()), null);
});
