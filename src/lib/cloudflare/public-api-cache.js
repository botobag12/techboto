/**
 * Whether a request is a cacheable public compatibility-picker GET.
 * Only this read-only, non-personalised endpoint is edge-cached;
 * checks, admin and auth responses never enter the shared cache.
 * @param {Request} request
 * @returns {boolean}
 */
export function isCacheableCompatibilityProductsRequest(request) {
  if (request.method !== "GET") return false;
  try {
    return new URL(request.url).pathname === "/api/compatibility/products";
  } catch {
    return false;
  }
}

/**
 * Serve a cacheable picker GET from Cloudflare's edge cache when
 * possible. Cache-Control on the route remains the expiry policy;
 * this only makes s-maxage effective for Worker responses.
 * @param {Request} request
 * @param {object|undefined} ctx Worker execution context.
 * @param {(request: Request) => Promise<Response>} handler
 * @returns {Promise<Response>}
 */
export async function withCompatibilityProductsEdgeCache(request, ctx, handler) {
  if (!isCacheableCompatibilityProductsRequest(request) || typeof caches === "undefined") {
    return handler(request);
  }
  const cache = caches.default;
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await handler(request);
  if (response.status === 200) {
    const put = cache.put(request, response.clone());
    if (ctx?.waitUntil) ctx.waitUntil(put);
    else await put;
  }
  return response;
}
