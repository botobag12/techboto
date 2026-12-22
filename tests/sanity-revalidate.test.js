import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { revalidationTargets } from "../src/lib/sanity/revalidate-paths.js";

test("post publish revalidates blog listing, detail, sitemap, homepage", () => {
  const paths = revalidationTargets({ _type: "post", slug: { current: "x" } }).map(t => t.path);
  for (const p of ["/", "/blog", "/blog/[slug]", "/blog/x", "/sitemap.xml", "/brands", "/products"]) assert.ok(paths.includes(p), p);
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
