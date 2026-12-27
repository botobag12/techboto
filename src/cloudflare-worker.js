import handler from "vinext/server/fetch-handler";
import {
  applyPreviewIndexingProtection,
  canonicalRedirectForUrl,
  getRequestHost,
} from "./lib/seo/indexing.js";
import { withPublicEdgeCache } from "./lib/cloudflare/public-edge-cache.js";
import { withSanityWebhookGuard } from "./lib/cloudflare/sanity-webhook-guard.js";

/**
 * Cloudflare entrypoint. Delegates to vinext, then applies per-request
 * preview indexing protection outside the host-free ISR cache. The
 * production www/apex response is returned untouched.
 */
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
    if (
      /\.(?:php|asp|aspx|jsp|cgi)$/i.test(pathname) ||
      pathname.startsWith("/wp-") ||
      pathname === "/xmlrpc.php" ||
      pathname.startsWith("/.env")
    ) {
      return new Response("Not found", {
        status: 404,
        headers: { "cache-control": "public, max-age=0, s-maxage=600" },
      });
    }
    const canonicalRedirect = canonicalRedirectForUrl(request.url);
    if (canonicalRedirect) {
      return Response.redirect(canonicalRedirect, 301);
    }
    const response = await withSanityWebhookGuard(request, env, (guarded) =>
      withPublicEdgeCache(guarded, ctx, (cacheRequest) =>
        handler.fetch(cacheRequest, env, ctx),
      ),
    );
    return applyPreviewIndexingProtection(
      response,
      getRequestHost(request.headers),
    );
  },
};

export default worker;
