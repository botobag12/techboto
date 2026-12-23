import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  applyPreviewIndexingProtection,
  getRequestHost,
  isProductionHost,
  normalizeHost,
  robotsRouteForHost,
  robotsTxtForHost,
  shouldNoindexHost,
} from "../src/lib/seo/indexing.js";

test("only www and apex are production hosts", () => {
  assert.equal(isProductionHost("www.techboto.com"), true);
  assert.equal(isProductionHost("techboto.com:443"), true);
  assert.equal(isProductionHost("WWW.TECHBOTO.COM."), true);
  assert.equal(shouldNoindexHost("techboto-pilot.botobag47.workers.dev"), true);
  assert.equal(shouldNoindexHost("localhost:3001"), true);
  assert.equal(shouldNoindexHost("127.0.0.1:3000"), true);
  assert.equal(shouldNoindexHost("[::1]:3000"), true);
  assert.equal(shouldNoindexHost("staging.example.com"), true);
  assert.equal(shouldNoindexHost(""), true);
});

test("host normalisation and forwarded host handling", () => {
  assert.equal(normalizeHost("Example.COM:8443"), "example.com");
  assert.equal(
    getRequestHost(
      new Headers({
        host: "www.techboto.com",
        "x-forwarded-host": "techboto-pilot.botobag47.workers.dev",
      }),
    ),
    "techboto-pilot.botobag47.workers.dev",
  );
});

test("preview robots disallows all; production robots unchanged", () => {
  assert.deepEqual(robotsRouteForHost("x.workers.dev"), {
    rules: { userAgent: "*", disallow: "/" },
  });
  assert.deepEqual(robotsRouteForHost("www.techboto.com"), {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/design-system", "/studio"],
    },
    sitemap: "https://www.techboto.com/sitemap.xml",
  });
  assert.match(robotsTxtForHost("localhost:3001"), /Disallow: \//);
  assert.doesNotMatch(robotsTxtForHost("localhost:3001"), /Sitemap:/);
  assert.match(
    robotsTxtForHost("techboto.com"),
    /Sitemap: https:\/\/www\.techboto\.com\/sitemap\.xml/,
  );
});

test("production response is returned untouched", async () => {
  const response = new Response("<html><head></head></html>", {
    headers: { "content-type": "text/html" },
  });
  const result = applyPreviewIndexingProtection(
    response,
    "www.techboto.com",
    () => {
      throw new Error("rewriter must not run for production");
    },
  );
  assert.equal(result, response);
  assert.equal(result.headers.get("x-robots-tag"), null);
});

test("preview HTML gets header and rewritten robots meta", async () => {
  const calls = [];
  const fakeRewriter = () => ({
    on(selector, handlers) {
      calls.push({ selector, handlers });
      return this;
    },
    transform(response) {
      // Simulate HTMLRewriter invoking the meta handler.
      const element = {
        attrs: {},
        setAttribute(name, value) {
          this.attrs[name] = value;
        },
      };
      calls[0].handlers.element(element);
      assert.equal(element.attrs.content, "noindex, nofollow");
      return response;
    },
  });
  const response = new Response(
    '<html><head><meta name="robots" content="index, follow"></head></html>',
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-length": "999",
        etag: '"abc"',
        "cache-control": "public, s-maxage=86400",
      },
    },
  );
  const result = applyPreviewIndexingProtection(
    response,
    "techboto-pilot.botobag47.workers.dev",
    fakeRewriter,
  );
  assert.equal(result.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(result.headers.get("content-length"), null);
  assert.equal(result.headers.get("etag"), null);
  assert.equal(
    result.headers.get("cache-control"),
    "public, s-maxage=86400",
  );
});

test("preview non-HTML gets header without body rewrite", async () => {
  const response = new Response('{"ok":true}', {
    headers: { "content-type": "application/json" },
  });
  const result = applyPreviewIndexingProtection(response, "localhost:3001");
  assert.equal(result.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(await result.text(), '{"ok":true}');
});

test("proxy keeps auth scoped and worker wraps vinext handler", async () => {
  const [proxy, worker, config, robots] = await Promise.all([
    readFile(new URL("../src/proxy.js", import.meta.url), "utf8"),
    readFile(new URL("../src/cloudflare-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../cloudflare.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../src/app/robots.js", import.meta.url), "utf8"),
  ]);
  assert.match(proxy, /isAuthRoute\(request\.nextUrl\.pathname\)/);
  assert.match(proxy, /x-robots-tag/);
  assert.doesNotMatch(proxy, /headers\.set\("cache-control"/);
  assert.match(worker, /vinext\/server\/fetch-handler/);
  assert.match(worker, /applyPreviewIndexingProtection/);
  assert.match(config, /entrypoint: "\.\/src\/cloudflare-worker\.js"/);
  assert.match(robots, /dynamic = "force-dynamic"/);
});
