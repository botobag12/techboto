import test from "node:test";
import assert from "node:assert/strict";
import {
  isPublicEdgeCacheable,
  publicEdgeCacheKey,
  publicEdgeTtlSeconds,
  withPublicEdgeCache,
} from "../src/lib/cloudflare/public-edge-cache.js";
import {
  documentBelongsToSite,
  revalidationTargets,
  revalidatesDirectoryDatasets,
} from "../src/lib/sanity/revalidate-paths.js";

test("edge cache key strips tracking params and sorts meaningful ones", () => {
  const a = new Request("https://www.techboto.com/products?utm_source=x&brand=aqara&page=2&fbclid=y");
  const b = new Request("https://www.techboto.com/products?page=2&brand=aqara&utm_medium=z");
  assert.equal(publicEdgeCacheKey(a), publicEdgeCacheKey(b));
  assert.equal(
    publicEdgeCacheKey(a),
    "https://www.techboto.com/products?brand=aqara&page=2",
  );
});

test("RSC and HTML representations never share an edge entry", () => {
  const html = new Request("https://www.techboto.com/products/aqara-u100");
  const rsc = new Request("https://www.techboto.com/products/aqara-u100?_rsc=abc123", {
    headers: { rsc: "1" },
  });
  assert.notEqual(publicEdgeCacheKey(html), publicEdgeCacheKey(rsc));
});

test("private and authenticated requests are never edge-cached", () => {
  for (const url of [
    "https://www.techboto.com/admin/products",
    "https://www.techboto.com/auth/login",
    "https://www.techboto.com/studio",
    "https://www.techboto.com/api/revalidate/sanity",
  ]) assert.equal(isPublicEdgeCacheable(new Request(url)), false, url);
  assert.equal(isPublicEdgeCacheable(new Request("https://www.techboto.com/products", {
    headers: { cookie: "sb-xyz-auth-token=secret" },
  })), false);
  assert.equal(isPublicEdgeCacheable(new Request("https://www.techboto.com/products", {
    method: "POST",
  })), false);
  assert.equal(isPublicEdgeCacheable(new Request("https://www.techboto.com/products")), true);
});

test("catalogue detail pages get long edge TTLs, search stays short", () => {
  assert.equal(publicEdgeTtlSeconds("/products/aqara-u100"), 30 * 86400);
  assert.equal(publicEdgeTtlSeconds("/search"), 3600);
  assert.equal(publicEdgeTtlSeconds("/admin"), 0);
});

test("repeat public GET is served from edge without re-rendering", async () => {
  const store = new Map();
  globalThis.caches = {
    default: {
      async match(key) { return store.get(key)?.clone(); },
      async put(key, response) { store.set(key, response); },
    },
  };
  try {
    let renders = 0;
    const handler = async () => {
      renders += 1;
      return new Response("<html>ok</html>", {
        headers: { "content-type": "text/html" },
      });
    };
    const first = await withPublicEdgeCache(
      new Request("https://www.techboto.com/products/x?utm_source=a"), null, handler);
    const second = await withPublicEdgeCache(
      new Request("https://www.techboto.com/products/x?utm_source=b"), null, handler);
    assert.equal(renders, 1);
    assert.equal(first.headers.get("x-techboto-edge-cache"), "MISS");
    assert.equal(second.headers.get("x-techboto-edge-cache"), "HIT");
    assert.match(second.headers.get("cache-control"), /s-maxage=2592000/);
  } finally {
    delete globalThis.caches;
  }
});

test("webhook invalidation is narrow: no page-wide detail purges", () => {
  for (const doc of [
    { _type: "post", slug: { current: "x" } },
    { _type: "brandProfile", slug: "aqara" },
    { _type: "productProfile", slug: "y" },
  ]) {
    const paths = revalidationTargets(doc).map((t) => t.path);
    assert.ok(!paths.some((p) => p.includes("[slug]")), paths.join(","));
    assert.ok(paths.length <= 4, paths.join(","));
  }
  assert.deepEqual(revalidationTargets({ _type: "author" }), []);
  assert.equal(revalidatesDirectoryDatasets({ _type: "post" }), false);
  assert.equal(revalidatesDirectoryDatasets({ _type: "productProfile" }), true);
});

test("webhook ignores the other site's documents", () => {
  assert.equal(documentBelongsToSite({ siteSection: "nas-storage" }, "smart-home"), false);
  assert.equal(documentBelongsToSite({ siteSection: "nas-storage" }, "nas-storage"), true);
  assert.equal(documentBelongsToSite({}, "smart-home"), true);
  assert.equal(documentBelongsToSite({}, "nas-storage"), false);
});
