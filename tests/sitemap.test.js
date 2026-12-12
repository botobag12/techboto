import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { parseLastModified, sitemapEntry } from "../src/lib/seo/sitemap.js";
import { buildSitemapEntriesQuery } from "../src/lib/sanity/queries.js";

test("sitemapEntry keeps a real modification date", () => {
  const entry = sitemapEntry(
    "https://www.techboto.com/products/example",
    "2026-12-10T08:30:00.000Z",
  );
  assert.equal(entry.url, "https://www.techboto.com/products/example");
  assert.equal(entry.lastModified.toISOString(), "2026-12-10T08:30:00.000Z");
});

test("sitemapEntry omits lastModified when no date is known", () => {
  for (const value of [undefined, null, "", "not-a-date"]) {
    const entry = sitemapEntry("https://www.techboto.com/about", value);
    assert.deepEqual(entry, { url: "https://www.techboto.com/about" });
  }
});

test("parseLastModified rejects invalid dates", () => {
  assert.equal(parseLastModified("2026-13-40"), null);
  assert.equal(parseLastModified(null), null);
});

test("buildSitemapEntriesQuery fetches slugs with real change dates only", () => {
  const { query } = buildSitemapEntriesQuery();
  assert.match(query, /"posts": \*\[_type == "post"\]/);
  assert.match(query, /"guides": \*\[_type == "guide"\]/);
  assert.ok(query.includes("publishedAt, updatedAt"));
  assert.ok(!query.includes("body"));
});

test("the sitemap never stamps entries with the generation time", async () => {
  const source = await readFile(
    new URL("../src/app/sitemap.js", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(source, /lastModified:\s*now/);
  assert.doesNotMatch(source, /const now = new Date\(\)/);
});
