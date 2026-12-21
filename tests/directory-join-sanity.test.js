import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  compatibilitySummary,
  directorySitemapEntries,
  joinBrandDirectory,
  joinProductDirectory,
} from "../src/lib/directory/join.js";
import {
  buildBrandProfileQuery,
  buildDirectorySitemapQuery,
  buildProductProfileQuery,
} from "../src/lib/directory/sanity-queries.js";

test("sanity queries: detailed profiles joined by slug", () => {
  const brand = buildBrandProfileQuery("example");
  assert.match(brand.query, /_type == "brandProfile"/);
  assert.match(brand.query, /slug\.current == \$slug/);
  assert.equal(brand.params.slug, "example");
  const product = buildProductProfileQuery("example-lock");
  assert.match(product.query, /_type == "productProfile"/);
  assert.match(product.query, /brandSlug/);
  assert.match(buildDirectorySitemapQuery().query, /brandProfile/);
});

test("join brand: sanity editorial + supabase identity, indexable", () => {
  const joined = joinBrandDirectory({
    supabaseBrand: {
      slug: "example",
      name: "Example",
      description: "Catalogue description",
      website_url: "https://example.com",
    },
    sanityProfile: {
      slug: "example",
      title: "Example",
      summary: "Editorial summary",
      history: "Verified history",
      sources: [{ title: "Official", url: "https://example.com/about", official: true }],
      lastVerifiedAt: "2026-12-21",
    },
  });
  assert.equal(joined.tier, "detailed");
  assert.equal(joined.indexable, true);
  assert.equal(joined.summary, "Editorial summary");
  assert.equal(joined.href, "/brands/example");
});

test("join brand: basic listing is public, noindex, out of sitemap", () => {
  const joined = joinBrandDirectory({
    basicListing: {
      slug: "small-brand",
      name: "Small Brand",
      summary: "Source-labelled basic listing",
      status: "basic-approved",
      sources: [{ title: "Wikidata", url: "https://www.wikidata.org/wiki/Q1" }],
    },
  });
  assert.equal(joined.tier, "basic");
  assert.equal(joined.indexable, false);
  assert.equal(joined.inSitemap, false);
  assert.deepEqual(
    directorySitemapEntries([joined], "https://www.techboto.com"),
    [],
  );
});

test("join: slug mismatch and private staging never merge or leak", () => {
  assert.equal(
    joinBrandDirectory({
      supabaseBrand: { slug: "example", name: "Example" },
      sanityProfile: { slug: "other", title: "Other" },
    }),
    null,
  );
  assert.equal(
    joinProductDirectory({
      basicListing: { slug: "x", name: "X", status: "discovered" },
    }),
    null,
  );
});

test("join product: supabase facts win, compatibility unknown by default", () => {
  const joined = joinProductDirectory({
    supabaseProduct: {
      slug: "example-lock",
      name: "Example Lock",
      model: "EX-L1",
      status: "published",
      verification_status: "verified",
      price_position: "similar",
      brands: { name: "Example", slug: "example" },
    },
    sanityProfile: {
      slug: "example-lock",
      title: "Example Lock",
      brandSlug: "example",
      summary: "Editorial summary",
      ecosystems: ["matter"],
    },
    specs: [{ key: "protocols", label: "Protocols", value: ["Matter"], isVerified: true }],
  });
  assert.equal(joined.tier, "detailed");
  assert.equal(joined.pricePosition, "similar");
  assert.equal(joined.compatibility.status, "unknown");
  assert.equal(joined.compatibility.fitScore, null);
});

test("compatibility summary: evaluation passes through, missing stays unknown", () => {
  const summary = compatibilitySummary({
    applicableRules: [
      { feature_key: "protocols", feature_label: "Protocol", is_mandatory: true },
    ],
    verifiedSpecKeys: [],
  });
  assert.equal(summary.status, "unknown");
  assert.equal(summary.checkableFeatures[0].hasVerifiedSpec, false);
  assert.match(summary.recommendation, /Cannot recommend/);
});

test("migration 0019: staging private, basic approval + noindex enforced", () => {
  const sql = readFileSync(
    new URL("../supabase/migrations/0019_directory_discovery_staging.sql", import.meta.url),
    "utf8",
  );
  assert.match(sql, /directory_staging_candidates/);
  assert.match(sql, /is_indexable\s+boolean GENERATED ALWAYS AS \(false\)/);
  assert.match(sql, /approved_by IS NOT NULL AND approved_at IS NOT NULL/);
  assert.match(sql, /USING \(status = 'basic-approved'\)/);
  // No public grant on staging tables.
  assert.doesNotMatch(sql, /GRANT SELECT ON public\.directory_staging_candidates TO anon/);
  assert.doesNotMatch(sql, /GRANT SELECT ON public\.directory_external_ids TO anon/);
});

test("sanity schemas registered for no-code detailed publishing", () => {
  const config = readFileSync(
    new URL("../src/sanity/sanity.config.js", import.meta.url),
    "utf8",
  );
  assert.match(config, /brandProfile/);
  assert.match(config, /productProfile/);
});

import { joinCategories } from "../src/lib/directory/join.js";

test("categories: Sanity publish adds/overrides taxonomy with no code change", () => {
  const categories = joinCategories({
    fallbackTypes: [["smart-lock", "Locks & access", "Seed description"]],
    sanityCategories: [
      { slug: "smart-lock", title: "Smart locks", summary: "Sanity summary", sortOrder: 5 },
      { slug: "blinds-shutters", title: "Blinds & shutters", summary: "New category", sortOrder: 50 },
    ],
  });
  assert.equal(categories.length, 2);
  assert.equal(categories[0].name, "Smart locks");
  assert.equal(categories[0].source, "sanity");
  assert.equal(categories[1].slug, "blinds-shutters");
});

test("categories: seed fallback when Sanity has none", () => {
  const categories = joinCategories({
    fallbackTypes: [["smart-hub", "Controllers & hubs", "Seed"]],
    sanityCategories: [],
  });
  assert.equal(categories[0].source, "taxonomy-seed");
});
