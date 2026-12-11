// Tests for the cookie-free public Supabase client
// (src/lib/supabase/public.js) and the regression guard that the
// public query modules never reach for request cookies.
//
// The public catalogue and compatibility-rule reads feed statically
// rendered pages (revalidate 3600 + generateStaticParams). When
// those reads went through the cookie-based server client, every
// public page threw `app-static-to-dynamic-error` at runtime
// ("Page changed from static to dynamic at runtime, reason:
// cookies", 2026-12-11). The guards below read the query sources
// and fail the suite if the cookie-based client ever creeps back
// into the public read path.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { getSupabasePublicClient } from "../src/lib/supabase/public.js";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

/**
 * One repo source file as text, for the import guards below.
 * @param {string} relativePath Path from the repo root.
 * @returns {string} The file contents.
 */
function readSource(relativePath) {
  return readFileSync(path.join(REPO_ROOT, relativePath), "utf8");
}

// The tests in this file run in declaration order, in a fresh
// process per file, so the module-level singleton starts unset
// and the unconfigured case is tested before it is created.
test("getSupabasePublicClient() throws a clear error when Supabase is not configured", () => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert.throws(
    () => getSupabasePublicClient(),
    /Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY/,
  );
});

test("getSupabasePublicClient() returns an anon client and reuses it", () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fake.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fake-anon-key";
  const first = getSupabasePublicClient();
  assert.equal(typeof first.from, "function");
  assert.equal(typeof first.auth.getSession, "function");
  assert.strictEqual(
    getSupabasePublicClient(),
    first,
    "repeated calls return the same client",
  );
});

test("getSupabasePublicClient() refuses the browser", () => {
  globalThis.window = {};
  try {
    assert.throws(
      () => getSupabasePublicClient(),
      /must only be called on the server/,
    );
  } finally {
    delete globalThis.window;
  }
});

test("public query modules never import the cookie-based server client or next/headers", () => {
  for (const relativePath of [
    "src/lib/products/queries.js",
    "src/lib/compatibility/queries.js",
    "src/lib/supabase/public.js",
  ]) {
    const source = readSource(relativePath);
    assert.ok(
      !/from\s+["']next\/headers["']/.test(source),
      `${relativePath} must not import next/headers`,
    );
    assert.ok(
      !/from\s+["']@\/lib\/supabase\/server["']/.test(source),
      `${relativePath} must not import the cookie-based server client`,
    );
    assert.ok(
      !/\bcookies\s*\(\)/.test(source),
      `${relativePath} must not call cookies()`,
    );
  }
});

test("public query modules read through the public client", () => {
  for (const relativePath of [
    "src/lib/products/queries.js",
    "src/lib/compatibility/queries.js",
  ]) {
    const source = readSource(relativePath);
    assert.ok(
      source.includes("getSupabasePublicClient"),
      `${relativePath} must use the public client`,
    );
  }
});
