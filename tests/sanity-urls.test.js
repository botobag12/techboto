import test from "node:test";
import assert from "node:assert/strict";
import {
  POST_CATEGORIES,
  blogCategoryUrl,
  blogUrl,
  formatPublishedDate,
  guideUrl,
  guidesUrl,
  postCategoryLabel,
  postUrl,
} from "../src/lib/sanity/urls.js";

test("post and guide URLs are the canonical /blog and /guides paths", () => {
  assert.equal(postUrl("my-article"), "/blog/my-article");
  assert.equal(guideUrl("choosing-a-camera"), "/guides/choosing-a-camera");
  assert.equal(blogUrl(), "/blog");
  assert.equal(guidesUrl(), "/guides");
});

test("blogCategoryUrl: category and page params, page 1 omitted", () => {
  assert.equal(blogCategoryUrl(), "/blog");
  assert.equal(blogCategoryUrl("explained"), "/blog?category=explained");
  assert.equal(blogCategoryUrl("explained", 1), "/blog?category=explained");
  assert.equal(
    blogCategoryUrl("explained", 3),
    "/blog?category=explained&page=3",
  );
  assert.equal(blogCategoryUrl(undefined, 2), "/blog?page=2");
});

test("post categories: exactly the three editorial categories", () => {
  assert.deepEqual(Object.keys(POST_CATEGORIES).sort(), [
    "buying-guides",
    "compatibility",
    "explained",
  ]);
});

test("postCategoryLabel: known categories labelled, unknown pass through", () => {
  assert.equal(postCategoryLabel("buying-guides"), "Buying guides");
  assert.equal(postCategoryLabel("explained"), "Explained");
  assert.equal(postCategoryLabel("compatibility"), "Compatibility");
  assert.equal(postCategoryLabel("something-new"), "something-new");
});

test("formatPublishedDate: en-GB long date, invalid input renders empty", () => {
  assert.equal(
    formatPublishedDate("2026-12-10T09:30:00.000Z"),
    "10 December 2026",
  );
  assert.equal(formatPublishedDate("2026-01-01"), "1 January 2026");
  assert.equal(formatPublishedDate(null), "");
  assert.equal(formatPublishedDate(undefined), "");
  assert.equal(formatPublishedDate("not-a-date"), "");
  assert.equal(formatPublishedDate(""), "");
});
