import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getSiteConfig, resolveSiteKey } from "../src/lib/site-config.js";
import { canonicalRedirectForUrl, isProductionHost, NAS_BLOG_REDIRECTS, shouldNoindexHost } from "../src/lib/seo/indexing.js";
import { siteSectionPredicate } from "../src/lib/directory/sanity-queries.js";
import { isMissingSiteKeyError, listBasicListings } from "../src/lib/admin/directory.js";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("site config defaults Smart Home and selects NAS explicitly", () => {
  assert.equal(resolveSiteKey(undefined), "smart-home");
  assert.equal(resolveSiteKey("anything"), "smart-home");
  assert.equal(resolveSiteKey("nas-storage"), "nas-storage");
  const smart = getSiteConfig("smart-home");
  const nas = getSiteConfig("nas-storage");
  assert.equal(smart.canonicalUrl, "https://www.techboto.com");
  assert.equal(smart.workerName, "techboto-pilot");
  assert.equal(nas.canonicalUrl, "https://nas.techboto.com");
  assert.equal(nas.workerName, "techboto-nas");
  assert.equal(nas.cacheBucket, "techboto-nas-response-store-cache-bodies");
  assert.notEqual(nas.cachePrefix, smart.cachePrefix);
  assert.equal(nas.types.length, 10);
});

test("preview hosts noindex and production hosts are site-specific", () => {
  assert.equal(isProductionHost("www.techboto.com", "smart-home"), true);
  assert.equal(isProductionHost("nas.techboto.com", "smart-home"), false);
  assert.equal(isProductionHost("nas.techboto.com", "nas-storage"), true);
  assert.equal(isProductionHost("www.techboto.com", "nas-storage"), false);
  assert.equal(shouldNoindexHost("techboto-nas.example.workers.dev", "nas-storage"), true);
  assert.equal(shouldNoindexHost("localhost:3000", "nas-storage"), true);
});

test("Sanity directory gate preserves Smart legacy and requires explicit NAS", () => {
  assert.match(siteSectionPredicate("smart-home"), /!defined\(siteSection\)/);
  assert.equal(siteSectionPredicate("nas-storage"), 'siteSection == "nas-storage"');
});

test("blog gate and Cloudflare config are site selected with secret declarations only", async () => {
  const [blog, cloudflare, sitemap] = await Promise.all([
    read("src/lib/sanity/blog.js"),
    read("cloudflare.config.ts"),
    read("src/app/sitemap.js"),
  ]);
  assert.match(blog, /siteSection == "\$\{SITE\.key\}"/);
  assert.match(cloudflare, /techboto-nas-response-store-cache-bodies/);
  assert.match(cloudflare, /NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings\.secret\(\)/);
  assert.match(cloudflare, /SUPABASE_SERVICE_ROLE_KEY: bindings\.secret\(\)/);
  assert.match(cloudflare, /SANITY_REVALIDATE_SECRET: bindings\.secret\(\)/);
  assert.match(sitemap, /NAS_SEED_PRODUCTS/);
  assert.match(sitemap, /NAS_SEED_BRANDS/);
});

test("admin NAS basic queue is unavailable rather than leaking legacy rows when site_key is absent", async () => {
  const chain = {
    select: () => chain,
    eq: () => chain,
    order: () => chain,
    limit: () => chain,
    then: (resolve) => resolve({ data: null, error: { code: "42703", message: "column site_key does not exist" } }),
  };
  const client = { from: () => chain };
  assert.equal(isMissingSiteKeyError({ code: "42703", message: "column site_key does not exist" }), true);
  const result = await listBasicListings(client, { siteKey: "nas-storage" });
  assert.equal(result.available, false);
  assert.equal(result.siteKeyUnavailable, true);
  assert.deepEqual(result.listings, []);
});


test("www NAS redirects to the canonical NAS host", () => {
  assert.equal(
    canonicalRedirectForUrl("https://www.nas.techboto.com/products?brand=synology"),
    "https://nas.techboto.com/products?brand=synology",
  );
  assert.equal(canonicalRedirectForUrl("https://nas.techboto.com/products"), null);
  assert.equal(canonicalRedirectForUrl("https://www.techboto.com/products"), null);
});

test("NAS blog URLs on the Smart Home host redirect to the NAS host", () => {
  for (const [slug, target] of NAS_BLOG_REDIRECTS) {
    assert.equal(
      canonicalRedirectForUrl(`https://www.techboto.com/blog/${slug}`),
      `https://nas.techboto.com/blog/${target}`,
      slug,
    );
    // Already canonical on the NAS host: never loop.
    assert.equal(canonicalRedirectForUrl(`https://nas.techboto.com/blog/${target}`), null);
  }
  assert.equal(
    canonicalRedirectForUrl("https://www.techboto.com/blog/what-is-nas/"),
    "https://nas.techboto.com/blog/what-is-nas",
  );
  assert.equal(
    canonicalRedirectForUrl("https://techboto.com/blog/hdd-vs-ssd-for-nas?utm_source=x"),
    "https://nas.techboto.com/blog/hdd-vs-ssd-for-nas?utm_source=x",
  );
  // Smart Home articles and other routes stay untouched.
  assert.equal(canonicalRedirectForUrl("https://www.techboto.com/blog/what-is-usb-power-delivery"), null);
  assert.equal(canonicalRedirectForUrl("https://www.techboto.com/blog"), null);
  assert.equal(canonicalRedirectForUrl("https://www.techboto.com/products"), null);
});
