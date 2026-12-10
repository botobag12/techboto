import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGuideBySlugQuery,
  buildGuidesQuery,
  buildPostBySlugQuery,
  buildPostCountQuery,
  buildPostsQuery,
  buildRelatedGuidesQuery,
  buildRelatedPostsQuery,
  getRelatedGuides,
  getRelatedPosts,
} from "../src/lib/sanity/queries.js";

const POST_LISTING_FIELDS = [
  "title",
  '"slug": slug.current',
  "excerpt",
  "category",
  "author",
  "publishedAt",
  "seoTitle",
  "seoDescription",
  "featuredImage",
  "relatedProductSlugs",
];

const GUIDE_LISTING_FIELDS = [
  "title",
  '"slug": slug.current',
  "excerpt",
  "categorySlug",
  "publishedAt",
  "seoTitle",
  "seoDescription",
  "featuredImage",
  "steps",
  "relatedProductSlugs",
];

test("buildPostsQuery: published posts, newest first, listing projection", () => {
  const { query, params } = buildPostsQuery({});
  assert.match(query, /_type == "post"/);
  assert.match(query, /order\(publishedAt desc\)/);
  for (const field of POST_LISTING_FIELDS) {
    assert.ok(query.includes(field), `projection missing ${field}`);
  }
  // Listing queries never fetch the body.
  assert.ok(!query.includes("body"));
  assert.equal(params.category, null);
  assert.equal(params.offset, 0);
  assert.equal(params.end, 12);
});

test("buildPostsQuery: category filter and pagination params", () => {
  const { query, params } = buildPostsQuery({
    category: "explained",
    limit: 12,
    offset: 24,
  });
  assert.match(query, /category == \$category/);
  assert.equal(params.category, "explained");
  assert.equal(params.offset, 24);
  assert.equal(params.end, 36);
});

test("buildPostCountQuery: counts with the same category filter", () => {
  const { query, params } = buildPostCountQuery({ category: "compatibility" });
  assert.match(query, /^count\(\*\[_type == "post"/);
  assert.match(query, /category == \$category/);
  assert.equal(params.category, "compatibility");
});

test("buildPostBySlugQuery: one post by slug, with body", () => {
  const { query, params } = buildPostBySlugQuery("my-article");
  assert.match(query, /slug\.current == \$slug/);
  assert.match(query, /\[0\]/);
  assert.ok(query.includes("body"));
  assert.equal(params.slug, "my-article");
});

const POST_DETAIL_FIELDS = [
  "updatedAt",
  "countryTargeting",
  "primaryKeyword",
  "secondaryKeywords",
  "searchIntent",
  "sources",
  '"relatedBlogs": relatedBlogs[]->',
  '"relatedGuides": relatedGuides[]->',
];

test("buildPostBySlugQuery: detail projection carries the §10 editorial fields", () => {
  const { query } = buildPostBySlugQuery("my-article");
  for (const field of POST_DETAIL_FIELDS) {
    assert.ok(query.includes(field), `detail projection missing ${field}`);
  }
  // Expanded related blogs carry what EditorialCard needs.
  assert.match(query, /relatedBlogs\[\]->\{\s*_id, title, "slug": slug\.current, excerpt, category\s*\}/s);
  assert.match(query, /relatedGuides\[\]->\{\s*_id, title, "slug": slug\.current, excerpt, categorySlug\s*\}/s);
});

test("buildPostsQuery: listing projection never fetches the detail-only fields", () => {
  const { query } = buildPostsQuery({});
  for (const field of POST_DETAIL_FIELDS) {
    assert.ok(!query.includes(field), `listing projection must not fetch ${field}`);
  }
});

test("buildRelatedPostsQuery: same category, excludes self, newest first", () => {
  const { query, params } = buildRelatedPostsQuery({
    slug: "this-article",
    category: "explained",
    limit: 3,
  });
  assert.match(query, /category == \$category/);
  assert.match(query, /slug\.current != \$slug/);
  assert.match(query, /order\(publishedAt desc\)/);
  assert.equal(params.slug, "this-article");
  assert.equal(params.category, "explained");
  assert.equal(params.limit, 3);
});

test("buildGuidesQuery: extended projection, newest first", () => {
  const { query, params } = buildGuidesQuery({});
  assert.match(query, /_type == "guide"/);
  assert.match(query, /order\(publishedAt desc\)/);
  for (const field of GUIDE_LISTING_FIELDS) {
    assert.ok(query.includes(field), `projection missing ${field}`);
  }
  assert.ok(!query.includes("body"));
  assert.equal(params.categorySlug, null);
});

test("buildGuidesQuery: optional categorySlug filter", () => {
  const { query, params } = buildGuidesQuery({
    categorySlug: "photography",
  });
  assert.match(query, /categorySlug == \$categorySlug/);
  assert.equal(params.categorySlug, "photography");
});

test("buildGuideBySlugQuery: one guide by slug, with body and steps", () => {
  const { query, params } = buildGuideBySlugQuery("choosing-a-camera");
  assert.match(query, /slug\.current == \$slug/);
  assert.ok(query.includes("body"));
  assert.ok(query.includes("steps"));
  assert.equal(params.slug, "choosing-a-camera");
});

const GUIDE_DETAIL_FIELDS = [
  "lastVerifiedAt",
  "targetAudience",
  "buyingConsiderations",
  "countryTargeting",
  "primaryKeyword",
  "secondaryKeywords",
  "searchIntent",
  "sources",
  '"relatedBlogs": relatedBlogs[]->',
  '"relatedGuides": relatedGuides[]->',
];

test("buildGuideBySlugQuery: detail projection carries the §10 editorial fields", () => {
  const { query } = buildGuideBySlugQuery("choosing-a-camera");
  for (const field of GUIDE_DETAIL_FIELDS) {
    assert.ok(query.includes(field), `detail projection missing ${field}`);
  }
  // Expanded related blogs/guides carry what EditorialCard needs.
  assert.match(query, /relatedBlogs\[\]->\{\s*_id, title, "slug": slug\.current, excerpt, category\s*\}/s);
  assert.match(query, /relatedGuides\[\]->\{\s*_id, title, "slug": slug\.current, excerpt, categorySlug\s*\}/s);
});

test("buildGuidesQuery: listing projection never fetches the detail-only fields", () => {
  const { query } = buildGuidesQuery({});
  for (const field of GUIDE_DETAIL_FIELDS) {
    assert.ok(!query.includes(field), `listing projection must not fetch ${field}`);
  }
});

test("buildRelatedGuidesQuery: same categorySlug, excludes self", () => {
  const { query, params } = buildRelatedGuidesQuery({
    slug: "this-guide",
    categorySlug: "nas-storage",
    limit: 3,
  });
  assert.match(query, /categorySlug == \$categorySlug/);
  assert.match(query, /slug\.current != \$slug/);
  assert.match(query, /order\(publishedAt desc\)/);
  assert.equal(params.slug, "this-guide");
  assert.equal(params.categorySlug, "nas-storage");
  assert.equal(params.limit, 3);
});

test("getRelatedPosts: no category means no related posts (no client needed)", async () => {
  assert.deepEqual(await getRelatedPosts("any-slug", undefined), []);
  assert.deepEqual(await getRelatedPosts("any-slug", ""), []);
});

test("getRelatedGuides: no categorySlug means no related guides (no client needed)", async () => {
  assert.deepEqual(await getRelatedGuides("any-slug", undefined), []);
  assert.deepEqual(await getRelatedGuides("any-slug", ""), []);
});
