import test from "node:test";
import assert from "node:assert/strict";
import { FakeSupabase } from "./fake-supabase.js";
import {
  getAdminDashboardStats,
  getAdminReferenceData,
  listAdminProducts,
} from "../src/lib/admin/products.js";
import {
  listAdminBrands,
  listAdminCategories,
  listAdminProductTypes,
} from "../src/lib/admin/taxonomy.js";
import { listAdminSpecDefinitions } from "../src/lib/admin/specs.js";
import { listAdminSources } from "../src/lib/admin/sources.js";
import { countOpenIssues, listAdminIssues } from "../src/lib/admin/issues.js";
import { listAdminRules } from "../src/lib/admin/rules.js";
import { listAdminMedia } from "../src/lib/admin/media.js";
import {
  approveBasicCandidate,
  getDirectoryOverview,
  listBasicListings,
  listStagingCandidates,
} from "../src/lib/admin/directory.js";
import {
  buildNasDbCatalogue,
  mapNasDbProduct,
  normalizeNasSpecRows,
} from "../src/lib/nas/db-catalogue.js";
import { productImageSrc } from "../src/lib/products/media.js";

/**
 * One database, two sections, one shared brand (Western Digital
 * sells both smart-home-adjacent and NAS products). Every admin
 * surface must show only its own section.
 * @returns {FakeSupabase}
 */
function seed() {
  return new FakeSupabase({
    categories: [
      { id: "cat-smart", slug: "smart-home", name: "Smart Home", is_active: true },
      { id: "cat-nas", slug: "nas-storage", name: "NAS & Storage", is_active: true },
    ],
    product_types: [
      { id: "t-lock", category_id: "cat-smart", slug: "smart-lock", name: "Smart lock", is_active: true },
      { id: "t-nas", category_id: "cat-nas", slug: "nas-device", name: "NAS devices", is_active: true },
    ],
    brands: [
      { id: "b-aqara", name: "Aqara", slug: "aqara", is_active: true },
      { id: "b-wd", name: "Western Digital", slug: "western-digital", is_active: true },
      { id: "b-qnap", name: "QNAP", slug: "qnap", is_active: true },
    ],
    products: [
      { id: "p-lock", category_id: "cat-smart", product_type_id: "t-lock", brand_id: "b-aqara", name: "Lock", slug: "aqara-lock", status: "published", verification_status: "verified", created_at: "2026-12-01" },
      { id: "p-wd-smart", category_id: "cat-smart", product_type_id: "t-lock", brand_id: "b-wd", name: "WD Smart", slug: "wd-smart", status: "draft", verification_status: "unverified", created_at: "2026-12-01" },
      { id: "p-nas", category_id: "cat-nas", product_type_id: "t-nas", brand_id: "b-qnap", name: "TS-264", slug: "qnap-ts-264", status: "published", verification_status: "verified", created_at: "2026-12-02" },
      { id: "p-wd-nas", category_id: "cat-nas", product_type_id: "t-nas", brand_id: "b-wd", name: "WD Red", slug: "wd-red", status: "published", verification_status: "verified", created_at: "2026-12-02" },
    ],
    specification_definitions: [
      { id: "d-lock", product_type_id: "t-lock", key: "protocols", label: "Protocols", display_order: 1 },
      { id: "d-nas", product_type_id: "t-nas", key: "drive_bays_detail", label: "Drive bays", display_order: 1 },
    ],
    product_sources: [
      { id: "s-smart", product_id: "p-lock", title: "Aqara spec", source_type: "manufacturer_website", created_at: "2026-12-01" },
      { id: "s-nas", product_id: "p-nas", title: "QNAP spec", source_type: "manufacturer_website", created_at: "2026-12-02" },
    ],
    reported_data_issues: [
      { id: "i-smart", product_id: "p-lock", status: "open", created_at: "2026-12-01" },
      { id: "i-nas", product_id: "p-nas", status: "open", created_at: "2026-12-02" },
    ],
    compatibility_rules: [
      { id: "r-smart", category_id: "cat-smart", product_type_id: "t-lock", feature_key: "matter", feature_label: "Matter", status: "active", created_at: "2026-12-01" },
      { id: "r-nas", category_id: "cat-nas", product_type_id: "t-nas", feature_key: "raid", feature_label: "RAID", status: "active", created_at: "2026-12-02" },
    ],
    product_media: [
      { id: "m-smart", product_id: "p-lock", brand_id: null, category_id: "cat-smart", product_type_id: "t-lock", media_type: "product_photo", licence: "x", created_at: "2026-12-01" },
      { id: "m-nas", product_id: "p-nas", brand_id: null, category_id: "cat-nas", product_type_id: "t-nas", media_type: "product_photo", licence: "x", created_at: "2026-12-02" },
      { id: "m-qnap-logo", product_id: null, brand_id: "b-qnap", category_id: null, product_type_id: null, media_type: "logo", licence: "x", created_at: "2026-12-02" },
      { id: "m-aqara-logo", product_id: null, brand_id: "b-aqara", category_id: null, product_type_id: null, media_type: "logo", licence: "x", created_at: "2026-12-01" },
    ],
    directory_staging_candidates: [
      { id: "c-smart", site_key: "smart-home", entity_type: "product", identity_key: "shared-slug", name: "Shared", slug: "shared-slug", brand_name: "Aqara", status: "basic-candidate", quality_score: 80, sources: [{ url: "https://example.com" }], created_at: "2026-12-01" },
      { id: "c-nas", site_key: "nas-storage", entity_type: "product", identity_key: "shared-slug", name: "Shared NAS", slug: "shared-slug", brand_name: "QNAP", status: "basic-candidate", quality_score: 80, sources: [{ url: "https://example.com/nas" }], created_at: "2026-12-02" },
    ],
    directory_basic_listings: [
      { id: "bl-smart", site_key: "smart-home", entity_type: "product", slug: "shared-slug", name: "Shared", brand_name: "Aqara", status: "basic-approved", created_at: "2026-12-01" },
    ],
    directory_discovery_runs: [
      { id: "run-smart", site_key: "smart-home", source_id: "x", status: "completed", started_by: "owner", started_at: "2026-12-01" },
      { id: "run-nas", site_key: "nas-storage", source_id: "x", status: "completed", started_by: "owner", started_at: "2026-12-02" },
    ],
    brand_coverage_summary: [
      { brand_id: "b-wd", brand_slug: "western-digital", brand_name: "Western Digital", site_key: "smart-home", completeness_status: "partial", expected_current_models: 10, published_models: 0, draft_models: 1, total_models: 1, published_coverage_pct: 0 },
      { brand_id: "b-wd", brand_slug: "western-digital", brand_name: "Western Digital", site_key: "nas-storage", completeness_status: "partial", expected_current_models: 10, published_models: 1, draft_models: 0, total_models: 1, published_coverage_pct: 10 },
    ],
    admin_audit_log: [],
  });
}

test("dashboard counts are per section, shared brand counted in both", async () => {
  const nas = await getAdminDashboardStats(seed(), { categorySlug: "nas-storage" });
  assert.equal(nas.byStatus.published, 2);
  assert.equal(nas.openIssues, 1);
  assert.equal(nas.sourceCount, 1);
  assert.deepEqual(nas.catalogue, {
    categories: 1,
    productTypes: 1,
    brands: 2,
    brandsPublished: 2,
  });
  const smart = await getAdminDashboardStats(seed(), { categorySlug: "smart-home" });
  assert.equal(smart.byStatus.published, 1);
  assert.equal(smart.catalogue.brands, 2);
  assert.equal(smart.catalogue.brandsPublished, 1);
});

test("admin lists never mix sections", async () => {
  const fake = seed();
  const nas = { categorySlug: "nas-storage" };
  assert.deepEqual(
    (await listAdminProducts(fake, nas)).products.map((p) => p.slug).sort(),
    ["qnap-ts-264", "wd-red"],
  );
  assert.deepEqual(
    (await listAdminBrands(fake, nas)).brands.map((b) => b.slug).sort(),
    ["qnap", "western-digital"],
  );
  assert.deepEqual(
    (await listAdminCategories(fake, nas)).categories.map((c) => c.slug),
    ["nas-storage"],
  );
  assert.deepEqual(
    (await listAdminProductTypes(fake, nas)).productTypes.map((t) => t.slug),
    ["nas-device"],
  );
  assert.deepEqual(
    (await listAdminSpecDefinitions(fake, nas)).definitions.map((d) => d.key),
    ["drive_bays_detail"],
  );
  assert.deepEqual(
    (await listAdminSources(fake, nas)).sources.map((s) => s.id),
    ["s-nas"],
  );
  assert.deepEqual(
    (await listAdminIssues(fake, nas)).issues.map((i) => i.id),
    ["i-nas"],
  );
  assert.equal(await countOpenIssues(fake, nas), 1);
  assert.deepEqual(
    (await listAdminRules(fake, nas)).rules.map((r) => r.id),
    ["r-nas"],
  );
  assert.deepEqual(
    (await listAdminMedia(fake, nas)).media.map((m) => m.id).sort(),
    ["m-nas", "m-qnap-logo"],
  );
});

test("reference data scopes types but keeps shared brands reusable", async () => {
  const reference = await getAdminReferenceData(seed(), {
    categorySlug: "nas-storage",
  });
  assert.deepEqual(reference.categories.map((c) => c.slug), ["nas-storage"]);
  assert.deepEqual(reference.productTypes.map((t) => t.slug), ["nas-device"]);
  // All brands stay available so a NAS product for an existing
  // Smart Home brand reuses the one brand row.
  assert.equal(reference.brands.length, 3);
});

test("directory queues are per site and same slug coexists", async () => {
  const fake = seed();
  const nasStaging = await listStagingCandidates(fake, { siteKey: "nas-storage" });
  assert.deepEqual(nasStaging.candidates.map((c) => c.id), ["c-nas"]);
  const smartBasic = await listBasicListings(fake, { siteKey: "smart-home" });
  assert.deepEqual(smartBasic.listings.map((l) => l.id), ["bl-smart"]);
  const nasBasic = await listBasicListings(fake, { siteKey: "nas-storage" });
  assert.equal(nasBasic.listings.length, 0);

  // Approving the NAS candidate creates a NAS basic listing with the
  // same slug as the Smart Home one, without touching it.
  const result = await approveBasicCandidate(
    fake,
    "11111111-1111-4111-8111-111111111111",
    "c-nas",
    { note: "Checked." },
  );
  assert.equal(result.ok, true);
  assert.equal(result.listing.site_key, "nas-storage");
  assert.equal(result.listing.slug, "shared-slug");
  assert.equal(fake.tables.directory_basic_listings.length, 2);
});

test("directory overview reconciles Supabase counts per section", async () => {
  const overview = await getDirectoryOverview(seed(), {
    siteKey: "nas-storage",
    listingDatasets: {
      detailedBrands: [], detailedProducts: [], basicBrands: [], basicProducts: [],
    },
  });
  assert.equal(overview.catalogueDb.publishedProducts, 2);
  assert.equal(overview.catalogueDb.publishedBrands, 2);
  assert.equal(overview.catalogueDb.totalProducts, 2);
});

test("NAS DB adapter rejects other sections and normalises _detail specs", () => {
  const smartRow = {
    id: "p-lock", slug: "aqara-lock", name: "Lock", status: "published",
    categories: { slug: "smart-home" },
    brands: { slug: "aqara", name: "Aqara" },
    product_types: { slug: "smart-lock" },
  };
  assert.equal(mapNasDbProduct(smartRow), null);

  const specs = normalizeNasSpecRows([
    { is_verified: true, value_number: 2, value_display: "2", specification_definitions: { key: "drive_bays" } },
    { is_verified: true, value_text: "2 x 3.5-inch SATA III", specification_definitions: { key: "drive_bays_detail" } },
    { is_verified: false, value_text: "unverified", specification_definitions: { key: "cpu_model" } },
  ]);
  assert.deepEqual(specs, { drive_bays: "2 x 3.5-inch SATA III" });

  const catalogue = buildNasDbCatalogue(
    [
      smartRow,
      {
        id: "p-nas", slug: "qnap-ts-264", name: "QNAP TS-264", model: "TS-264",
        status: "published", price_position: "similar",
        categories: { slug: "nas-storage" },
        brands: { slug: "qnap", name: "QNAP" },
        product_types: { slug: "nas-device" },
      },
    ],
    { expectedProducts: 225, expectedBrands: 20 },
  );
  assert.equal(catalogue.productCount, 1);
  assert.equal(catalogue.brandCount, 1);
  assert.equal(catalogue.rejectedRows, 1);
  assert.equal(catalogue.countsMatch, false);
});

test("NAS batch media folders resolve for every batch", () => {
  assert.equal(
    productImageSrc({ storage_path: "products/nas-batch2-a/qnap-ts-264.jpg" }),
    "/images/products/nas-batch2-a/qnap-ts-264.jpg",
  );
  assert.equal(
    productImageSrc({ storage_path: "brands/nas-batch2-b/example-logo.svg" }),
    "/images/brands/nas-batch2-b/example-logo.svg",
  );
  assert.equal(
    productImageSrc({ storage_path: "products/some-slug/main.jpg" }),
    "/images/products/main.jpg",
  );
});
