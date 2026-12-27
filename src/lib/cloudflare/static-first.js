/**
 * Static-first delivery for stable public pages.
 *
 * Pre-generated HTML assets (when present under /__static/<path>.html
 * in Workers Static Assets) are served directly, without vinext,
 * Response Store or Durable Objects metadata writes. When no asset
 * exists, the request falls through to the existing edge-cache +
 * vinext path unchanged, so this layer can be rolled out route by
 * route and rolled back by removing assets / disabling the flag.
 *
 * Dynamic functionality stays in the Worker: search, compare,
 * compatibility APIs, admin, auth, studio and revalidation are
 * never static-first. RSC/prefetch representations are never
 * served static HTML. Authenticated requests are never served a
 * shared static asset.
 */

const DYNAMIC_PREFIXES = [
  "/admin", "/auth", "/studio", "/design-system", "/api",
  "/search", "/compare",
];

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
  const cookie = request.headers.get("cookie") || "";
  if (/(?:^|;\s*)sb-[^=]*auth-token/.test(cookie)) return false;
  let pathname;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return false;
  }
  if (pathname.includes(".")) return false; // files/sitemap/robots stay dynamic-owned
  if (DYNAMIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return false;
  }
  return true;
}

/**
 * Asset path for a public pathname.
 * @param {string} pathname
 * @returns {string}
 */
export function staticAssetPath(pathname) {
  const clean = pathname === "/" ? "/index" : pathname.replace(/\/$/, "");
  return `/__static${clean}.html`;
}

/**
 * Try to serve a pre-generated static asset. Returns null to fall
 * through to vinext when disabled, ineligible, missing or errored.
 * @param {Request} request
 * @param {object} env Worker bindings (ASSETS, TECHBOTO_STATIC_FIRST).
 * @returns {Promise<Response|null>}
 */
export async function tryStaticFirst(request, env) {
  if (!env?.ASSETS?.fetch) return null;
  if (env.TECHBOTO_STATIC_FIRST === "0") return null;
  if (!isStaticFirstEligible(request)) return null;
  const url = new URL(request.url);
  const assetUrl = new URL(staticAssetPath(url.pathname), url.origin);
  let asset;
  try {
    asset = await env.ASSETS.fetch(new Request(assetUrl, { method: "GET" }));
  } catch {
    return null; // asset layer failure must not break the page
  }
  if (!asset || asset.status !== 200) return null;
  const headers = new Headers(asset.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set(
    "cache-control",
    "public, max-age=60, s-maxage=2592000, stale-while-revalidate=604800",
  );
  headers.set("x-techboto-delivery", "static-asset");
  headers.delete("set-cookie");
  return new Response(request.method === "HEAD" ? null : asset.body, {
    status: 200,
    headers,
  });
}
