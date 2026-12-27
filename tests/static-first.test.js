import test from "node:test";
import assert from "node:assert/strict";
import {
  isStaticFirstEligible,
  staticAssetPath,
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
