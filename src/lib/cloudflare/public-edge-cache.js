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
 * key and from the request handed to vinext.
 */
const MEANINGFUL_PARAMS = new Set([
  "q", "page", "perPage", "type", "sort", "brand", "protocol",
  "ecosystem", "price", "availability", "tier", "limit", "offset",
  "slug", "view", "includeBasic",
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
  if (pathname === "/search") return new Set(["q", "page"]);
  if (/^\/categories\/[^/]+$/.test(pathname)) return new Set(["type", "sort", "page"]);
  if (/^\/brands\/[^/]+$/.test(pathname) && !pathname.startsWith("/brands/basic/")) {
    return new Set(["page"]);
  }
  return new Set();
}

/**
 * Scanner paths that must never reach vinext (WordPress/PHP probes
 * etc.): each such render costs Worker CPU and can mint cache
 * entries / Durable Object rows for content that does not exist.
 * @param {string} pathname
 * @returns {boolean}
 */
export function isScannerPath(pathname) {
  return (
    /\.(?:php|asp|aspx|jsp|cgi|sql|zip|bak|log|yml|yaml|ini|conf)$/i.test(pathname) ||
    pathname.startsWith("/wp-") ||
    pathname === "/xmlrpc.php" ||
    pathname.startsWith("/.env") ||
    pathname.startsWith("/.git") ||
    pathname.startsWith("/.svn") ||
    pathname.startsWith("/.aws") ||
    pathname.startsWith("/vendor/") ||
    pathname.startsWith("/cgi-bin/") ||
    pathname.startsWith("/actuator") ||
    pathname === "/phpmyadmin" ||
    pathname.startsWith("/phpmyadmin/")
  );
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
  // Edge TTL strictly shorter than ISR/data safety TTL (detail
  // 90d, listings/data 30d) so an edge refill normally hits a
  // fresh Response Store entry instead of forcing regeneration
  // writes. Publishing invisibility at the edge is bounded by
  // these TTLs because webhook invalidation cannot purge every
  // colo; static-first assets are the long-term freshness path.
  if (pathname.startsWith("/compare/")) return DAY;
  if (pathname.startsWith("/api/")) return DAY;
  if (pathname === "/sitemap.xml" || pathname === "/robots.txt") return DAY;
  if (
    pathname.startsWith("/products/") ||
    pathname.startsWith("/brands/") ||
    pathname.startsWith("/categories/") ||
    pathname.startsWith("/blog/")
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
  const paramlessApi =
    /^\/api\/v1\/(health|categories)$/.test(url.pathname) ||
    /^\/api\/v1\/directory\/(health|categories)$/.test(url.pathname) ||
    /^\/api\/v1\/directory\/(brands|products)\/[^/]+$/.test(url.pathname) ||
    /^\/api\/products\/[^/]+\/specifications$/.test(url.pathname);
  const allowed = paramlessApi
    ? new Set()
    : url.pathname.startsWith("/api/")
      ? MEANINGFUL_PARAMS
      : pageParamsFor(url.pathname);
  const kept = [];
  const seen = new Set();
  for (const [name, rawValue] of url.searchParams) {
    if (name.startsWith("utm_") || TRACKING_PARAMS.has(name)) continue;
    if (!allowed.has(name) || seen.has(name)) continue;
    seen.add(name);
    let value = rawValue.slice(0, 200);
    // Normalise values the server treats as defaults/invalid, so
    // junk variants cannot mint unbounded cache entries.
    if (name === "page") {
      const page = Number.parseInt(value, 10);
      if (!Number.isInteger(page) || page <= 1) continue;
      value = String(Math.min(page, 1000));
    }
    if (name === "sort" && !["name-asc", "name-desc"].includes(value)) continue;
    if (name === "type" && !/^[a-z0-9-]{1,80}$/.test(value)) continue;
    if (value === "") continue;
    kept.push([name, value]);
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
  if (segmentPrefetch) {
    params.set(
      "__tb_segment",
      /^[A-Za-z0-9/_-]{1,100}$/.test(segmentPrefetch) ? segmentPrefetch : "invalid",
    );
  }
  const query = params.toString();
  return `${url.origin}${url.pathname}${query ? `?${query}` : ""}`;
}

/**
 * Render one canonical request and store cacheable responses.
 * @param {string} key Canonical cache key.
 * @param {Request} request Original request (headers/pathname).
 * @param {object|undefined} ctx Worker execution context.
 * @param {(request: Request) => Promise<Response>} handler
 * @returns {Promise<Response>} Master response; callers clone it.
 */
async function renderAndStore(key, request, ctx, handler) {
  // Render as GET even for HEAD so the stored entry serves both.
  const canonical = new Request(key, {
    method: "GET",
    headers: request.headers,
    signal: request.signal,
  });
  const response = await handler(canonical);
  if (response.headers.has("set-cookie")) return response;
  const originCache = (response.headers.get("cache-control") || "").toLowerCase();
  if (originCache.includes("no-store") || originCache.includes("private")) {
    return response; // respect origin policy; never edge-store
  }
  // Short negative cache: scanner/bot walks over nonexistent slugs
  // otherwise re-render a 404 through vinext in every colo. 600s
  // bounds the risk of masking a just-published page.
  const isNegative = response.status === 404 || response.status === 410;
  if (response.status !== 200 && !isNegative) return response;
  let ttl = isNegative
    ? 600
    : publicEdgeTtlSeconds(new URL(request.url).pathname);
  const originSMaxAge = /s-maxage=(\d+)/.exec(originCache);
  if (originSMaxAge) ttl = Math.min(ttl, Number(originSMaxAge[1]));
  const stored = new Response(response.body, response);
  stored.headers.set(
    "cache-control",
    isNegative
      ? `public, max-age=0, s-maxage=${ttl}`
      : `public, max-age=60, s-maxage=${ttl}, stale-while-revalidate=${7 * DAY}`,
  );
  stored.headers.delete("set-cookie");
  stored.headers.set("x-techboto-edge-cache", "MISS");
  const put = caches.default.put(key, stored.clone());
  if (ctx?.waitUntil) ctx.waitUntil(put.catch(() => {}));
  else await put.catch(() => {});
  return stored;
}

/**
 * Serve a public GET from the edge cache when possible; otherwise
 * render through the handler with a canonicalised URL (so vinext's
 * own cache key is canonical too), and store the response at the edge. Non-cacheable requests pass
 * through untouched.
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
  const isHead = request.method === "HEAD";
  let cached;
  try {
    cached = await caches.default.match(key);
  } catch {
    cached = undefined; // edge cache failure must not 500 the page
  }
  if (cached) {
    const hit = new Response(isHead ? null : cached.body, cached);
    hit.headers.set("x-techboto-edge-cache", "HIT");
    return hit;
  }
  // No single-flight sharing across requests: Cloudflare forbids
  // performing I/O on behalf of a different request, so a shared
  // render promise/body can itself throw uncaught errors. Per-colo
  // edge entries + Tiered Cache are the safe deduplication layers.
  // Prefetch must never mint a Response Store entry for an
  // unvisited page. Edge hits above still serve; a miss returns
  // 204 and Next.js fetches normally on actual navigation.
  if (request.headers.get("next-router-prefetch") === "1" ||
      request.headers.get("next-router-segment-prefetch")) {
    return new Response(null, {
      status: 204,
      headers: { "cache-control": "no-store", "x-techboto-edge-cache": "PREFETCH-SKIP" },
    });
  }
  const master = await renderAndStore(key, request, ctx, handler);
  if (isHead) {
    return new Response(null, {
      status: master.status,
      headers: master.headers,
    });
  }
  return master.clone();
}
