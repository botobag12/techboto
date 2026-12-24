import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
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
import {
  NAS_BACKEND_PRICE_RECORDS,
  getNasBackendPrices,
} from "../src/lib/nas/backend-prices.js";
import {
  applyListingFilters,
  parseListingFilters,
} from "../src/lib/directory/listing-filters.js";
import { productCardImage } from "../src/lib/products/media.js";
import { compareProducts } from "../src/lib/compare/engine.js";
import { searchCompatibilityProducts } from "../src/lib/compatibility/picker.js";

const PUBLIC_EXPORTS = {
  products: NAS_SEED_PRODUCTS,
  brands: NAS_SEED_BRANDS,
  datasets: NAS_LISTING_DATASETS,
  productSummaries: NAS_PRODUCT_SEARCH_SUMMARIES,
  brandSummaries: NAS_BRAND_SEARCH_SUMMARIES,
  compatibility: NAS_COMPATIBILITY_CATALOGUE,
};

test("seed catalogue is 16 products across 8 brands, 2 per brand", () => {
  assert.equal(NAS_SEED_PRODUCTS.length, 16);
  assert.equal(NAS_SEED_BRANDS.length, 8);
  assert.equal(new Set(NAS_SEED_PRODUCTS.map((p) => p.slug)).size, 16);
  assert.equal(new Set(NAS_SEED_BRANDS.map((b) => b.slug)).size, 8);
  for (const brand of NAS_SEED_BRANDS) {
    assert.equal(brand.productCount, 2, brand.slug);
    assert.equal(getNasProductsByBrand(brand.slug).length, 2, brand.slug);
    assert.equal(getNasBrandBySlug(brand.slug), brand);
  }
  assert.deepEqual(
    NAS_SEED_BRANDS.map((b) => b.slug).sort(),
    [
      "asustor",
      "buffalo",
      "qnap",
      "synology",
      "terramaster",
      "truenas",
      "ugreen",
      "zimacube",
    ],
  );
});

test("every product is nas-storage / nas-device with honest seed tier", () => {
  for (const product of NAS_SEED_PRODUCTS) {
    assert.equal(product.categorySlug, "nas-storage", product.slug);
    assert.equal(product.category_id, "nas-storage", product.slug);
    assert.equal(product.productTypeSlug, "nas-device", product.slug);
    assert.equal(product.product_type_id, "nas-device", product.slug);
    assert.equal(product.tier, "detailed", product.slug);
    assert.equal(product.evidenceTier, "seed-detailed", product.slug);
    assert.equal(product.verificationStatus, "pending", product.slug);
    assert.equal(product.verification_status, "pending", product.slug);
    assert.equal(product.revalidationPending, true, product.slug);
    assert.equal(product.pricePosition, null, product.slug);
    assert.deepEqual(product.protocols, [], product.slug);
    assert.deepEqual(product.ecosystems, [], product.slug);
    assert.deepEqual(product.countries, [], product.slug);
  }
  const json = JSON.stringify(PUBLIC_EXPORTS).toLowerCase();
  assert.equal(json.includes("smart-home"), false);
  assert.equal(json.includes("smart home"), false);
  assert.equal(json.includes('"verified"'), false);
});

test("specs and sources are manufacturer-sourced, missing stays missing", () => {
  assert.equal(NAS_SPEC_DEFINITIONS.length, 12);
  const definitionKeys = new Set(NAS_SPEC_DEFINITIONS.map((d) => d.key));
  for (const product of NAS_SEED_PRODUCTS) {
    assert.ok(product.specs.length >= 10, product.slug);
    assert.ok(product.sources.length >= 1, product.slug);
    for (const spec of product.specs) {
      assert.ok(definitionKeys.has(spec.key), `${product.slug}:${spec.key}`);
      assert.match(spec.source.url, /^https:\/\//);
      assert.equal(spec.source.accessedAt, "2026-12-10");
      assert.ok(spec.displayValue, `${product.slug}:${spec.key}`);
    }
    for (const source of product.sources) {
      assert.match(source.url, /^https:\/\//);
      assert.equal(source.accessed_at, "2026-12-10");
    }
    // Display map covers every definition; unrecorded = null.
    assert.equal(Object.keys(product.specDisplayValues).length, 12);
  }
  // QNAP publishes no noise / raw-capacity figure: absent, not zero.
  const qnap = getNasProductBySlug("qnap-ts-464");
  assert.equal(qnap.specValues.noise_level_db, undefined);
  assert.equal(qnap.specDisplayValues.noise_level_db, null);
  assert.equal(qnap.specDisplayValues.max_raw_capacity_tb, null);
  assert.equal(getNasProductSpecs("qnap-ts-464"), qnap.specs);
  assert.equal(getNasProductSources("qnap-ts-464"), qnap.sources);
  assert.deepEqual(getNasProductSpecs("nope"), []);
  assert.equal(getNasProductBySlug("nope"), null);
  assert.equal(getNasBrandBySlug("nope"), null);
});

test("images are local seed files with provenance preserved", () => {
  for (const product of NAS_SEED_PRODUCTS) {
    const media = getNasProductMedia(product.slug);
    assert.ok(media, product.slug);
    assert.equal(media.src, `/images/products/${media.filename}`);
    assert.equal(
      media.storage_path,
      `products/${product.slug}/${media.filename}`,
    );
    assert.ok(media.alt_text, product.slug);
    assert.match(media.original_url, /^https:\/\//);
    assert.ok(media.licence, product.slug);
    assert.match(media.licence_evidence_url, /^https:\/\//);
    assert.ok(media.permission_reference, product.slug);
    assert.equal(media.commercial_use_allowed, true, product.slug);
    assert.equal(media.is_ai_generated, false, product.slug);
    assert.equal(product.image.src, media.src);
    assert.equal(product.image.originalUrl, media.original_url);
    assert.ok(product.image.provenanceText.includes(media.source_name));
    assert.ok(
      existsSync(
        new URL(`../public/images/products/${media.filename}`, import.meta.url),
      ),
      `public image ${media.filename}`,
    );
    assert.ok(
      existsSync(
        new URL(
          `../supabase/seed/product-images/${media.filename}`,
          import.meta.url,
        ),
      ),
      `seed image ${media.filename}`,
    );
    // The card helper resolves the same local file.
    assert.equal(productCardImage(product).src, media.src);
  }
  // No brand logo is recorded or substituted.
  for (const brand of NAS_SEED_BRANDS) {
    assert.equal(brand.logo_media, null, brand.slug);
    assert.equal(brand.logo, null, brand.slug);
  }
});

test("no exact price in any public export; backend prices are separate", () => {
  const json = JSON.stringify(PUBLIC_EXPORTS);
  assert.equal(/[$€£]\s?[\d,]+(?:\.\d+)?/.test(json), false);
  assert.equal(json.includes('"price":'), false);
  assert.equal(json.includes('"amount":'), false);
  for (const record of NAS_BACKEND_PRICE_RECORDS) {
    // The amount as a standalone JSON number must not appear (a
    // coincidental digit run inside an image URL is not a price).
    const asNumber = new RegExp(`[:\\[\\s]${record.amount}([,}\\]])`);
    assert.equal(
      asNumber.test(json),
      false,
      `amount for ${record.productSlug} leaked publicly`,
    );
  }
  // Public modules must not import the backend price module.
  for (const file of ["catalogue.js", "seed-data.js"]) {
    const source = readFileSync(
      new URL(`../src/lib/nas/${file}`, import.meta.url),
      "utf8",
    );
    assert.equal(source.includes('from "./backend-prices'), false, file);
    assert.equal(/from\s+["']node:fs["']/.test(source), false, file);
  }

  assert.equal(NAS_BACKEND_PRICE_RECORDS.length, 8);
  for (const record of NAS_BACKEND_PRICE_RECORDS) {
    assert.ok(record.amount > 0, record.productSlug);
    assert.match(record.currency, /^[A-Z]{3}$/);
    assert.equal(record.backendOnly, true);
    assert.equal(record.revalidationPending, true);
  }
  const prices = getNasBackendPrices([
    "terramaster-f4-424-pro",
    "synology-ds925-plus",
  ]);
  assert.equal(prices[0].productId, "terramaster-f4-424-pro");
  assert.ok(prices[0].amount > 0);
  // No manufacturer list price recorded: null, never guessed.
  assert.deepEqual(prices[1], {
    productId: "synology-ds925-plus",
    amount: null,
    currency: null,
  });
});

test("listing datasets match the shared listing-row shapes", () => {
  const datasets = buildNasListingDatasets();
  assert.equal(datasets.products.rows.length, 16);
  assert.equal(datasets.brands.rows.length, 8);
  assert.equal(datasets.products.brandOptions.length, 8);
  assert.equal(NAS_PRODUCT_LISTING_ROWS.length, 16);
  assert.equal(NAS_BRAND_LISTING_ROWS.length, 8);
  assert.equal(NAS_BRAND_OPTIONS.length, 8);
  // Serialisable for the framework data cache / listing APIs.
  assert.deepEqual(JSON.parse(JSON.stringify(datasets)), datasets);

  for (const row of datasets.products.rows) {
    assert.equal(row.kind, "detailed", row.slug);
    assert.equal(row.tier, "detailed", row.slug);
    assert.equal(row.typeSlug, "nas-device", row.slug);
    assert.equal(row.categorySlug, "nas-storage", row.slug);
    assert.equal(row.evidenceTier, "seed-detailed", row.slug);
    assert.equal(row.revalidationPending, true, row.slug);
    assert.equal(row.pricePosition, null, row.slug);
    assert.equal(row.product.verification_status, "pending", row.slug);
    assert.match(
      row.product.primary_media.storage_path,
      /^products\/[a-z0-9-]+\/.+\.(png|jpg)$/,
    );
    assert.equal(
      productCardImage(row.product).src,
      `/images/products/${row.image.filename}`,
    );
    assert.ok(row.profile.summary, row.slug);
    assert.equal(row.profile.verdict, null, row.slug);
  }
  for (const row of datasets.brands.rows) {
    assert.equal(row.kind, "detailed", row.slug);
    assert.equal(row.productCount, 2, row.slug);
    assert.equal(row.brand.logo_media, null, row.slug);
    assert.ok(row.brand.description, row.slug);
  }

  // Shared filters work over the rows unchanged.
  const options = {
    typeSlugs: ["nas-device"],
    brandSlugs: NAS_BRAND_OPTIONS.map(([slug]) => slug),
  };
  const synology = applyListingFilters(
    datasets.products.rows,
    parseListingFilters({ brand: "synology", type: "nas-device" }, options),
  );
  assert.deepEqual(
    synology.items.map((r) => r.slug).sort(),
    ["synology-ds1525-plus", "synology-ds925-plus"],
  );
  const search = applyListingFilters(
    datasets.products.rows,
    parseListingFilters({ q: "rackmount" }, options),
  );
  assert.deepEqual(
    search.items.map((r) => r.slug),
    ["truenas-mini-r"],
  );
  // A Smart Home protocol filter matches nothing — none recorded.
  const matter = applyListingFilters(
    datasets.products.rows,
    parseListingFilters({ protocol: "matter" }, options),
  );
  assert.equal(matter.total, 0);
});

test("search summaries and catalogue search stay NAS-only", () => {
  assert.equal(NAS_PRODUCT_SEARCH_SUMMARIES.length, 16);
  assert.equal(NAS_BRAND_SEARCH_SUMMARIES.length, 8);
  for (const summary of NAS_PRODUCT_SEARCH_SUMMARIES) {
    assert.equal(summary.pricePosition, null, summary.slug);
    assert.match(summary.image.src, /^\/images\/products\//);
    assert.equal(summary.href, `/products/${summary.slug}`);
  }
  const result = searchNasCatalogue("synology ds925");
  assert.deepEqual(
    result.products.items.map((r) => r.slug),
    ["synology-ds925-plus"],
  );
  assert.ok(
    searchNasCatalogue("synology").brands.some((r) => r.slug === "synology"),
  );
  const typeResult = searchNasCatalogue("nas devices");
  assert.deepEqual(
    typeResult.categories.map((c) => c.slug),
    ["nas-device"],
  );
});

test("compatibility entries are picker-shaped with seed specs", () => {
  assert.equal(NAS_COMPATIBILITY_PRODUCTS.length, 16);
  assert.deepEqual(NAS_COMPATIBILITY_CATALOGUE.typeOptions, ["nas-device"]);
  for (const entry of NAS_COMPATIBILITY_PRODUCTS) {
    assert.equal(entry.category_id, "nas-storage", entry.slug);
    assert.equal(entry.product_type_id, "nas-device", entry.slug);
    assert.equal(entry.productTypeSlug, "nas-device", entry.slug);
    assert.equal(entry.source, "nas-seed", entry.slug);
    assert.match(entry.image.src, /^\/images\/products\//);
    assert.ok(entry.specs.drive_bays > 0, entry.slug);
    assert.ok(entry.specs.drive_interface, entry.slug);
  }
  const picked = searchCompatibilityProducts(NAS_COMPATIBILITY_PRODUCTS, {
    q: "qnap",
    type: "nas-device",
  });
  assert.equal(picked.total, 2);

  const entry = getNasCompatibilityProductBySlug("synology-ds925-plus");
  assert.equal(entry.brandName, "Synology");
  const specs = getNasCompatibilityProductSpecs("synology-ds925-plus");
  assert.equal(specs.get("drive_bays").value, 4);
  assert.equal(specs.get("drive_bays").is_verified, true);
  assert.equal(specs.get("drive_bays").revalidationPending, true);
  // Missing spec stays absent so the engine reports Unknown.
  const qnapSpecs = getNasCompatibilityProductSpecs("qnap-ts-464");
  assert.equal(qnapSpecs.has("noise_level_db"), false);
  assert.equal(getNasCompatibilityProductSpecs("nope").size, 0);
});

test("compare entries run through the shared compare engine", () => {
  const entry = getNasCompareEntry("synology-ds925-plus");
  assert.equal(entry.definitions.length, 12);
  assert.equal(entry.specRows.length, entry.specs.length);
  assert.ok(entry.sources.length >= 1);
  assert.match(entry.image.src, /^\/images\/products\//);
  assert.equal(getNasCompareEntry("nope"), null);

  const result = compareProducts(
    buildNasComparisonInput(["synology-ds925-plus", "qnap-ts-464", "nope"]),
  );
  assert.equal(result.comparable, true);
  assert.equal(result.products.length, 2);
  assert.equal(result.rows.length, 12);
  const bays = result.rows.find((r) => r.definition.key === "drive_bays");
  assert.equal(bays.status, "same");
  // QNAP noise is unrecorded: missing, never a win for Synology.
  const noise = result.rows.find(
    (r) => r.definition.key === "noise_level_db",
  );
  assert.equal(noise.status, "missing");
  assert.deepEqual(noise.leaderProductIds, []);
});
