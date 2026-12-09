// Unit tests for the rate-limit library (src/lib/rate-limit/).
// Only the pure parts are tested here: IP parsing, key building,
// the 429 response, and the presets. The store function
// check_rate_limit() (migration 0014) is verified against the live
// database after that migration is applied — see
// IMPLEMENTATION_PROGRESS.md Phase 2.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  RATE_LIMITS,
  buildRateLimitKey,
  getClientIp,
  rateLimitResponse,
} from "../src/lib/rate-limit/index.js";

// A minimal Headers stand-in (the library only calls .get()).
/**
 * Build a Headers stand-in from a lowercase-name -> value map.
 * @param {Record<string, string>} entries - Header names and values.
 * @returns {{get: (name: string) => string | null}} A Headers-like
 *   object with a get() method.
 */
function headers(entries) {
  return {
    get(name) {
      return entries[name.toLowerCase()] ?? null;
    },
  };
}

test("getClientIp prefers the first x-forwarded-for entry", () => {
  const ip = getClientIp(
    headers({ "x-forwarded-for": "203.0.113.7, 198.51.100.2" }),
  );
  assert.equal(ip, "203.0.113.7");
});

test("getClientIp falls back to x-real-ip, then unknown", () => {
  assert.equal(
    getClientIp(headers({ "x-real-ip": "203.0.113.9" })),
    "203.0.113.9",
  );
  assert.equal(getClientIp(headers({})), "unknown");
});

test("buildRateLimitKey hashes the IP and is deterministic", () => {
  const a = buildRateLimitKey("reportIssue", "203.0.113.7");
  const b = buildRateLimitKey("reportIssue", "203.0.113.7");
  const c = buildRateLimitKey("reportIssue", "203.0.113.8");
  const d = buildRateLimitKey("compatibilityCheck", "203.0.113.7");
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.notEqual(a, d);
  assert.match(a, /^reportIssue:[0-9a-f]{32}$/);
  assert.ok(!a.includes("203.0.113.7"), "raw IP must not appear in the key");
});

test("rateLimitResponse is a 429 with Retry-After", async () => {
  const resetAt = new Date(Date.now() + 120_000);
  const response = rateLimitResponse({ remaining: 0, resetAt });
  assert.equal(response.status, 429);
  const retryAfter = Number(response.headers.get("Retry-After"));
  assert.ok(retryAfter >= 1 && retryAfter <= 120);
  assert.equal(response.headers.get("X-RateLimit-Remaining"), "0");
  const body = await response.json();
  assert.equal(body.error, "Too many requests. Please try again later.");
});

test("RATE_LIMITS presets match SECURITY.md §6", () => {
  assert.deepEqual(RATE_LIMITS.reportIssue, {
    limit: 30,
    windowSeconds: 600,
  });
  assert.deepEqual(RATE_LIMITS.compatibilityCheck, {
    limit: 60,
    windowSeconds: 600,
  });
  assert.deepEqual(RATE_LIMITS.resultLookup, {
    limit: 60,
    windowSeconds: 600,
  });
});
