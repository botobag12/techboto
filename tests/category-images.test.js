import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_IMAGES, categoryImage } from "../src/lib/categories/images.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("category images: one thumbnail per seeded category slug", () => {
  const slugs = [
    "photography",
    "computer-accessories",
    "nas-storage",
    "assistive-technology",
    "smart-home",
  ];
  assert.deepEqual(Object.keys(CATEGORY_IMAGES).sort(), slugs.sort());
  for (const slug of slugs) {
    const image = categoryImage(slug);
    assert.ok(image, `missing image for ${slug}`);
    assert.ok(image.src.startsWith("/images/categories/"));
    assert.ok(image.src.endsWith(".jpg"));
    assert.ok(image.alt.length > 0);
    // The file must exist in the repo (served locally, never hotlinked).
    assert.ok(
      existsSync(path.join(repoRoot, "public", image.src)),
      `missing file for ${slug}: ${image.src}`,
    );
  }
});

test("category images: unknown slugs return null", () => {
  assert.equal(categoryImage("does-not-exist"), null);
  assert.equal(categoryImage(""), null);
});
