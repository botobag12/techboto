import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  NAS_BATCH1_BRANDS,
  NAS_BATCH1_PRODUCTS,
  NAS_BRAND_LISTING_ROWS,
  NAS_BRAND_OPTIONS,
  NAS_BRAND_SEARCH_SUMMARIES,
  NAS_COMPATIBILITY_CATALOGUE,
  NAS_COMPATIBILITY_PRODUCTS,
  NAS_LISTING_DATASETS,
  NAS_PRODUCT_LISTING_ROWS,
  NAS_PRODUCT_SEARCH_SUMMARIES,
  NAS_SEED_BRANDS,
  NAS_SEED_PRODUCTS,
  NAS_SPEC_DEFINITIONS,
  buildNasComparisonInput,
  buildNasListingDatasets,
  getNasBrandBySlug,
  getNasCompatibilityProductBySlug,
  getNasCompatibilityProductSpecs,
  getNasCompareEntry,
  getNasProductBySlug,
  getNasProductMedia,
  getNasProductSources,
  getNasProductSpecs,
  getNasProductsByBrand,
  searchNasCatalogue,
} from "../src/lib/nas/catalogue.js";
import { NAS_BACKEND_AVAILABILITY_BY_SLUG } from "../src/lib/nas/backend-availability.js";
import { applyListingFilters, parseListingFilters } from "../src/lib/directory/listing-filters.js";
import { productCardImage } from "../src/lib/products/media.js";
import { compareNasStorageProfiles } from "../src/lib/compare/nas-storage.js";
import { searchCompatibilityProducts } from "../src/lib/compatibility/picker.js";
import { summarizeListingDatasets } from "../src/lib/admin/directory.js";

const EXPECTED_BRAND_COUNTS = {
  aoostar: 1,
  asustor: 25,
  beelink: 2,
  buffalo: 15,
  gmktec: 2,
  lacie: 6,
  minisforum: 4,
  netgear: 8,
  orico: 24,
  owc: 17,
  qnap: 36,
  sabrent: 1,
  seagate: 6,
  synology: 25,
  terramaster: 20,
  truenas: 3,
  ugreen: 11,
  "western-digital": 7,
  yottamaster: 9,
  zima: 3,
};
const EXPECTED_TYPE_COUNTS = {
  "external-hdd": 5,
  "home-server": 15,
  "nas-device": 133,
  "nas-hard-drive": 4,
  "network-card": 8,
  "nvme-ssd": 2,
  "sata-ssd": 2,
  "storage-expansion-unit": 56,
};

test("catalogue is exactly 225 detailed products across 20 brands (Batch 1 + Batch 2)", () => {
  assert.equal(NAS_BATCH1_PRODUCTS.length, 225);
  assert.equal(NAS_BATCH1_BRANDS.length, 20);
  assert.equal(NAS_SEED_PRODUCTS, NAS_BATCH1_PRODUCTS);
  assert.equal(NAS_SEED_BRANDS, NAS_BATCH1_BRANDS);
  assert.equal(new Set(NAS_BATCH1_PRODUCTS.map((p) => p.slug)).size, 225);
  assert.deepEqual(
    Object.fromEntries(NAS_BATCH1_BRANDS.map((b) => [b.slug, b.productCount])),
    EXPECTED_BRAND_COUNTS,
  );
  const typeCounts = {};
  for (const product of NAS_BATCH1_PRODUCTS) {
    typeCounts[product.productTypeSlug] = (typeCounts[product.productTypeSlug] ?? 0) + 1;
  }
  assert.deepEqual(typeCounts, EXPECTED_TYPE_COUNTS);
  assert.equal(getNasBrandBySlug("zimacube"), null);
  assert.equal(NAS_BATCH1_PRODUCTS.filter((p) => p.batch.startsWith("1")).length, 156);
  assert.equal(NAS_BATCH1_PRODUCTS.filter((p) => p.batch.startsWith("2")).length, 69);
  assert.equal(NAS_BATCH1_PRODUCTS.some((p) => p.brandSlug === "zimacube"), false);
  assert.equal(getNasProductsByBrand("orico").length, 24);
  assert.equal(getNasProductsByBrand("owc").length, 17);
  for (const brand of NAS_BATCH1_BRANDS) {
    assert.equal(getNasProductsByBrand(brand.slug).length, brand.productCount, brand.slug);
    assert.equal(getNasBrandBySlug(brand.slug), brand);
    assert.ok(brand.description?.length > 80, brand.slug);
    assert.ok(brand.profile?.verdict?.headline, brand.slug);
    assert.ok(brand.profile?.verdict?.recommendation, brand.slug);
    assert.ok(brand.profile.strengths.length > 0, brand.slug);
    assert.ok(brand.profile.considerations.length > 0, brand.slug);
    assert.ok(brand.profile.compatibilityNotes, brand.slug);
    assert.equal(brand.profile.faqs.length, 3, brand.slug);
    assert.ok(brand.profile.sources.length >= 1, brand.slug);
    assert.ok(brand.profile.body.length >= 2, brand.slug);
    assert.ok(brand.profile.specifications.length >= 2, brand.slug);
  }
});

test("every catalogue product is detailed with verdict, setup, compatibility, FAQs and sources", () => {
  for (const product of NAS_BATCH1_PRODUCTS) {
    assert.equal(product.categorySlug, "nas-storage", product.slug);
    assert.equal(product.tier, "detailed", product.slug);
    assert.ok(["detailed-batch1", "detailed-batch2"].includes(product.evidenceTier), product.slug);
    assert.equal(product.verificationStatus, "detailed", product.slug);
    assert.equal(product.revalidationPending, false, product.slug);
    assert.ok(product.verdict?.headline, product.slug);
    assert.ok(product.verdict?.recommendation, product.slug);
    assert.ok(product.verdict?.bestFor, product.slug);
    assert.ok(product.verdict?.notFor, product.slug);
    assert.ok(product.strengths.length > 0, product.slug);
    assert.ok(product.considerations.length > 0, product.slug);
    assert.ok(product.setup.length > 0, product.slug);
    assert.ok(product.compatibilityNotes.length > 0, product.slug);
    assert.equal(product.faqs.length, 3, product.slug);
    assert.ok(product.specs.length >= 5, product.slug);
    assert.ok(product.sources.length >= 1, product.slug);
    assert.ok(["cheaper", "similar", "more_expensive"].includes(product.pricePosition), product.slug);
    assert.equal(product.profile.verdict, product.verdict, product.slug);
    for (const spec of product.specs) {
      assert.match(spec.source.url, /^https:\/\//, `${product.slug}:${spec.key}`);
      assert.equal(spec.source.accessedAt, "2026-12-24", `${product.slug}:${spec.key}`);
      assert.ok(spec.displayValue, `${product.slug}:${spec.key}`);
    }
    for (const source of product.sources) assert.match(source.url, /^https:\/\//, product.slug);
  }
  const json = JSON.stringify({
    products: NAS_BATCH1_PRODUCTS,
    brands: NAS_BATCH1_BRANDS,
    datasets: NAS_LISTING_DATASETS,
    summaries: NAS_PRODUCT_SEARCH_SUMMARIES,
    compatibility: NAS_COMPATIBILITY_CATALOGUE,
  }).toLowerCase();
  assert.equal(json.includes("smart-home"), false);
  assert.equal(json.includes("availabilitybackend"), false);
  assert.equal(json.includes('"amount":'), false);
});

test("every product and brand has an exact official image/logo with provenance", () => {
  const withImages = NAS_BATCH1_PRODUCTS.filter((product) => product.image);
  assert.equal(withImages.length, 225);
  assert.equal(NAS_BATCH1_PRODUCTS.filter((product) => !product.image).length, 0);
  assert.equal(
    new Set(withImages.map((product) => product.image.src)).size,
    225,
    "product image files are unique",
  );
  assert.equal(
    new Set(
      withImages.map((product) =>
        createHash("sha256")
          .update(readFileSync(new URL(`../public${product.image.src}`, import.meta.url)))
          .digest("hex"),
      ),
    ).size,
    225,
    "product image contents are hash-unique; no sibling-model reuse",
  );
  for (const product of withImages) {
    const media = getNasProductMedia(product.slug);
    assert.ok(media, product.slug);
    assert.match(
      media.src,
      /^\/images\/products\/nas-(batch[12]-[abc]|media)\//,
      product.slug,
    );
    assert.ok(media.alt_text, product.slug);
    assert.match(media.original_url, /^https:\/\//, product.slug);
    assert.ok(media.licence, product.slug);
    assert.match(media.licence_evidence_url, /^https:\/\//, product.slug);
    assert.match(media.permission_reference, /editorial|nominative/i, product.slug);
    assert.equal(media.commercial_use_allowed, false, product.slug);
    assert.equal(media.is_ai_generated, false, product.slug);
    assert.equal(productCardImage(product).src, media.src, product.slug);
    assert.ok(existsSync(new URL(`../public${media.src}`, import.meta.url)), media.src);
  }
  assert.equal(NAS_BATCH1_BRANDS.filter((brand) => brand.logo).length, 20);
  assert.equal(getNasBrandBySlug("qnap").logo.src, "/images/brands/nas-batch1-a/qnap-logo.svg");
  for (const brand of NAS_BATCH1_BRANDS) {
    assert.ok(brand.logo.src, brand.slug);
    assert.ok(brand.logo.alt, brand.slug);
    assert.match(brand.logo.originalUrl, /^https:\/\//, brand.slug);
    assert.ok(brand.logo.licence, brand.slug);
    assert.match(brand.logo.licenceEvidenceUrl, /^https:\/\//, brand.slug);
    assert.match(brand.logo.permissionReference, /editorial|nominative/i, brand.slug);
    assert.equal(brand.logo.commercialUseAllowed, false, brand.slug);
    assert.ok(
      existsSync(new URL(`../public${brand.logo.src}`, import.meta.url)),
      brand.logo.src,
    );
  }
});

test("regional availability is backend-only and covers Batch 1 (Batch 2 backend rows are owned separately)", () => {
  assert.ok(Object.keys(NAS_BACKEND_AVAILABILITY_BY_SLUG).length >= 156);
  for (const product of NAS_BATCH1_PRODUCTS.filter((p) => p.batch.startsWith("1"))) {
    assert.ok(NAS_BACKEND_AVAILABILITY_BY_SLUG[product.slug], product.slug);
    assert.equal("availabilityBackend" in product, false, product.slug);
  }
  for (const file of ["catalogue.js", "batch1-a.js", "batch1-b.js", "batch1-c.js", "batch2-a.js", "batch2-b.js", "batch2-c.js", "brand-profiles.js"]) {
    const source = readFileSync(new URL(`../src/lib/nas/${file}`, import.meta.url), "utf8");
    assert.equal(source.includes("backend-availability"), false, file);
    assert.equal(source.includes('"availabilityBackend"'), false, file);
  }
});

test("listing, search, compatibility and admin counts reflect 225/20", () => {
  const datasets = buildNasListingDatasets();
  assert.equal(datasets.products.rows.length, 225);
  assert.equal(datasets.brands.rows.length, 20);
  assert.equal(datasets.products.brandOptions.length, 20);
  assert.equal(NAS_PRODUCT_LISTING_ROWS.length, 225);
  assert.equal(NAS_BRAND_LISTING_ROWS.length, 20);
  assert.equal(NAS_BRAND_OPTIONS.length, 20);
  assert.deepEqual(JSON.parse(JSON.stringify(datasets)), datasets);
  const admin = summarizeListingDatasets(datasets);
  assert.equal(admin.detailedProducts, 225);
  assert.equal(admin.detailedBrands, 20);
  assert.equal(admin.basicProductsVisible, 0);
  assert.equal(admin.basicBrandsVisible, 0);
  assert.equal(admin.totalProductsVisible, 225);
  assert.equal(admin.totalBrandsVisible, 20);

  const synology = applyListingFilters(
    datasets.products.rows,
    parseListingFilters(
      { brand: "synology", type: "nas-device" },
      { typeSlugs: Object.keys(EXPECTED_TYPE_COUNTS), brandSlugs: NAS_BRAND_OPTIONS.map(([slug]) => slug) },
    ),
  );
  assert.equal(synology.total, 22);
  assert.equal(searchNasCatalogue("synology ds925").products.items[0].slug, "synology-ds925-plus");
  assert.ok(searchNasCatalogue("ironwolf").products.total >= 2);
  assert.equal(searchNasCatalogue("zimacube").products.items[0].slug, "zima-zimacube-2");
  assert.equal(searchNasCatalogue("wtr max").products.items[0].slug, "aoostar-wtr-max");
  assert.ok(searchNasCatalogue("hs500").products.items.some((item) => item.slug === "orico-hs500-pro"));
  assert.equal(NAS_PRODUCT_SEARCH_SUMMARIES.length, 225);
  assert.equal(NAS_BRAND_SEARCH_SUMMARIES.length, 20);

  assert.equal(NAS_COMPATIBILITY_PRODUCTS.length, 225);
  assert.deepEqual(NAS_COMPATIBILITY_CATALOGUE.typeOptions, Object.keys(EXPECTED_TYPE_COUNTS).sort());
  assert.equal(searchCompatibilityProducts(NAS_COMPATIBILITY_PRODUCTS, { q: "qnap", type: "nas-device" }).total, 32);
  const entry = getNasCompatibilityProductBySlug("synology-ds925-plus");
  assert.equal(entry.brandName, "Synology");
  assert.equal(getNasCompatibilityProductSpecs("synology-ds925-plus").get("drive_bays").value, 4);
  assert.equal(getNasCompatibilityProductSpecs("nope").size, 0);
});

test("compare is same-type only with Our pick, available features, unspecified and price indicator", () => {
  const input = buildNasComparisonInput(["synology-ds925-plus", "qnap-ts-464", "nope"]);
  assert.equal(input.products.length, 2);
  const result = compareNasStorageProfiles(input.products);
  assert.equal(result.comparable, true);
  assert.ok(result.pick?.slug);
  assert.ok(result.summary.availableFeatures > 0);
  assert.ok(result.groups.length > 0);
  assert.equal(result.priceIndicators.length, 2);
  assert.ok(result.priceIndicators.every((indicator) => indicator.label));
  assert.equal(result.summary.unspecifiedBySlug.length, 2);

  const mixed = compareNasStorageProfiles([
    getNasCompareEntry("synology-ds925-plus").product,
    NAS_BATCH1_PRODUCTS.find((product) => product.productTypeSlug === "nas-hard-drive"),
  ]);
  assert.equal(mixed.comparable, false);
  assert.equal(getNasCompareEntry("nope"), null);
  assert.ok(NAS_SPEC_DEFINITIONS.length >= 40);
  assert.equal(getNasProductSpecs("qnap-ts-464"), getNasProductBySlug("qnap-ts-464").specs);
  assert.equal(getNasProductSources("qnap-ts-464"), getNasProductBySlug("qnap-ts-464").sources);
});
