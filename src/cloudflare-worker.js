import handler from "vinext/server/fetch-handler";
import {
  applyPreviewIndexingProtection,
  canonicalRedirectForUrl,
  getRequestHost,
} from "./lib/seo/indexing.js";
import {
  isScannerPath,
  withPublicEdgeCache,
} from "./lib/cloudflare/public-edge-cache.js";
import { withSanityWebhookGuard } from "./lib/cloudflare/sanity-webhook-guard.js";
import { tryStaticChunk, tryStaticFirst } from "./lib/cloudflare/static-first.js";

/**
 * Cloudflare entrypoint. Delegates to vinext, then applies per-request
 * preview indexing protection outside the host-free ISR cache. The
 * production www/apex response is returned untouched.
 */
/**
 * Log one structured error line for Workers Logs. No query string,
 * cookies or auth data are ever logged.
 * @param {string} event
 * @param {Request} request
 * @param {string} pathname
 * @param {unknown} error
 */
function logWorkerError(event, request, pathname, error) {
  console.error(JSON.stringify({
    event,
    method: request.method,
    pathname,
    host: (() => { try { return new URL(request.url).host; } catch { return ""; } })(),
    colo: request.cf?.colo || "",
    error: error instanceof Error ? error.name : "unknown",
    message: error instanceof Error ? error.message.slice(0, 300) : "",
  }));
}

const worker = {
  /**
   * Handle a Worker fetch request.
   * @param {Request} request - Incoming request.
   * @param {object} env - Worker bindings.
   * @param {object} ctx - Worker execution context.
   * @returns {Promise<Response>} Response, protected on preview hosts.
   */
  async fetch(request, env, ctx) {
    // Scanner junk (WordPress/PHP probes) never reaches vinext:
    // each such render costs Worker CPU and can mint cache entries.
    const { pathname } = new URL(request.url);
    if (isScannerPath(pathname)) {
      return new Response(request.method === "HEAD" ? null : "Not found", {
        status: 404,
        headers: { "cache-control": "public, max-age=0, s-maxage=600" },
      });
    }
    const canonicalRedirect = canonicalRedirectForUrl(request.url);
    if (canonicalRedirect) {
      return Response.redirect(canonicalRedirect, 301);
    }
    // Method gate: legitimate non-GET/HEAD traffic is APIs and
    // admin/auth server actions only. Scanner POST/PUT/DELETE to
    // public pages must not render through vinext.
    if (
      request.method !== "GET" && request.method !== "HEAD" &&
      !pathname.startsWith("/api/") &&
      !pathname.startsWith("/admin") &&
      !pathname.startsWith("/auth")
    ) {
      return new Response("Method not allowed", {
        status: 405,
        headers: { allow: "GET, HEAD", "cache-control": "no-store" },
      });
    }
    // Wrap ctx so vinext background regeneration / cache-store
    // rejections (stale-serve refresh via waitUntil) are logged
    // instead of surfacing as invisible uncaught exceptions.
    const wrappedCtx = ctx ? {
      waitUntil(promise) {
        ctx.waitUntil(Promise.resolve(promise).catch((error) => {
          logWorkerError("worker_background", request, pathname, error);
        }));
      },
      passThroughOnException() { ctx.passThroughOnException?.(); },
      props: ctx.props,
    } : ctx;
    try {
      // Static-first: pre-generated stable pages serve from
      // Workers Static Assets without vinext/Response Store/DO
      // writes. Missing assets fall through unchanged.
      const chunkResponse = await tryStaticChunk(request, env);
      if (chunkResponse) return chunkResponse;
      const staticResponse = await tryStaticFirst(request, env);
      if (staticResponse) {
        return applyPreviewIndexingProtection(
          staticResponse,
          getRequestHost(request.headers),
        );
      }
      const response = await withSanityWebhookGuard(request, env, (guarded) =>
        withPublicEdgeCache(guarded, wrappedCtx, (cacheRequest) =>
          handler.fetch(cacheRequest, env, wrappedCtx),
        ),
      );
      return applyPreviewIndexingProtection(
        response,
        getRequestHost(request.headers),
      );
    } catch (error) {
      // Structured log so exception routes are identifiable in
      // Workers Logs without enabling paid observability. A handled
      // 503 (e.g. Durable Objects quota block during regeneration)
      // is preferable to an uncaught exception: crawlers retry
      // instead of recording a hard failure, and nothing is cached.
      if (!request.signal?.aborted) {
        logWorkerError("worker_uncaught", request, pathname, error);
      }
      return new Response("Temporarily unavailable", {
        status: 503,
        headers: { "cache-control": "no-store", "retry-after": "300" },
      });
    }
  },
};

export default worker;
