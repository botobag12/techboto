/**
 * Static-first delivery for stable public pages.
 *
 * Pre-generated HTML assets (when present under /__static/<path>.html,
 * or /__static/<version>/<path>.html when TECHBOTO_STATIC_VERSION is
 * set, in Workers Static Assets) are served directly, without vinext,
 * Response Store or Durable Objects metadata writes. When no asset
 * exists, the request falls through to the existing edge-cache +
 * vinext path unchanged, so this layer can be rolled out route by
 * route and rolled back by removing assets / disabling the flag.
 *
 * Dynamic functionality stays in the Worker: search, compare,
 * compatibility APIs, admin, auth, studio and revalidation are
 * never static-first. RSC/prefetch representations are never
 * served static HTML. Authenticated requests are never served a
 * shared static asset. Requests with functional query parameters
 * (pagination, filters, sort, search) are never served the bare-path
 * asset, because that HTML would be the wrong page; only tracking
 * parameters, which do not change server-rendered content, may
 * ride along.
 */

const DYNAMIC_PREFIXES = [
  "/admin", "/auth", "/studio", "/design-system", "/api",
  "/search", "/compare",
];

/** Query parameters that never change server-rendered HTML. */
const TRACKING_PARAMS = new Set([
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "utm_id", "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "yclid",
  "mc_cid", "mc_eid", "ref", "_ga",
]);

/**
 * Whether a request may be served from a pre-generated asset.
 * @param {Request} request
 * @returns {boolean}
 */
export function isStaticFirstEligible(request) {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.headers.get("authorization")) return false;
  if (request.headers.get("rsc") === "1") return false;
  if (request.headers.get("next-router-prefetch") === "1") return false;
  if (request.headers.get("next-router-segment-prefetch")) return false;
  if (request.headers.get("next-action")) return false;
  if ((request.headers.get("purpose") || "").includes("prefetch")) return false;
  if ((request.headers.get("accept") || "").includes("text/x-component")) return false;
  const cookie = request.headers.get("cookie") || "";
  if (/(?:^|;\s*)sb-[^=;]*(?:auth-token|code-verifier)/.test(cookie)) return false;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return false;
  }
  const { pathname } = url;
  if (pathname.includes(".")) return false; // files/sitemap/robots stay dynamic-owned
  if (/%2f|%5c/i.test(pathname)) return false; // encoded separators never map to assets
  for (const key of url.searchParams.keys()) {
    if (!TRACKING_PARAMS.has(key)) return false;
  }
  if (DYNAMIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return false;
  }
  return true;
}

/**
 * Asset path for a public pathname, optionally under a version
 * segment so a publish can switch asset generations atomically by
 * changing one Worker variable instead of purging every colo.
 * @param {string} pathname
 * @param {string} [version] Sanitised version segment, if any.
 * @returns {string}
 */
export function staticAssetPath(pathname, version) {
  const clean = pathname === "/" ? "/index" : pathname.replace(/\/$/, "");
  const safeVersion = version ? String(version).replace(/[^a-zA-Z0-9._-]/g, "") : "";
  return safeVersion
    ? `/__static/${safeVersion}${clean}.html`
    : `/__static${clean}.html`;
}

/**
 * Try to serve a pre-generated static asset. Returns null to fall
 * through to vinext when disabled, ineligible, missing or errored.
 * @param {Request} request
 * @param {object} env Worker bindings (ASSETS, TECHBOTO_STATIC_FIRST,
 * TECHBOTO_STATIC_VERSION).
 * @returns {Promise<Response|null>}
 */
export async function tryStaticFirst(request, env) {
  if (!env?.ASSETS?.fetch) return null;
  if (env.TECHBOTO_STATIC_FIRST === "0") return null;
  if (!isStaticFirstEligible(request)) return null;
  const url = new URL(request.url);
  const assetUrl = new URL(
    staticAssetPath(url.pathname, env.TECHBOTO_STATIC_VERSION),
    url.origin,
  );
  let asset;
  try {
    asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
  } catch {
    return null; // asset layer failure must not break the page
  }
  if (!asset || asset.status !== 200) return null;
  const headers = new Headers(asset.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  // Short shared TTL: the asset fetch itself writes no Durable
  // Objects rows, so freshness after a publish/redeploy is bounded
  // to about an hour instead of the previous 30 days, while repeat
  // hits still avoid the Worker render path via the edge cache.
  headers.set(
    "cache-control",
    "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
  );
  headers.set("x-techboto-delivery", "static-asset");
  headers.delete("set-cookie");
  return new Response(request.method === "HEAD" ? null : asset.body, {
    status: 200,
    headers,
  });
}

/**
 * Serve a copied Next.js chunk for static-first HTML. Generation
 * rewrites /_next/static/* references to /__static-chunks/* because
 * vinext emits different chunk names and forbids public/_next.
 * @param {Request} request
 * @param {object} env Worker bindings (ASSETS).
 * @returns {Promise<Response|null>}
 */
export async function tryStaticChunk(request, env) {
  if (!env?.ASSETS?.fetch) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/__static-chunks/")) return null;
  if (/%2f|%5c|\.\./i.test(url.pathname)) return null;
  let asset;
  try {
    asset = await env.ASSETS.fetch(new Request(url, { method: "GET" }));
  } catch {
    return null;
  }
  if (!asset || asset.status !== 200) return null;
  const headers = new Headers(asset.headers);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-techboto-delivery", "static-chunk");
  headers.delete("set-cookie");
  return new Response(request.method === "HEAD" ? null : asset.body, {
    status: 200,
    headers,
  });
}
