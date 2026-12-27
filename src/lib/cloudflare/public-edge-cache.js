/**
 * Public edge cache in front of vinext.
 *
 * Why this exists (2026-12-26 incident): vinext's Workers Response
 * Store keeps cache metadata in a SQLite Durable Object. Every
 * cache entry it stores or regenerates writes many SQLite rows
 * (entry, tag rows, pending-object rows, indexes). With ~1,759
 * catalogue pages expiring daily and crawlers re-walking the
 * sitemap, TechBoto exceeded the Durable Objects free-tier limit
 * of 100,000 rows_written/day and cache operations were blocked.
 *
 * This layer serves repeat public GETs from Cloudflare's edge
 * cache (caches.default) BEFORE vinext runs, so a hit costs no
 * Worker render, no Response Store lookup and no Durable Object
 * write. Only the first request per edge location for a canonical
 * URL reaches vinext. Canonicalisation strips tracking parameters
 * and sorts the rest, so crawler URL variants share one entry
 * instead of each minting a new cache entry downstream.
 *
 * Safety: GET only, public paths only, never admin/auth/studio,
 * never requests carrying Authorization or a Supabase auth cookie,
 * and only 200 responses without Set-Cookie are stored. The host
 * is part of the key, so preview hosts never share production
 * entries (preview noindex protection still runs afterwards in
 * the Worker entrypoint).
 */

const TRACKING_PARAMS = new Set([
  "fbclid", "gclid", "dclid", "msclkid", "mc_cid", "mc_eid",
  "igshid", "ref", "ref_src", "source", "campaign",
]);

/**
 * Query params that can change a public API response. Everything
 * else (utm_*, click ids, crawler junk) is dropped from the cache
 * key and from the request handed to vinext. */
const MEANINGFUL_PARAMS = new Set([
  "q", "page", "perPage", "type", "sort", "brand", "protocol",
  "ecosystem", "price", "availability", "tier", "limit", "offset",
  "slug", "view", "includeBasic", "category", "productTypeId",
  "brandId",
]);

/**
 * Params a public PAGE actually reads on the server (2026-12-27
 * incident, second exhaustion). Listing/compatibility shells and
 * detail pages ignore searchParams server-side — filter state is
 * applied in the browser via APIs — so keeping ?brand=, ?page= etc.
 * in their key minted a separate edge entry AND a separate vinext
 * Response Store entry (Durable Object rows) for identical HTML.
 * Only these routes keep params; every other page key is the bare
 * path. APIs keep MEANINGFUL_PARAMS above.
 * @param {string} pathname
 * @returns {Set<string>} Param names allowed in the key.
 */
function pageParamsFor(pathname) {
  if (pathname === "/search") return new Set(["q"]);
  if (/^\/categories\/[^/]+$/.test(pathname)) return new Set(["type", "sort", "page"]);
  if (/^\/brands\/[^/]+$/.test(pathname) && !pathname.startsWith("/brands/basic/")) {
    return new Set(["page"]);
  }
  return new Set();
}

const PRIVATE_PREFIXES = [
  "/admin", "/auth", "/studio", "/design-system",
  "/api/admin", "/api/revalidate",
];

const DAY = 86400;

/**
 * Edge TTL (seconds) for a public path, or 0 when the path must
 * not be edge-cached. Catalogue content changes through Sanity /
 * admin publishing, so long TTLs are safe; the stale-while-
 * revalidate window keeps pages serving while one request
 * refreshes the entry.
 * @param {string} pathname
 * @returns {number}
 */
export function publicEdgeTtlSeconds(pathname) {
  if (PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return 0;
  if (pathname === "/search" || pathname === "/api/v1/search") return 3600;
  if (pathname.startsWith("/compare/")) return 7 * DAY;
  if (pathname.startsWith("/api/")) return 7 * DAY;
  if (pathname === "/sitemap.xml" || pathname === "/robots.txt") return 7 * DAY;
  if (
    pathname.startsWith("/products/") ||
    pathname.startsWith("/brands/") ||
    pathname.startsWith("/categories/")
  ) return 30 * DAY;
  return 7 * DAY;
}

/**
 * Whether a request may use the public edge cache.
 * @param {Request} request
 * @returns {boolean}
 */
export function isPublicEdgeCacheable(request) {
  // HEAD included: crawlers/uptime checks use it, and bypassing the
  // edge sent every HEAD into vinext/Response Store (2026-12-27).
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.headers.get("authorization")) return false;
  const cookie = request.headers.get("cookie") || "";
  if (/(?:^|;\s*)sb-[^=]*auth-token/.test(cookie)) return false;
  try {
    return publicEdgeTtlSeconds(new URL(request.url).pathname) > 0;
  } catch {
    return false;
  }
}

/**
 * Canonical cache-key URL for a public request: tracking params
 * dropped, meaningful params sorted, RSC/prefetch representation
 * folded into explicit markers so HTML and RSC payloads never
 * collide and per-build `_rsc` hashes do not fragment the cache.
 * @param {Request} request
 * @returns {string}
 */
export function publicEdgeCacheKey(request) {
  const url = new URL(request.url);
  const params = new URLSearchParams();
  const allowed = url.pathname.startsWith("/api/")
    ? MEANINGFUL_PARAMS
    : pageParamsFor(url.pathname);
  const kept = [];
  for (const [name, value] of url.searchParams) {
    if (name.startsWith("utm_") || TRACKING_PARAMS.has(name)) continue;
    if (!allowed.has(name)) continue;
    kept.push([name, value.slice(0, 200)]);
  }
  kept.sort(([a, av], [b, bv]) => a.localeCompare(b) || av.localeCompare(bv));
  for (const [name, value] of kept) params.append(name, value);
  const isRsc =
    request.headers.get("rsc") === "1" || url.searchParams.has("_rsc");
  if (isRsc) params.set("__tb_rsc", "1");
  if (request.headers.get("next-router-prefetch") === "1") {
    params.set("__tb_prefetch", "1");
  }
  const segmentPrefetch = request.headers.get("next-router-segment-prefetch");
  if (segmentPrefetch) params.set("__tb_segment", segmentPrefetch.slice(0, 100));
  const query = params.toString();
  return `${url.origin}${url.pathname}${query ? `?${query}` : ""}`;
}

/**
 * Serve a public GET from the edge cache when possible; otherwise
 * render through the handler with a canonicalised URL (so vinext's
 * own cache key is canonical too) and store the response at the
 * edge. Non-cacheable requests pass through untouched.
 * @param {Request} request
 * @param {object|undefined} ctx Worker execution context.
 * @param {(request: Request) => Promise<Response>} handler
 * @returns {Promise<Response>}
 */
export async function withPublicEdgeCache(request, ctx, handler) {
  if (!isPublicEdgeCacheable(request) || typeof caches === "undefined") {
    return handler(request);
  }
  const key = publicEdgeCacheKey(request);
  const cache = caches.default;
  const isHead = request.method === "HEAD";
  const cached = await cache.match(key);
  if (cached) {
    const hit = new Response(isHead ? null : cached.body, cached);
    hit.headers.set("x-techboto-edge-cache", "HIT");
    return hit;
  }
  // Render as GET even for HEAD so the stored entry serves both.
  const canonical = new Request(key, {
    method: "GET",
    headers: request.headers,
  });
  const response = await handler(canonical);
  if (response.headers.has("set-cookie")) return response;
  // Short negative cache: scanner/bot walks over nonexistent slugs
  // otherwise re-render a 404 through vinext in every colo. 600s
  // bounds the risk of masking a just-published page.
  const isNegative = response.status === 404 || response.status === 410;
  if (response.status !== 200 && !isNegative) return response;
  const ttl = isNegative
    ? 600
    : publicEdgeTtlSeconds(new URL(request.url).pathname);
  const stored = new Response(response.body, response);
  stored.headers.set(
    "cache-control",
    isNegative
      ? `public, max-age=0, s-maxage=${ttl}`
      : `public, max-age=60, s-maxage=${ttl}, stale-while-revalidate=${7 * DAY}`,
  );
  stored.headers.delete("set-cookie");
  const put = cache.put(key, stored.clone());
  if (ctx?.waitUntil) ctx.waitUntil(put.catch(() => {}));
  else await put.catch(() => {});
  stored.headers.set("x-techboto-edge-cache", "MISS");
  if (isHead) {
    return new Response(null, {
      status: stored.status,
      headers: stored.headers,
    });
  }
  return stored;
}
