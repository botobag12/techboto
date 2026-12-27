import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { previewRobotsAcceptable } from "../scripts/preview-seo-compare.mjs";

test("preview robots tightening is not SEO drift", () => {
  // Owner preview output 2026-12-27: every static route served
  // noindex,nofollow against production index,follow (and the
  // compatibility tool's noindex,follow). All must pass.
  assert.equal(previewRobotsAcceptable("noindex, nofollow", "index, follow"), true);
  assert.equal(previewRobotsAcceptable("noindex, nofollow", "noindex, follow"), true);
  assert.equal(previewRobotsAcceptable("noindex, nofollow", "noindex, nofollow"), true);
  assert.equal(previewRobotsAcceptable("none", "index, follow"), true);
  assert.equal(previewRobotsAcceptable("noindex, nofollow, nosnippet", "index, follow, nosnippet"), true);
});

test("preview robots loosening still fails", () => {
  assert.equal(previewRobotsAcceptable("index, follow", "index, follow"), false);
  assert.equal(previewRobotsAcceptable("index, nofollow", "noindex, follow"), false);
  assert.equal(previewRobotsAcceptable("noindex, follow", "noindex, nofollow"), false);
  assert.equal(previewRobotsAcceptable("noindex, nofollow", "noindex, nofollow, nosnippet"), false);
  assert.equal(previewRobotsAcceptable(null, "index, follow"), false);
  assert.equal(previewRobotsAcceptable("", "noindex, follow"), false);
});

test("verifier uses robots tightening rule, other SEO fields exact", async () => {
  const script = await readFile(
    new URL("../scripts/verify-static-preview.mjs", import.meta.url),
    "utf8",
  );
  assert.match(script, /previewRobotsAcceptable\(seo\.robots, otherSeo\.robots\)/);
  assert.match(script, /SEO drift \$\{field\}/);
});
