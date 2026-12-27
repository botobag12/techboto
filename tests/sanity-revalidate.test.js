import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { revalidationTargets } from "../src/lib/sanity/revalidate-paths.js";
import { withSanityWebhookGuard } from "../src/lib/cloudflare/sanity-webhook-guard.js";

test("post publish revalidates blog listing, detail, sitemap, homepage", () => {
  const paths = revalidationTargets({ _type: "post", slug: { current: "x" } }).map(t => t.path);
  for (const p of ["/", "/blog", "/blog/x", "/sitemap.xml"]) assert.ok(paths.includes(p), p);
  assert.ok(!paths.includes("/blog/[slug]"), "no page-wide purge");
  assert.ok(!paths.includes("/products"), "blog publish must not stale listings");
});
test("brand/product profiles revalidate their listings and details", () => {
  assert.ok(revalidationTargets({ _type: "brandProfile", slug: "aqara" }).some(t => t.path === "/brands/aqara"));
  assert.ok(revalidationTargets({ _type: "productProfile", slug: "y" }).some(t => t.path === "/products/y"));
});
test("webhook route requires secret env and header", () => {
  const src = readFileSync(new URL("../src/app/api/revalidate/sanity/route.js", import.meta.url), "utf8");
  assert.match(src, /SANITY_REVALIDATE_SECRET/);
  assert.match(src, /x-sanity-secret/);
  assert.match(src, /timingSafeEqual/);
});

test("edge guard rejects missing and wrong secrets without vinext dispatch", async () => {
  let calls = 0;
  const handler = async () => { calls += 1; return Response.json({ ok: true }); };
  const env = { SANITY_REVALIDATE_SECRET: "test-secret" };
  for (const headers of [{}, { "x-sanity-secret": "wrong" }, { authorization: "Bearer wrong" }]) {
    const response = await withSanityWebhookGuard(
      new Request("https://preview.example/api/revalidate/sanity", { method: "POST", headers, body: "{}" }),
      env,
      handler,
    );
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("content-length"), "35");
    assert.deepEqual(await response.json(), { ok: false, error: "unauthorized" });
  }
  assert.equal(calls, 0);
});

test("edge guard returns 503 when secret binding is unconfigured", async () => {
  const response = await withSanityWebhookGuard(
    new Request("https://preview.example/api/revalidate/sanity", { method: "POST", body: "{}" }),
    {},
    async () => { throw new Error("must not delegate"); },
  );
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { ok: false, error: "revalidation not configured" });
});

test("edge guard delegates valid secret with body untouched", async () => {
  let seenBody = "";
  const response = await withSanityWebhookGuard(
    new Request("https://preview.example/api/revalidate/sanity", {
      method: "POST",
      headers: { "x-sanity-secret": "test-secret", "content-type": "application/json" },
      body: JSON.stringify({ _type: "post", slug: { current: "x" } }),
    }),
    { SANITY_REVALIDATE_SECRET: "test-secret" },
    async (request) => {
      seenBody = await request.text();
      return Response.json({ ok: true, revalidated: ["/blog/x"] });
    },
  );
  assert.equal(response.status, 200);
  assert.match(seenBody, /"current":"x"/);
});

test("edge guard leaves GET and other paths to vinext", async () => {
  let calls = 0;
  const handler = async () => { calls += 1; return new Response(null, { status: 405 }); };
  for (const request of [
    new Request("https://preview.example/api/revalidate/sanity"),
    new Request("https://preview.example/api/compatibility/check", { method: "POST", body: "{}" }),
  ]) {
    assert.equal((await withSanityWebhookGuard(request, {}, handler)).status, 405);
  }
  assert.equal(calls, 2);
});
