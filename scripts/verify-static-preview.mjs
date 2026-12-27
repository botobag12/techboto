/**
 * Preview verification for static-first delivery. Read-only GETs
 * against a preview (or local) base URL; never defaults to
 * production. Proves, per route: status, delivery layer, SEO
 * output (title/canonical/robots/OG/H1/JSON-LD), that every
 * referenced static chunk and local image resolves, and
 * that RSC/prefetch/authenticated/dynamic requests are NOT served
 * the static asset. With --baseline, SEO fields are compared
 * against another base (e.g. current production) and any drift
 * fails the run, except intentional preview robots tightening:
 * preview must be noindex and may be stricter than baseline, but
 * must never loosen a baseline restriction.
 *
 * Usage:
 *   node scripts/verify-static-preview.mjs --base=https://<preview-host>
 *   node scripts/verify-static-preview.mjs --base=https://<preview-host> \
 *     --baseline=https://www.techboto.com \
 *     --routes=/,/products,/brands,/categories,/blog,/compatibility
 */
import { previewRobotsAcceptable } from "./preview-seo-compare.mjs";

const args = process.argv.slice(2);
const argValue = (name) => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : null;
};
const base = argValue("--base");
const baseline = argValue("--baseline");
const routes = (argValue("--routes") || "/,/products,/brands,/categories,/blog,/compatibility,/about")
  .split(",").map((s) => s.trim()).filter(Boolean);
if (!base) {
  console.error("Refusing to guess a target: pass --base=https://<preview-host> explicitly.");
  process.exit(1);
}
if (/techboto\.com$/.test(new URL(base).hostname) && !args.includes("--allow-production")) {
  console.error("Base looks like production. Preview verification only; pass --allow-production only for a deliberate read-only production check.");
  process.exit(1);
}

const pick = (html, re) => html.match(re)?.[1]?.trim() ?? null;
/**
 * @param {string} html
 * @returns {object}
 */
function seoFields(html) {
  return {
    title: pick(html, /<title>([^<]+)<\/title>/),
    canonical: pick(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/),
    robots: pick(html, /<meta[^>]+name="robots"[^>]+content="([^"]+)"/),
    ogTitle: pick(html, /<meta[^>]+property="og:title"[^>]+content="([^"]+)"/),
    h1: pick(html, /<h1[^>]*>([^<]+)</),
    jsonLd: (html.match(/application\/ld\+json/g) || []).length,
  };
}

/**
 * @param {URL} url
 * @param {object} [headers]
 * @returns {Promise<object>}
 */
async function get(url, headers = {}) {
  const res = await fetch(url, { headers, redirect: "manual" });
  const text = res.status === 200 ? await res.text() : "";
  return { res, text };
}

let failures = 0;
const fail = (msg) => { failures += 1; console.error(`FAIL ${msg}`); };

for (const route of routes) {
  const { res, text } = await get(new URL(route, base));
  const delivery = res.headers.get("x-techboto-delivery") || "(vinext/edge)";
  console.log(`${route} -> ${res.status} delivery=${delivery} bytes=${text.length}`);
  if (res.status !== 200) { fail(`${route} status ${res.status}`); continue; }
  const seo = seoFields(text);
  for (const field of ["title", "h1"]) {
    if (!seo[field]) fail(`${route} missing ${field}`);
  }
  // Canonical is required on indexable pages; noindex tools
  // (compatibility checker) legitimately omit it.
  if (!seo.canonical && !(seo.robots || "").includes("noindex")) {
    fail(`${route} missing canonical`);
  }
  // Every referenced chunk / local image must resolve on this host:
  // this is the CSS/JS chunk-path and image-loading proof.
  const refs = [...new Set(
    [...text.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)].map((m) => m[1])
      .filter((r) => r.startsWith("/__static-chunks/") || /\.(?:png|jpe?g|webp|avif|svg|css|js)$/i.test(r)),
  )];
  for (const ref of refs) {
    const head = await fetch(new URL(ref, base), { method: "HEAD", redirect: "manual" });
    if (head.status !== 200) fail(`${route} asset ${ref} -> ${head.status}`);
  }
  console.log(`  seo=${JSON.stringify(seo)} assetsChecked=${refs.length}`);
  if (baseline) {
    const other = await get(new URL(route, baseline));
    const otherSeo = seoFields(other.text);
    for (const field of Object.keys(seo)) {
      if (field === "robots") {
        // Intentional preview protection: noindex/nofollow on a
        // preview host is stricter than production index/follow
        // (or noindex/follow tools) and is not SEO drift. Any
        // loosening of baseline restrictions still fails.
        if (!previewRobotsAcceptable(seo.robots, otherSeo.robots)) {
          fail(`${route} SEO drift robots: preview=${seo.robots} baseline=${otherSeo.robots}`);
        }
        continue;
      }
      // Canonical/OG may legitimately carry the host; compare paths.
      const norm = (v) => (typeof v === "string" ? v.replace(/^https?:\/\/[^/]+/, "") : v);
      if (norm(seo[field]) !== norm(otherSeo[field])) {
        fail(`${route} SEO drift ${field}: preview=${seo[field]} baseline=${otherSeo[field]}`);
      }
    }
  }
}

// Dynamic representations must never receive the static asset.
const dynamicChecks = [
  { name: "RSC", url: routes[0], headers: { rsc: "1" } },
  { name: "prefetch", url: routes[0], headers: { rsc: "1", "next-router-prefetch": "1" } },
  { name: "authenticated", url: routes[0], headers: { cookie: "sb-test-auth-token=x" } },
  { name: "functional query", url: "/categories/smart-home?page=2", headers: {} },
  { name: "search", url: "/search?q=aqara", headers: {} },
  { name: "api", url: "/api/v1/health", headers: {} },
];
for (const check of dynamicChecks) {
  const { res } = await get(new URL(check.url, base), check.headers);
  const delivery = res.headers.get("x-techboto-delivery");
  console.log(`dynamic ${check.name} ${check.url} -> ${res.status} delivery=${delivery || "(vinext/edge)"}`);
  if (delivery === "static-asset") fail(`dynamic ${check.name} was served static asset`);
}

// Missing page must be a genuine 404, not a static false-200.
const missing = await get(new URL("/products/definitely-not-a-real-product-xyz", base));
console.log(`missing product -> ${missing.res.status}`);
if (missing.res.status !== 404) fail(`missing product status ${missing.res.status}, expected 404`);

console.log(failures ? `\n${failures} failure(s)` : "\nAll preview checks passed");
process.exit(failures ? 1 : 0);
