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
  BACKEND_ONLY_PROFILE_FIELDS,
  buildBrandProfileQuery,
  buildBrandProfilesQuery,
  buildCategoriesQuery,
  buildCategoryQuery,
  buildDirectorySitemapQuery,
  buildProductProfileQuery,
  buildProductProfilesQuery,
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

test("sanity queries: deep editorial fields projected, backend-only never", () => {
  const queries = [
    buildBrandProfileQuery("example").query,
    buildBrandProfilesQuery().query,
    buildProductProfileQuery("example-lock").query,
    buildProductProfilesQuery().query,
    buildCategoriesQuery().query,
    buildCategoryQuery("smart-lock").query,
    buildDirectorySitemapQuery().query,
  ];
  for (const query of queries) {
    for (const field of BACKEND_ONLY_PROFILE_FIELDS) {
      assert.doesNotMatch(query, new RegExp(`\\b${field}\\b`), field);
    }
  }
  const [brand, , product, , categories] = queries;
  for (const field of [
    "verdict", "strengths", "considerations", "faqs", "supportAndWarranty",
    "featuredImageProvenance", "verificationStatus", "listingTier",
    "legalName", "aliases", "parentBrandSlug", "logo", "logoProvenance",
    "relatedBrandSlugs", "relatedGuideSlugs",
  ]) {
    assert.match(brand, new RegExp(`\\b${field}\\b`), `brand ${field}`);
  }
  for (const field of [
    "modelNumber", "manufacturerPartNumber", "gtin", "productLine",
    "generation", "releaseYear", "setupRequirements",
    "alternativeProductSlugs", "relatedProductSlugs",
  ]) {
    assert.match(product, new RegExp(`\\b${field}\\b`), `product ${field}`);
  }
  for (const field of ["aliases", "productTypeSlugs", "iconName", "relatedCategorySlugs"]) {
    assert.match(categories, new RegExp(`\\b${field}\\b`), `category ${field}`);
  }
});

test("join brand: deep editorial profile flows, backend fields never leak", () => {
  const joined = joinBrandDirectory({
    sanityProfile: {
      slug: "example",
      title: "Example",
      summary: "Editorial summary",
      legalName: "Example Ltd",
      aliases: ["Example Home", "Example Home", " "],
      parentBrandSlug: "parent-co",
      brandType: "manufacturer-platform",
      headquartersCountry: "GB",
      productTypeSlugs: ["smart-lock", "smart-lock", "Not A Slug"],
      verdict: {
        stance: "recommended-with-conditions",
        headline: "Our pick for Matter-first homes",
        summary: "Evidence in brief",
        recommendation: "We would choose Example where Matter matters.",
        bestFor: ["Matter homes"],
        notFor: ["Z-Wave-only homes"],
      },
      strengths: ["Official Matter support"],
      considerations: ["Regional variants differ"],
      faqs: [
        { question: "Does it need a hub?", answer: "For Matter, yes." },
        { question: "Incomplete row" },
      ],
      supportAndWarranty: {
        supportSummary: "Official help centre",
        supportChannels: ["help-centre", "carrier-pigeon"],
        warrantyYears: 2,
        warrantyRegions: ["gb", "US", "GB"],
      },
      logo: { asset: { _ref: "image-logo" }, alt: "Example logo" },
      logoProvenance: {
        sourceName: "Example press kit",
        licence: "Press kit terms",
        commercialUseAllowed: true,
        isAiGenerated: false,
      },
      relatedBrandSlugs: ["rival", "example", "rival"],
      relatedProductSlugs: ["example-lock"],
      verificationStatus: "verified",
      lastVerifiedAt: "2026-12-21",
      // Backend-only planning data must never reach join output.
      workflowStatus: "owner-review",
      targetMarkets: ["uk"],
      internalNotes: "Do not publish yet",
      // Editorial intent cannot downgrade a published profile.
      listingTier: "basic",
    },
  });
  assert.equal(joined.tier, "detailed");
  assert.equal(joined.listingTier, "detailed");
  assert.equal(joined.editorialListingTier, "basic");
  assert.equal(joined.indexable, true);
  assert.equal(joined.identity.legalName, "Example Ltd");
  assert.deepEqual(joined.aliases, ["Example Home"]);
  assert.deepEqual(joined.productTypeSlugs, ["smart-lock"]);
  assert.equal(joined.verdict.stance, "recommended-with-conditions");
  assert.deepEqual(joined.strengths, ["Official Matter support"]);
  assert.deepEqual(joined.considerations, ["Regional variants differ"]);
  assert.deepEqual(joined.faqs, [
    { question: "Does it need a hub?", answer: "For Matter, yes." },
  ]);
  assert.deepEqual(joined.supportAndWarranty.supportChannels, ["help-centre"]);
  assert.deepEqual(joined.supportAndWarranty.warrantyRegions, ["GB", "US"]);
  assert.equal(joined.logo.displayAllowed, true);
  assert.equal(joined.logo.image.asset._ref, "image-logo");
  assert.deepEqual(joined.relatedBrandSlugs, ["rival"]);
  assert.deepEqual(joined.relatedProductSlugs, ["example-lock"]);
  assert.equal(joined.verificationStatus, "verified");
  assert.deepEqual(joined.editorialVerification, {
    status: "verified",
    lastVerifiedAt: "2026-12-21",
  });
  for (const field of BACKEND_ONLY_PROFILE_FIELDS) {
    assert.equal(field in joined, false, field);
  }
  assert.doesNotMatch(JSON.stringify(joined), /targetMarkets|owner-review/);
});

test("join brand: unconfirmed or AI logo withheld, provenance still shown", () => {
  for (const logoProvenance of [
    { sourceName: "Discovery source", commercialUseAllowed: false },
    { sourceName: "Generated", commercialUseAllowed: true, isAiGenerated: true },
    null,
  ]) {
    const joined = joinBrandDirectory({
      sanityProfile: {
        slug: "example",
        title: "Example",
        summary: "Summary",
        logo: { asset: { _ref: "image-logo" }, alt: "Example logo" },
        logoProvenance,
      },
    });
    assert.equal(joined.logo.displayAllowed, false);
    assert.equal(joined.logo.image, null);
  }
});

test("join: legacy profile without deep fields gets empty defaults", () => {
  const joined = joinBrandDirectory({
    sanityProfile: { slug: "example", title: "Example", summary: "Old summary" },
  });
  assert.equal(joined.verdict, null);
  assert.deepEqual(joined.strengths, []);
  assert.deepEqual(joined.faqs, []);
  assert.equal(joined.supportAndWarranty, null);
  assert.equal(joined.featuredImage, null);
  assert.equal(joined.logo, null);
  assert.deepEqual(joined.relatedBrandSlugs, []);
  assert.equal(joined.editorialListingTier, null);
  assert.deepEqual(joined.editorialVerification, {
    status: null,
    lastVerifiedAt: null,
  });

  // A legacy featured image (no provenance recorded yet) reports
  // displayAllowed null — unknown, not silently unlicensed.
  const legacy = joinBrandDirectory({
    sanityProfile: {
      slug: "example",
      title: "Example",
      summary: "Old summary",
      featuredImage: { asset: { _ref: "image-hero" } },
    },
  });
  assert.equal(legacy.featuredImage.displayAllowed, null);
  assert.equal(legacy.featuredImage.asset._ref, "image-hero");

  // Recorded provenance without confirmed commercial use blocks
  // display, and an AI image is labelled illustrative.
  const recorded = joinBrandDirectory({
    sanityProfile: {
      slug: "example",
      title: "Example",
      summary: "Summary",
      featuredImage: { asset: { _ref: "image-hero" }, alt: "Illustrative hallway" },
      featuredImageProvenance: { isAiGenerated: true, commercialUseAllowed: false },
    },
  });
  assert.equal(recorded.featuredImage.displayAllowed, false);
  assert.equal(recorded.featuredImage.isIllustrative, true);
  assert.match(recorded.featuredImage.illustrativeLabel, /not a product photograph/);
});

test("join product: supabase model/verification win, editorial rides separately", () => {
  const joined = joinProductDirectory({
    supabaseProduct: {
      slug: "example-lock",
      name: "Example Lock",
      model: "EX-L1",
      status: "published",
      verification_status: "verified",
      brands: { name: "Example", slug: "example" },
    },
    sanityProfile: {
      slug: "example-lock",
      title: "Example Lock",
      brandSlug: "example",
      productTypeSlug: "smart-lock",
      modelNumber: "STALE-MODEL",
      manufacturerPartNumber: "EXL1-GB",
      gtin: "5060000000000",
      productLine: "Example Access",
      generation: "2nd generation",
      releaseYear: 2026,
      summary: "Editorial summary",
      verdict: { stance: "recommended", headline: "Our pick" },
      setupRequirements: ["Matter hub"],
      alternativeProductSlugs: ["rival-lock", "example-lock"],
      verificationStatus: "disputed",
      lastVerifiedAt: "2026-12-21",
      targetMarkets: ["us"],
    },
  });
  assert.equal(joined.model, "EX-L1");
  assert.equal(joined.identity.modelNumber, "EX-L1");
  assert.equal(joined.identity.manufacturerPartNumber, "EXL1-GB");
  assert.equal(joined.identity.releaseYear, 2026);
  assert.equal(joined.verificationStatus, "verified");
  assert.deepEqual(joined.editorialVerification, {
    status: "disputed",
    lastVerifiedAt: "2026-12-21",
  });
  assert.equal(joined.verdict.stance, "recommended");
  assert.deepEqual(joined.setupRequirements, ["Matter hub"]);
  assert.deepEqual(joined.alternativeProductSlugs, ["rival-lock"]);
  assert.equal("targetMarkets" in joined, false);
});

test("categories: deep sanity category and seed share one shape", () => {
  const categories = joinCategories({
    fallbackTypes: [["smart-hub", "Controllers & hubs", "Seed"]],
    sanityCategories: [
      {
        slug: "smart-lock",
        title: "Smart locks",
        summary: "Sanity summary",
        aliases: ["smart door locks"],
        productTypeSlugs: ["smart-lock", "doorbell"],
        iconName: "lock",
        verdict: { stance: "neutral", headline: "Check the door first" },
        faqs: [{ question: "Do I need a hub?", answer: "It depends on protocol." }],
        supportAndWarranty: { warrantyChecks: ["Confirm regional warranty"] },
        relatedCategorySlugs: ["smart-hub", "smart-lock"],
        verificationStatus: "verified",
        lastVerifiedAt: "2026-12-21",
        targetMarkets: ["international"],
        workflowStatus: "published-current",
      },
    ],
  });
  const sanity = categories.find((c) => c.slug === "smart-lock");
  const seed = categories.find((c) => c.slug === "smart-hub");
  assert.deepEqual(Object.keys(seed).sort(), Object.keys(sanity).sort());
  assert.deepEqual(sanity.aliases, ["smart door locks"]);
  assert.deepEqual(sanity.productTypeSlugs, ["doorbell"]);
  assert.equal(sanity.verdict.headline, "Check the door first");
  assert.deepEqual(sanity.supportAndWarranty.warrantyChecks, [
    "Confirm regional warranty",
  ]);
  assert.deepEqual(sanity.relatedCategorySlugs, ["smart-hub"]);
  assert.equal(sanity.verificationStatus, "verified");
  assert.equal("targetMarkets" in sanity, false);
  assert.equal(seed.verdict, null);
  assert.deepEqual(seed.faqs, []);
});
