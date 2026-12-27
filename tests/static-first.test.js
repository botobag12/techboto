import test from "node:test";
import assert from "node:assert/strict";
import {
  isStaticFirstEligible,
  staticAssetPath,
  tryStaticChunk,
  tryStaticFirst,
} from "../src/lib/cloudflare/static-first.js";
import { withPublicEdgeCache } from "../src/lib/cloudflare/public-edge-cache.js";

test("static-first only for stable public HTML routes", () => {
  for (const url of [
    "https://www.techboto.com/",
    "https://www.techboto.com/products/aqara-u100",
    "https://www.techboto.com/brands/aqara",
    "https://www.techboto.com/blog/best-smart-locks",
    "https://www.techboto.com/about",
  ]) assert.equal(isStaticFirstEligible(new Request(url)), true, url);
  for (const url of [
    "https://www.techboto.com/search?q=aqara",
    "https://www.techboto.com/compare/a-vs-b",
    "https://www.techboto.com/admin/products",
    "https://www.techboto.com/auth/login",
    "https://www.techboto.com/api/v1/health",
    "https://www.techboto.com/sitemap.xml",
    "https://www.techboto.com/robots.txt",
  ]) assert.equal(isStaticFirstEligible(new Request(url)), false, url);
  assert.equal(isStaticFirstEligible(new Request("https://www.techboto.com/products/x", {
    headers: { rsc: "1" },
  })), false);
  assert.equal(staticAssetPath("/"), "/__static/index.html");
  assert.equal(staticAssetPath("/products/x"), "/__static/products/x.html");
});

test("static asset hit serves without vinext; miss falls through", async () => {
  const env = {
    ASSETS: {
      async fetch(req) {
        if (new URL(req.url).pathname === "/__static/products/x.html") {
          return new Response("<html><title>X</title></html>", { status: 200 });
        }
        return new Response("no", { status: 404 });
      },
    },
  };
  const hit = await tryStaticFirst(new Request("https://www.techboto.com/products/x"), env);
  assert.equal(hit.status, 200);
  assert.equal(hit.headers.get("x-techboto-delivery"), "static-asset");
  assert.match(await hit.text(), /<title>X<\/title>/);
  const miss = await tryStaticFirst(new Request("https://www.techboto.com/products/y"), env);
  assert.equal(miss, null);
  const disabled = await tryStaticFirst(
    new Request("https://www.techboto.com/products/x"),
    { ...env, TECHBOTO_STATIC_FIRST: "0" },
  );
  assert.equal(disabled, null);
});

test("prefetch miss never renders through vinext", async () => {
  globalThis.caches = {
    default: {
      async match() { return undefined; },
      async put() {},
    },
  };
  try {
    let renders = 0;
    const res = await withPublicEdgeCache(
      new Request("https://www.techboto.com/products/x", {
        headers: { rsc: "1", "next-router-prefetch": "1" },
      }),
      null,
      async () => { renders += 1; return new Response("ok"); },
    );
    assert.equal(renders, 0);
    assert.equal(res.status, 204);
  } finally {
    delete globalThis.caches;
  }
});

test("static-first rejects functional query, RSC variants and auth", () => {
  for (const url of [
    "https://www.techboto.com/categories/smart-home?page=2",
    "https://www.techboto.com/brands/aqara?page=2",
    "https://www.techboto.com/products?sort=name-asc",
    "https://www.techboto.com/compatibility?device=aqara-u100",
  ]) assert.equal(isStaticFirstEligible(new Request(url)), false, url);
  // Tracking parameters do not change server HTML and may ride along.
  assert.equal(
    isStaticFirstEligible(new Request("https://www.techboto.com/products/x?utm_source=google&gclid=abc")),
    true,
  );
  for (const headers of [
    { accept: "text/x-component" },
    { "next-action": "abc" },
    { purpose: "prefetch" },
    { cookie: "sb-project-auth-token=secret" },
    { authorization: "Bearer x" },
  ]) {
    assert.equal(
      isStaticFirstEligible(new Request("https://www.techboto.com/products/x", { headers })),
      false,
      JSON.stringify(headers),
    );
  }
});

test("versioned static assets and short freshness TTL", async () => {
  assert.equal(staticAssetPath("/products/x", "2026-12-28a"), "/__static/2026-12-28a/products/x.html");
  assert.equal(staticAssetPath("/", "v1"), "/__static/v1/index.html");
  assert.equal(staticAssetPath("/products/x", "../evil"), "/__static/..evil/products/x.html");
  let fetched = "";
  const env = {
    TECHBOTO_STATIC_VERSION: "v9",
    ASSETS: {
      async fetch(req) {
        fetched = new URL(req.url).pathname;
        return new Response("<html><title>V</title></html>", { status: 200 });
      },
    },
  };
  const hit = await tryStaticFirst(new Request("https://www.techboto.com/products/x"), env);
  assert.equal(fetched, "/__static/v9/products/x.html");
  assert.match(hit.headers.get("cache-control"), /s-maxage=3600/);
  const head = await tryStaticFirst(
    new Request("https://www.techboto.com/products/x", { method: "HEAD" }), env,
  );
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
});

test("static chunks serve from assets, traversal rejected", async () => {
  const env = { ASSETS: { async fetch(req) {
    return new URL(req.url).pathname === "/__static-chunks/chunks/app.js"
      ? new Response("js", { status: 200, headers: { "content-type": "text/javascript" } })
      : new Response("no", { status: 404 });
  } } };
  const hit = await tryStaticChunk(new Request("https://www.techboto.com/__static-chunks/chunks/app.js"), env);
  assert.equal(hit.status, 200);
  assert.equal(hit.headers.get("x-techboto-delivery"), "static-chunk");
  assert.match(hit.headers.get("cache-control"), /immutable/);
  assert.equal(await tryStaticChunk(new Request("https://www.techboto.com/__static-chunks/../secret"), env), null);
  assert.equal(await tryStaticChunk(new Request("https://www.techboto.com/products/x"), env), null);
});
