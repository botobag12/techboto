// Tests for the admin directory library
// (src/lib/admin/directory.js): staging queue, human basic
// approvals, graduation research/recording, and the honest
// overview (tiers, quality, sources, completeness, analytics)
// when tables are present or absent.
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js). The assertions that matter most:
// approval is human-only (quality-gated basic-candidate with a
// recorded source), every decision writes an audit row, and
// nothing here publishes a detailed profile or touches
// brands/products — graduation is recorded only after a human
// confirms the detailed profile is already published elsewhere.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  approveBasicCandidate,
  archiveBasicListing,
  directoryGraduationSchema,
  getAnalyticsStatus,
  getDirectoryOverview,
  isMissingTableError,
  listBasicListings,
  listGraduationQueue,
  listStagingCandidates,
  markDetailedDraft,
  recordGraduation,
  setCandidateReviewStatus,
  summarizeListingCounts,
  summarizeListingDatasets,
} from "../src/lib/admin/directory.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const CAND_BASIC = "22222222-2222-4222-8222-222222222222";
const CAND_DETAILED = "33333333-3333-4333-8333-333333333333";
const CAND_QUARANTINED = "44444444-4444-4344-8444-444444444444";
const CAND_NOSOURCE = "55555555-5555-4555-8555-555555555555";
const LISTING_ID = "66666666-6666-4666-8666-666666666666";
const PRODUCT_ID = "77777777-7777-4777-8777-777777777777";

/**
 * Merged public listing dataset fixture (rows as /products and
 * /brands render them: tier + slug is all admin counts read).
 * @param {object} [input]
 * @param {string[]} [input.detailedBrands]
 * @param {string[]} [input.detailedProducts]
 * @param {string[]} [input.basicBrands]
 * @param {string[]} [input.basicProducts]
 * @returns {object}
 */
function listingDatasets({ detailedBrands = ["example-lighting"], detailedProducts = [], basicBrands = [], basicProducts = [] } = {}) {
  const rows = (slugs, tier) => slugs.map((slug) => ({ slug, tier }));
  return {
    brands: { rows: [...rows(detailedBrands, "detailed"), ...rows(basicBrands, "basic")] },
    products: { rows: [...rows(detailedProducts, "detailed"), ...rows(basicProducts, "basic")] },
  };
}

/**
 * A staging candidate row with test defaults.
 * @param {object} [overrides]
 * @returns {object}
 */
function candidate(overrides = {}) {
  return {
    entity_type: "brand",
    identity_key: "wikidata:Q1",
    name: "Example Lighting",
    slug: "example-lighting",
    brand_name: null,
    brand_slug: null,
    model: null,
    summary: "Smart lighting brand.",
    product_type_slug: null,
    ecosystems: ["matter"],
    countries: ["GB"],
    headquarters: null,
    foundation_year: null,
    official_website_url: "https://example.test",
    external_ids: [],
    sources: [{ title: "Wikidata", url: "https://example.test/q1" }],
    source_id: "wikidata",
    status: "basic-candidate",
    quality_score: 72,
    quality_decision: "basic-candidate",
    quality_blockers: [],
    quality_warnings: [],
    linked_brand_id: null,
    linked_product_id: null,
    sanity_document_id: null,
    reviewed_by: null,
    reviewed_at: null,
    created_at: "2026-12-20T00:00:00.000Z",
    updated_at: "2026-12-20T00:00:00.000Z",
    ...overrides,
  };
}

/**
 * Seeded fake client for directory tests.
 * @returns {FakeSupabase}
 */
function seed() {
  return new FakeSupabase({
    directory_staging_candidates: [
      candidate({ id: CAND_BASIC }),
      candidate({
        id: CAND_DETAILED,
        identity_key: "wikidata:Q2",
        name: "Example Locks",
        slug: "example-locks",
        status: "detailed-candidate",
        quality_score: 91,
        quality_decision: "detailed-candidate",
        source_id: "matter-csa",
      }),
      candidate({
        id: CAND_QUARANTINED,
        identity_key: "wikidata:Q3",
        name: "Dubious Devices",
        slug: "dubious-devices",
        status: "quarantined",
        quality_score: 20,
        quality_decision: "quarantine",
      }),
      candidate({
        id: CAND_NOSOURCE,
        identity_key: "wikidata:Q4",
        name: "Sourceless Sensors",
        slug: "sourceless-sensors",
        sources: [],
      }),
    ],
    directory_basic_listings: [],
    directory_discovery_runs: [
      {
        id: "88888888-8888-4888-8888-888888888888",
        source_id: "wikidata",
        status: "completed",
        started_by: "operator",
        started_at: "2026-12-20T00:00:00.000Z",
        finished_at: "2026-12-20T01:00:00.000Z",
        candidates_seen: 10,
        candidates_new: 4,
        notes: null,
      },
    ],
    brand_coverage_summary: [
      {
        brand_slug: "example-lighting",
        brand_name: "Example Lighting",
        completeness_status: "partial",
        expected_current_models: 10,
        published_models: 4,
        draft_models: 2,
        published_coverage_pct: 40,
        last_audited_at: "2026-12-20T00:00:00.000Z",
        next_audit_due: "2027-01-20",
      },
      {
        brand_slug: "unaudited",
        brand_name: "Unaudited",
        completeness_status: "not-audited",
        expected_current_models: null,
        published_models: 0,
        draft_models: 0,
        published_coverage_pct: null,
        last_audited_at: null,
        next_audit_due: null,
      },
    ],
    privacy_analytics_daily_counts: [],
    products: [{ id: PRODUCT_ID, slug: "draft-product", status: "draft" }],
    brands: [],
    admin_audit_log: [],
  });
}

/**
 * A client whose every table is missing (migration not applied).
 * @returns {object}
 */
function missingTablesClient() {
  const chain = {
    select: () => chain,
    eq: () => chain,
    in: () => chain,
    gte: () => chain,
    order: () => chain,
    limit: () => chain,
    range: () => chain,
    maybeSingle: () => chain,
    single: () => chain,
    then: (resolve) =>
      resolve({
        data: null,
        count: null,
        error: {
          code: "PGRST205",
          message: "Could not find the table in the schema cache",
        },
      }),
  };
  return { from: () => chain };
}

test("missing-table detection covers PostgREST and Postgres codes", () => {
  assert.equal(isMissingTableError({ code: "PGRST205" }), true);
  assert.equal(isMissingTableError({ code: "42P01" }), true);
  assert.equal(isMissingTableError({ code: "23505", message: "duplicate" }), false);
  assert.equal(isMissingTableError(null), false);
});

test("overview: tiers, queues, quality, sources, completeness", async () => {
  const overview = await getDirectoryOverview(seed(), { listingDatasets: listingDatasets() });
  assert.equal(overview.stagingAvailable, true);
  assert.equal(overview.tiers.staging, 4);
  assert.equal(overview.tiers.basicApproved, 0);
  assert.equal(overview.queues.basicApprovals, 2);
  assert.equal(overview.queues.graduationResearch, 1);
  assert.equal(overview.queues.quarantined, 1);
  assert.equal(overview.quality.bands["80-100"], 1);
  assert.equal(overview.quality.decisions["basic-candidate"], 2);
  assert.deepEqual(
    overview.sources.map((row) => row.sourceId).sort(),
    ["matter-csa", "wikidata"],
  );
  // Completeness is scoped to Smart Home detailed brands: the
  // coverage view's other-category row must not inflate tracked.
  assert.equal(overview.completeness.brands, 1);
  assert.equal(overview.completeness.audited, 1);
  assert.equal(overview.recentRuns[0].source_id, "wikidata");
  // Aggregate table present but empty: not configured, said honestly.
  assert.equal(overview.analytics.configured, false);
  assert.equal(overview.analytics.tablePresent, true);
  assert.equal(overview.analytics.last28Days, null);
});

test("overview: absent tables read unavailable, never invented zeros", async () => {
  const overview = await getDirectoryOverview(missingTablesClient(), { listingDatasets: null });
  assert.equal(overview.stagingAvailable, false);
  assert.equal(overview.basicAvailable, false);
  assert.equal(overview.candidateCounts, null);
  assert.equal(overview.tiers.staging, null);
  assert.equal(overview.queues.basicApprovals, null);
  assert.equal(overview.quality, null);
  assert.equal(overview.completeness, null);
  assert.equal(overview.analytics.configured, false);
  assert.equal(overview.analytics.tablePresent, false);

  const staging = await listStagingCandidates(missingTablesClient(), {});
  assert.equal(staging.available, false);
  assert.deepEqual(staging.candidates, []);
  const basic = await listBasicListings(missingTablesClient(), {});
  assert.equal(basic.available, false);
  const graduation = await listGraduationQueue(missingTablesClient());
  assert.equal(graduation.available, false);
});

test("analytics: aggregates only when rows exist", async () => {
  const fake = seed();
  const today = new Date().toISOString().slice(0, 10);
  fake.tables.privacy_analytics_daily_counts = [
    { day: today, path_group: "brands", view_count: 30 },
    { day: today, path_group: "products", view_count: 12 },
    { day: today, path_group: "brands", view_count: 5 },
  ];
  const status = await getAnalyticsStatus(fake);
  assert.equal(status.configured, true);
  assert.equal(status.last28Days, 47);
  assert.deepEqual(status.topPaths[0], { pathGroup: "brands", views: 35 });
});

test("approve basic: human approval creates noindex listing + audit", async () => {
  const fake = seed();
  const result = await approveBasicCandidate(fake, ADMIN_ID, CAND_BASIC, {
    note: "Sources checked.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.listing.status, "basic-approved");
  assert.equal(result.listing.approved_by, ADMIN_ID);
  assert.ok(result.listing.approved_at);
  assert.equal(result.listing.slug, "example-lighting");

  const stored = fake.tables.directory_staging_candidates.find(
    (row) => row.id === CAND_BASIC,
  );
  assert.equal(stored.status, "basic-approved");
  assert.equal(stored.reviewed_by, ADMIN_ID);

  const audit = fake.tables.admin_audit_log.at(-1);
  assert.equal(audit.actor_id, ADMIN_ID);
  assert.equal(audit.table_name, "directory_basic_listings");
  assert.equal(audit.new_values.decision, "basic-approved");
  assert.equal(audit.new_values.note, "Sources checked.");

  // No detailed publish side effects: catalogue untouched.
  assert.equal(fake.tables.products[0].status, "draft");
  assert.equal(fake.tables.brands.length, 0);
});

test("approve basic: refuses non-candidates and sourceless rows", async () => {
  const fake = seed();
  const quarantined = await approveBasicCandidate(
    fake,
    ADMIN_ID,
    CAND_QUARANTINED,
    {},
  );
  assert.equal(quarantined.ok, false);
  assert.match(quarantined.error, /quality gate/);

  const sourceless = await approveBasicCandidate(fake, ADMIN_ID, CAND_NOSOURCE, {});
  assert.equal(sourceless.ok, false);
  assert.match(sourceless.error, /no recorded source/);
  assert.equal(fake.tables.directory_basic_listings.length, 0);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("approve basic: refuses to recreate under a graduated slug", async () => {
  const fake = seed();
  fake.tables.directory_basic_listings = [
    {
      id: LISTING_ID,
      entity_type: "brand",
      slug: "example-lighting",
      name: "Example Lighting",
      status: "graduated",
      graduated_to_slug: "example-lighting",
      sources: [{ title: "Wikidata" }],
      candidate_id: CAND_BASIC,
    },
  ];
  const result = await approveBasicCandidate(fake, ADMIN_ID, CAND_BASIC, {});
  assert.equal(result.ok, false);
  assert.match(result.error, /graduated/);
});

test("quarantine and reject: note rules and public-state guard", async () => {
  const fake = seed();
  const noNote = await setCandidateReviewStatus(fake, ADMIN_ID, CAND_BASIC, {
    status: "rejected",
    note: "",
  });
  assert.equal(noNote.ok, false);

  const rejected = await setCandidateReviewStatus(fake, ADMIN_ID, CAND_BASIC, {
    status: "rejected",
    note: "Not a smart home brand.",
  });
  assert.equal(rejected.ok, true);
  assert.equal(
    fake.tables.admin_audit_log.at(-1).new_values.decision,
    "rejected",
  );

  // A basic-approved (public) candidate cannot be rejected from staging.
  const fake2 = seed();
  await approveBasicCandidate(fake2, ADMIN_ID, CAND_BASIC, {});
  const late = await setCandidateReviewStatus(fake2, ADMIN_ID, CAND_BASIC, {
    status: "rejected",
    note: "Changed my mind.",
  });
  assert.equal(late.ok, false);
  assert.match(late.error, /archive the basic listing/i);
});

test("graduation research: queues detailed-draft, publishes nothing", async () => {
  const fake = seed();
  const result = await markDetailedDraft(fake, ADMIN_ID, CAND_DETAILED, {
    note: "Research profile.",
  });
  assert.equal(result.ok, true);
  assert.equal(result.candidate.status, "detailed-draft");
  const audit = fake.tables.admin_audit_log.at(-1);
  assert.equal(audit.new_values.decision, "detailed-draft");
  assert.equal(audit.new_values.auto_published, false);
  assert.equal(fake.tables.products[0].status, "draft");
  assert.equal(fake.tables.brands.length, 0);

  const queue = await listGraduationQueue(fake);
  assert.deepEqual(
    queue.candidates.map((row) => row.id),
    [CAND_DETAILED],
  );

  const refused = await markDetailedDraft(fake, ADMIN_ID, CAND_QUARANTINED, {});
  assert.equal(refused.ok, false);
});

test("record graduation: refuses without human confirmation", async () => {
  const fake = seed();
  const approved = await approveBasicCandidate(fake, ADMIN_ID, CAND_BASIC, {});
  const refused = await recordGraduation(
    fake,
    ADMIN_ID,
    approved.listing.id,
    {
      graduatedToSlug: "example-lighting",
      confirmedDetailedPublished: false,
    },
  );
  assert.equal(refused.ok, false);
  assert.match(refused.error, /Nothing is auto-published/);
  assert.equal(
    fake.tables.directory_basic_listings[0].status,
    "basic-approved",
  );

  const recorded = await recordGraduation(fake, ADMIN_ID, approved.listing.id, {
    graduatedToSlug: "example-lighting",
    confirmedDetailedPublished: true,
    note: "Sanity profile live, specs verified.",
  });
  assert.equal(recorded.ok, true);
  assert.equal(recorded.listing.status, "graduated");
  assert.equal(recorded.listing.graduated_to_slug, "example-lighting");
  const stored = fake.tables.directory_staging_candidates.find(
    (row) => row.id === CAND_BASIC,
  );
  assert.equal(stored.status, "detailed-published");
  assert.equal(
    fake.tables.admin_audit_log.at(-1).new_values.auto_published,
    false,
  );
});

test("graduation schema requires the confirmation checkbox", () => {
  const missing = directoryGraduationSchema.safeParse({
    graduated_to_slug: "example-lighting",
  });
  assert.equal(missing.success, false);
  const ok = directoryGraduationSchema.safeParse({
    graduated_to_slug: "example-lighting",
    confirmed_detailed_published: "on",
  });
  assert.equal(ok.success, true);
});

test("archive basic listing: audited, graduated is history", async () => {
  const fake = seed();
  const approved = await approveBasicCandidate(fake, ADMIN_ID, CAND_BASIC, {});
  const archived = await archiveBasicListing(fake, ADMIN_ID, approved.listing.id, {
    note: "Brand ceased trading.",
  });
  assert.equal(archived.ok, true);
  assert.equal(archived.listing.status, "archived");
  assert.equal(fake.tables.admin_audit_log.at(-1).new_values.decision, "archived");

  const again = await archiveBasicListing(fake, ADMIN_ID, approved.listing.id, {});
  assert.equal(again.ok, false);
});

test("listing counts: full vs basic split, visible totals deduped by slug", () => {
  // Mirrors the live shape Rahat reported: 29 full brands /
  // 58 full products, basic listings taking the visible UI to
  // ~58 brands / 118 products.
  const counts = summarizeListingCounts({
    detailedBrandSlugs: Array.from({ length: 29 }, (_, i) => `brand-${i}`),
    detailedProductSlugs: Array.from({ length: 58 }, (_, i) => `product-${i}`),
    basicBrandSlugs: [
      ...Array.from({ length: 29 }, (_, i) => `basic-brand-${i}`),
      "brand-0", // already detailed: must not double count
    ],
    basicProductSlugs: Array.from({ length: 60 }, (_, i) => `basic-product-${i}`),
  });
  assert.equal(counts.detailedBrands, 29);
  assert.equal(counts.detailedProducts, 58);
  assert.equal(counts.basicBrands, 30);
  assert.equal(counts.basicBrandsVisible, 29);
  assert.equal(counts.basicProductsVisible, 60);
  assert.equal(counts.totalBrandsVisible, 58);
  assert.equal(counts.totalProductsVisible, 118);
  assert.equal(counts.awaitingGraduation, 89);
});

test("overview listings: merged dataset reconciles with public counts", async () => {
  const fake = seed();
  // Underlying basic-approved rows that already graduated to
  // detailed profiles must not reappear as basic/awaiting: the
  // merged dataset carries them only as detailed rows.
  fake.tables.directory_basic_listings = [
    { id: "l1", entity_type: "brand", slug: "aqara", status: "basic-approved" },
    { id: "l2", entity_type: "product", slug: "aqara-hub", status: "basic-approved" },
  ];
  const overview = await getDirectoryOverview(fake, {
    listingDatasets: listingDatasets({
      detailedBrands: ["aqara", "hue", "aqara"],
      detailedProducts: ["aqara-hub", "aqara-sensor", "hue-bulb"],
      basicBrands: ["hive", "aqara"],
      basicProducts: ["hive-thermostat", "aqara-hub"],
    }),
  });
  assert.equal(overview.listings.detailedBrands, 2);
  assert.equal(overview.listings.detailedProducts, 3);
  assert.equal(overview.listings.basicBrandsVisible, 1);
  assert.equal(overview.listings.basicProductsVisible, 1);
  assert.equal(overview.listings.totalBrandsVisible, 3);
  assert.equal(overview.listings.totalProductsVisible, 4);
  assert.equal(overview.listings.awaitingGraduation, 2);
  assert.deepEqual(overview.graduationByEntity, { brands: 1, products: 0 });
  // Completeness tracked = detailed Smart Home brands, audited
  // only from recorded coverage rows for those brands.
  assert.equal(overview.completeness.brands, 2);
  assert.equal(overview.completeness.audited, 0);
});

test("listing datasets: 100 detailed brands / 1,534 products, zero basic-only", () => {
  const counts = summarizeListingDatasets(listingDatasets({
    detailedBrands: Array.from({ length: 100 }, (_, i) => `brand-${i}`),
    detailedProducts: Array.from({ length: 1534 }, (_, i) => `product-${i}`),
  }));
  assert.equal(counts.detailedBrands, 100);
  assert.equal(counts.detailedProducts, 1534);
  assert.equal(counts.basicBrandsVisible, 0);
  assert.equal(counts.basicProductsVisible, 0);
  assert.equal(counts.totalBrandsVisible, 100);
  assert.equal(counts.totalProductsVisible, 1534);
  assert.equal(counts.awaitingGraduation, 0);
  assert.equal(summarizeListingDatasets(null), null);
});

test("staging list filters by status and entity type", async () => {
  const fake = seed();
  const basic = await listStagingCandidates(fake, { status: "basic-candidate" });
  assert.equal(basic.total, 2);
  const products = await listStagingCandidates(fake, { entityType: "product" });
  assert.equal(products.total, 0);
});

test("admin labels reconcile and analytics wording is truthful", async () => {
  const { readFile } = await import("node:fs/promises");
  const dashboard = await readFile(new URL("../src/app/admin/page.js", import.meta.url), "utf8");
  const directory = await readFile(new URL("../src/app/admin/directory/page.js", import.meta.url), "utf8");
  const loading = await readFile(new URL("../src/app/admin/loading.js", import.meta.url), "utf8");
  for (const source of [dashboard, directory]) {
    assert.match(source, /Detailed brands \(full profiles\)/);
    assert.match(source, /Detailed products \(full profiles\)/);
    assert.match(source, /Basic-only brands visible \(noindex\)/);
    assert.match(source, /\$\{site\.name\} detailed brands tracked/);
    assert.match(source, /Brands with recorded catalogue audit/);
    assert.doesNotMatch(source, /review-only\s+migration 0022/);
    assert.match(source, /no collector is wired/);
  }
  assert.match(loading, /aria-busy="true"/);
});
