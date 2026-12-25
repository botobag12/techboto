import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildNasSqlPack,
  buildPackData,
  mapSourceType,
  storedSpecKey,
  uuidv5,
} from "../scripts/generate-nas-supabase-sql.mjs";

const fixture = {
  NAS_CATEGORY: {
    name: "NAS, Storage and Home Servers",
    short_name: "NAS & Storage",
    description: "NAS devices and drives.",
    iconKey: "hard-drive",
  },
  NAS_PRODUCT_TYPES: [
    { slug: "nas-device", name: "NAS devices", description: "NAS" },
    { slug: "nas-hard-drive", name: "NAS hard drives", description: "Drives" },
  ],
  NAS_SPEC_DEFINITIONS: [
    { key: "drive_bays", label: "Drive bays" },
    { key: "capacity_tb", label: "Capacity" },
  ],
  NAS_SEED_BRANDS: [
    {
      slug: "qnap", name: "QNAP", description: "NAS maker",
      website_url: "https://www.qnap.com", country_of_origin: "TW",
      logo_media: {
        storage_path: "brands/nas-batch1-a/qnap-logo.svg",
        alt_text: "QNAP logo", source_name: "QNAP official website",
        original_url: "https://www.qnap.com/logo.svg",
        licence: "Terms of use", licence_evidence_url: "https://www.qnap.com/terms",
        permission_reference: "Editorial/nominative use only.",
        commercial_use_allowed: false, attribution_required: false,
      },
    },
    {
      slug: "western-digital", name: "Western Digital", description: null,
      website_url: null, country_of_origin: null, logo_media: null,
    },
  ],
  NAS_SEED_PRODUCTS: [
    {
      slug: "qnap-ts-264", displayName: "QNAP TS-264", name: "QNAP TS-264",
      model: "TS-264", tagline: "2-bay NAS", description: "A 2-bay NAS.",
      brandSlug: "qnap", brandName: "QNAP", productTypeSlug: "nas-device",
      pricePosition: "similar", releaseDate: null, sourceAccessedAt: "2026-12-24",
      specs: [
        {
          key: "drive_bays", label: "Drive bays", area: "Specifications",
          dataType: "text", value: "2 x 3.5-inch SATA III",
          displayValue: "2 x 3.5-inch SATA III", isKeySpec: true,
          source_title: "QNAP TS-264 specs", source_url: "https://www.qnap.com/ts-264",
          source_type: "manufacturer-product-page", accessed_at: "2026-12-24",
        },
      ],
      sources: [
        {
          title: "QNAP TS-264 specs", publisher: "QNAP",
          url: "https://www.qnap.com/ts-264",
          source_type: "manufacturer-product-page",
          accessed_at: "2026-12-24", notes: null,
        },
      ],
      media: {
        storage_path: "products/nas-batch1-a/qnap-ts-264.jpg",
        alt_text: "QNAP TS-264 product photo", source_name: "QNAP official website",
        original_url: "https://www.qnap.com/ts-264.jpg",
        licence: "Terms of use", licence_evidence_url: "https://www.qnap.com/terms",
        permission_reference: "Editorial/nominative use only.",
        commercial_use_allowed: false, attribution_required: false,
      },
    },
    {
      slug: "wd-red-plus-4tb", displayName: "WD Red Plus 4TB",
      name: "WD Red Plus 4TB", model: "WD40EFPX", tagline: "NAS drive",
      description: "A NAS hard drive.", brandSlug: "western-digital",
      brandName: "Western Digital", productTypeSlug: "nas-hard-drive",
      pricePosition: "cheaper", releaseDate: null,
      sourceAccessedAt: "2026-12-24",
      specs: [
        {
          key: "capacity_tb", label: "Capacity", area: "Specifications",
          dataType: "number", value: 4, displayValue: "4 TB",
          source_title: "WD Red Plus datasheet",
          source_url: "https://www.westerndigital.com/red-plus.pdf",
          source_type: "manufacturer-datasheet", accessed_at: "2026-12-24",
        },
      ],
      sources: [
        {
          title: "WD Red Plus datasheet", publisher: "Western Digital",
          url: "https://www.westerndigital.com/red-plus.pdf",
          source_type: "manufacturer-datasheet",
          accessed_at: "2026-12-24", notes: null,
        },
      ],
      media: null,
    },
  ],
};

test("source types map to database CHECK values, originals preserved", () => {
  assert.equal(mapSourceType("manufacturer_spec_sheet"), "manufacturer_spec_sheet");
  assert.equal(mapSourceType("manufacturer-datasheet"), "manufacturer_spec_sheet");
  assert.equal(mapSourceType("manufacturer-manual"), "manual");
  assert.equal(mapSourceType("manufacturer-product-page"), "manufacturer_website");
  assert.equal(mapSourceType("press_release"), "press_release");
});

test("legacy typed NAS-device keys use _detail, other types keep canonical", () => {
  assert.equal(storedSpecKey("nas-device", "drive_bays"), "drive_bays_detail");
  assert.equal(storedSpecKey("nas-device", "cpu_model"), "cpu_model");
  assert.equal(storedSpecKey("nas-hard-drive", "drive_bays"), "drive_bays");
});

test("pack data unions spec sources and counts honestly", () => {
  const data = buildPackData(fixture);
  assert.equal(data.manifest.brands, 2);
  assert.equal(data.manifest.products, 2);
  // Product and spec sources dedupe to one row per product.
  assert.equal(data.manifest.sources, 2);
  assert.equal(data.manifest.productMedia, 1);
  assert.equal(data.manifest.productsWithoutMedia, 1);
  assert.equal(data.manifest.brandLogos, 1);
  assert.equal(data.manifest.brandsWithoutLogo, 1);
  const wdSource = data.sources.find((s) => s.productSlug === "wd-red-plus-4tb");
  assert.equal(wdSource.sourceType, "manufacturer_spec_sheet");
  assert.match(wdSource.notes, /manufacturer-datasheet/);
});

test("generated SQL is deterministic, idempotent and non-destructive", () => {
  const first = buildNasSqlPack(buildPackData(fixture));
  const second = buildNasSqlPack(buildPackData(fixture));
  assert.deepEqual([...first.keys()], [...second.keys()]);
  for (const [name, content] of first) {
    assert.equal(content, second.get(name), name);
    assert.doesNotMatch(content, /^\s*(DELETE|TRUNCATE)\b/im, name);
    assert.doesNotMatch(content, /DROP\s+TABLE/i, name);
  }
  const order = [...first.keys()].filter((n) => n.endsWith(".sql"));
  assert.deepEqual(order, [
    "00_preflight.sql",
    "01_taxonomy_brands.sql",
    "02_products.sql",
    "03_spec_definitions.sql",
    "04_sources.sql",
    "05_specs.sql",
    "06_media_logos.sql",
    "07_verify_publish.sql",
    "08_verification.sql",
    "09_archive_legacy_extras.sql",
  ]);
  for (const name of order.slice(1, 8)) {
    assert.match(first.get(name), /BEGIN;/, name);
    assert.match(first.get(name), /COMMIT;/, name);
    assert.match(first.get(name), /ON CONFLICT/, name);
  }
  assert.match(first.get("09_archive_legacy_extras.sql"), /BEGIN;/);
  assert.match(first.get("09_archive_legacy_extras.sql"), /COMMIT;/);
  assert.match(first.get("09_archive_legacy_extras.sql"), /status = 'archived'/);
  // Licence truth is never upgraded; publish records the override.
  assert.match(first.get("06_media_logos.sql"), /FALSE/);
  assert.doesNotMatch(first.get("06_media_logos.sql"), /commercial_use_allowed = TRUE/);
  assert.match(first.get("07_verify_publish.sql"), /licence_override_reason/);
  assert.match(first.get("07_verify_publish.sql"), /bulk_operation/);
  // Exact prices never appear; only relative position.
  assert.doesNotMatch(first.get("02_products.sql"), /price_amount|exact_price/);
  assert.match(first.get("README.md"), /Exact run order/);
  assert.match(first.get("README.md"), /0024_site_isolation\.sql/);
  // Exact legacy TrueNAS reclassification only; other mismatches stop.
  assert.match(first.get("02_products.sql"), /truenas-mini-r/);
  assert.match(first.get("02_products.sql"), /truenas-mini-x-plus/);
  assert.match(first.get("05_specs.sql"), /legacy TrueNAS spec has no home-server definition/);
  assert.match(first.get("03_spec_definitions.sql"), /max_network_speed_gbps/);
  assert.match(first.get("02_products.sql"), /DISABLE TRIGGER trg_products_guard_type/);
  assert.match(first.get("02_products.sql"), /ENABLE TRIGGER trg_products_guard_type/);
  const sourceIds = [...first.get("04_sources.sql").matchAll(/\('([0-9a-f-]{36})', '/g)].map((m) => m[1]);
  assert.equal(new Set(sourceIds).size, sourceIds.length);
});

test("interim pack is stamped do-not-run", () => {
  const files = buildNasSqlPack(buildPackData(fixture), { interim: true });
  assert.match(files.get("README.md"), /DO NOT RUN/);
  assert.match(files.get("00_preflight.sql"), /DO NOT RUN/);
});

test("deterministic ids match the legacy seed scheme", () => {
  assert.equal(uuidv5("brand:qnap"), uuidv5("brand:qnap"));
  assert.notEqual(uuidv5("brand:qnap"), uuidv5("product:qnap"));
  assert.match(
    uuidv5("brand:qnap"),
    /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
});

test("migration 0024 is idempotent-shaped and non-destructive", () => {
  const sql = readFileSync(
    new URL("../supabase/migrations/0024_site_isolation.sql", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(sql, /^\s*(DELETE|TRUNCATE)\b/im);
  assert.doesNotMatch(sql, /DROP\s+TABLE/i);
  assert.match(sql, /ADD COLUMN IF NOT EXISTS site_key/);
  assert.match(sql, /directory_basic_site_entity_slug_unique/);
  assert.match(sql, /PRIMARY KEY \(site_key, day, path_group\)/);
  assert.match(sql, /PRIMARY KEY \(brand_id, site_key\)/);
  assert.match(sql, /guard_relationship_same_category/);
  assert.match(sql, /BEGIN;/);
  assert.match(sql, /COMMIT;/);
});
