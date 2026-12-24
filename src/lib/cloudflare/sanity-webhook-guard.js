/**
 * Fast Sanity webhook authentication at the Cloudflare Worker edge.
 *
 * The vinext route remains the authority for cache invalidation and
 * repeats this check as defence in depth. Rejecting missing/wrong
 * secrets here avoids loading the full Next/vinext route graph on a
 * cold isolate just to return 401, which previously caused preview
 * webhook rejections to time out or abort mid-response. Valid
 * requests are delegated untouched, including their body.
 */

const WEBHOOK_PATH = "/api/revalidate/sanity";

/**
 * Build a small JSON response with an explicit length so clients do
 * not wait on a chunked stream from a cold Worker isolate.
 * @param {object} body - JSON body.
 * @param {number} status - HTTP status.
 * @returns {Response} JSON response.
 */
function jsonResponse(body, status) {
  const text = JSON.stringify(body);
  return new Response(text, {
    status,
    headers: {
      "cache-control": "no-store",
      "content-length": String(new TextEncoder().encode(text).length),
      "content-type": "application/json",
    },
  });
}

/**
 * SHA-256 digest bytes for constant-time secret comparison.
 * @param {string} value - Secret value to digest.
 * @returns {Promise<Uint8Array>} Digest bytes.
 */
async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  if (globalThis.crypto?.subtle) {
    return new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes));
  }
  return bytes;
}

/**
 * Compare secrets without leaking length through early exit.
 * @param {string} supplied - Header value.
 * @param {string} expected - Configured secret.
 * @returns {Promise<boolean>} True only on an exact match.
 */
async function secretMatches(supplied, expected) {
  const [a, b] = await Promise.all([digest(supplied), digest(expected)]);
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return difference === 0;
}

/**
 * Authenticate Sanity webhook POSTs before vinext dispatch.
 * Other methods/paths and valid webhooks delegate unchanged.
 * @param {Request} request - Incoming request.
 * @param {object|undefined} env - Worker bindings.
 * @param {(request: Request) => Promise<Response>} handler - Delegate.
 * @returns {Promise<Response>} Rejection or delegated response.
 */
export async function withSanityWebhookGuard(request, env, handler) {
  let pathname;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return handler(request);
  }
  if (request.method !== "POST" || pathname !== WEBHOOK_PATH) {
    return handler(request);
  }

  const expected = env?.SANITY_REVALIDATE_SECRET;
  if (!expected) {
    return jsonResponse(
      { ok: false, error: "revalidation not configured" },
      503,
    );
  }

  const supplied =
    request.headers.get("x-sanity-secret") ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!supplied || !(await secretMatches(supplied, expected))) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401);
  }

  return handler(request);
}
