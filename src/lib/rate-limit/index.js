import { createHash } from "node:crypto";
import { getSupabaseAdminClient } from "../supabase/admin.js";

/**
 * Rate limiting for public write endpoints (SECURITY.md §6).
 *
 * Phase 2 decision: the store is Supabase (migration 0014, table
 * rate_limits + check_rate_limit()), so the limiter works across
 * Vercel's serverless instances without a new vendor. The library is
 * store-agnostic — when Vercel is connected, the store swaps to
 * Vercel Edge Config or Upstash Redis and this module's callers do
 * not change. An in-memory limiter is not acceptable (it does not
 * survive cold starts).
 *
 * Keys are hashed client identifiers (preset + SHA-256 of the IP),
 * so the rate_limits table never stores a raw IP. Rows are pruned
 * after 24 hours (prune_rate_limits(), daily job in Phase 9).
 *
 * On a store error the limiter fails CLOSED (the request is denied):
 * a public write endpoint must not silently lose its protection.
 * The failure is logged so it is visible, not silent.
 */

// Presets from SECURITY.md §6 (requests per window).
export const RATE_LIMITS = {
  // POST /api/report-issue — anonymous reports.
  reportIssue: { limit: 30, windowSeconds: 600 },
  // POST /api/compatibility/check — one check per request.
  compatibilityCheck: { limit: 60, windowSeconds: 600 },
  // GET /api/compatibility/results/[id] — the only public path to
  // anonymous results; throttles token-guessing.
  resultLookup: { limit: 60, windowSeconds: 600 },
};

/**
 * Read the client IP from request headers. On Vercel,
 * x-forwarded-for carries the client first; x-real-ip is the
 * fallback. Returns "unknown" when neither is present (the limiter
 * then treats all such requests as one bucket — deliberately
 * conservative).
 * @param {Headers} headers - The request headers.
 * @returns {string} The client IP, or "unknown".
 */
export function getClientIp(headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0].trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

/**
 * Build the store key for a preset + IP. The IP is hashed so the
 * rate_limits table never holds a raw address.
 * @param {string} presetName - A key of RATE_LIMITS.
 * @param {string} ip - The client IP (or "unknown").
 * @returns {string} The hashed store key.
 */
export function buildRateLimitKey(presetName, ip) {
  const digest = createHash("sha256").update(ip).digest("hex").slice(0, 32);
  return `${presetName}:${digest}`;
}

/**
 * Check the rate limit for a preset + request. Calls the
 * check_rate_limit() function (migration 0014) through the
 * service-role client.
 * @param {string} presetName - A key of RATE_LIMITS.
 * @param {Headers} headers - The request headers (for the client IP).
 * @returns {Promise<{allowed: boolean, remaining: number,
 *   resetAt: Date}>} Whether the request may proceed, how many
 *   requests remain in the window, and when the window resets.
 */
export async function checkRateLimit(presetName, headers) {
  const preset = RATE_LIMITS[presetName];
  if (!preset) {
    throw new Error(`Unknown rate-limit preset: ${presetName}`);
  }
  const key = buildRateLimitKey(presetName, getClientIp(headers));
  try {
    const admin = getSupabaseAdminClient();
    const { data, error } = await admin.rpc("check_rate_limit", {
      p_key: key,
      p_limit: preset.limit,
      p_window_seconds: preset.windowSeconds,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return {
      allowed: row.allowed,
      remaining: row.remaining,
      resetAt: new Date(row.reset_at),
    };
  } catch (error) {
    // Fail closed: a public write endpoint must not silently lose
    // its protection when the store is unreachable.
    console.error(`Rate-limit check failed for preset ${presetName}:`, error);
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(Date.now() + preset.windowSeconds * 1000),
    };
  }
}

/**
 * Build the 429 response for a denied request, with a Retry-After
 * header (seconds until the window resets) and a generic message
 * (no internals leaked).
 * @param {{remaining: number, resetAt: Date}} result - The result
 *   from checkRateLimit().
 * @returns {Response} A 429 JSON response.
 */
export function rateLimitResponse(result) {
  const retryAfter = Math.max(
    1,
    Math.ceil((result.resetAt.getTime() - Date.now()) / 1000),
  );
  return new Response(
    JSON.stringify({
      error: "Too many requests. Please try again later.",
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfter),
        "X-RateLimit-Remaining": String(result.remaining),
      },
    },
  );
}

/**
 * Wrap a Route Handler with a rate-limit check. The handler runs
 * only when the request is within the limit; otherwise the caller
 * gets a 429.
 * @param {string} presetName - A key of RATE_LIMITS.
 * @param {(request: Request) => Promise<Response>} handler - The
 *   Route Handler to protect.
 * @returns {(request: Request) => Promise<Response>} The wrapped
 *   handler.
 */
export function withRateLimit(presetName, handler) {
  return async (request) => {
    const result = await checkRateLimit(presetName, request.headers);
    if (!result.allowed) {
      return rateLimitResponse(result);
    }
    return handler(request);
  };
}
