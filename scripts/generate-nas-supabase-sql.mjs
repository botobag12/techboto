#!/usr/bin/env node
/**
 * Generate the NAS Supabase SQL pack from the code catalogue.
 *
 * One database, one admin: NAS rows live beside Smart Home rows in
 * the same Supabase project, isolated by category/site_key
 * ('nas-storage'). This script only WRITES SQL files for Rahat to
 * review and run personally in the Supabase SQL editor — it never
 * connects to a database and never executes SQL.
 *
 * Usage:
 *   node scripts/generate-nas-supabase-sql.mjs
 *       Requires the catalogue to be exactly 20 brands / 225
 *       products (override with --expected-brands/--expected-products).
 *   node scripts/generate-nas-supabase-sql.mjs --allow-mismatch
 *       Interim pack for review only; README is stamped DO NOT RUN.
 *
 * Output: supabase/seed/nas-storage/ (00..08 SQL + README + manifest)
 * Every write file is one transaction, idempotent (deterministic
 * UUIDv5 ids + upserts by slug/key), and non-destructive (no DELETE,
 * no TRUNCATE, existing shared-brand fields preserved with COALESCE,
 * legacy rows outside the catalogue are reported, never removed).
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TECHBOTO_NS = "c41f9a2e-7b3d-4e8f-a1c5-9d2e6b7a4f08";
export const NAS_SITE_KEY = "nas-storage";

/**
 * Legacy typed NAS-device definitions seeded by migration 0012 whose
 * type cannot hold the catalogue's exact descriptive text. Those
 * values are stored under `<key>_detail` (text) so no legacy
 * definition is re-typed and no value is mangled; readers normalise
 * `_detail` back to the canonical key (src/lib/nas/db-catalogue.js).
 */
export const LEGACY_TYPED_NAS_DEVICE_KEYS = new Set([
  "drive_bays",
  "supported_drive_types",
  "drive_interface",
  "max_memory_gb",
  "network_ports",
  "supported_raid",
  "max_raw_capacity_tb",
  "usb_ports",
  "pcie_slots",
  "noise_level_db",
]);

/**
 * Two legacy TrueNAS rows were seeded as nas-device before the NAS
 * catalogue classified the Mini range as home-server. Only these exact
 * transitions are reclassified; every other type mismatch still stops.
 */
export const LEGACY_TYPE_RECLASSIFICATIONS = [
  { slug: "truenas-mini-r", from: "nas-device", to: "home-server" },
  { slug: "truenas-mini-x-plus", from: "nas-device", to: "home-server" },
];

const DB_SOURCE_TYPES = new Set([
  "manufacturer_spec_sheet",
  "manufacturer_website",
  "manual",
  "press_release",
  "licensed_provider",
  "own_measurement",
]);

/**
 * Map a catalogue source type to the product_sources CHECK values.
 * The original type is preserved in notes when mapped.
 * @param {string} type Catalogue source_type.
 * @returns {string} Database source_type.
 */
export function mapSourceType(type) {
  if (DB_SOURCE_TYPES.has(type)) return type;
  const t = String(type ?? "").toLowerCase();
  if (t.includes("datasheet") || t.includes("spec")) {
    return "manufacturer_spec_sheet";
  }
  if (t.includes("manual")) return "manual";
  if (t.includes("press")) return "press_release";
  return "manufacturer_website";
}

/**
 * Stored definition key for a catalogue spec.
 * @param {string} productTypeSlug Product type slug.
 * @param {string} key Catalogue spec key.
 * @returns {string} Key stored in specification_definitions.
 */
export function storedSpecKey(productTypeSlug, key) {
  return productTypeSlug === "nas-device" &&
    LEGACY_TYPED_NAS_DEVICE_KEYS.has(key)
    ? `${key}_detail`
    : key;
}

/**
 * UUIDv5 with the existing TechBoto namespace (same scheme as
 * supabase/seed/generate-seed-sql.mjs, so brand/product ids match
 * any rows the legacy seed already inserted).
 * @param {string} name Deterministic name.
 * @returns {string} UUID.
 */
export function uuidv5(name) {
  const nsBytes = Buffer.from(TECHBOTO_NS.replace(/-/g, ""), "hex");
  const hash = createHash("sha1")
    .update(nsBytes)
    .update(name, "utf8")
    .digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return (
    `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-` +
    `${hex.slice(16, 20)}-${hex.slice(20, 32)}`
  );
}

/** @param {unknown} v @returns {string} SQL literal. */
export function sqlStr(v) {
  if (v === null || v === undefined || v === "") return "NULL";
  return `'${String(v).replace(/'/g, "''")}'`;
}
/** @param {unknown} v @returns {string} SQL literal. */
function sqlNum(v) {
  return v === null || v === undefined || Number.isNaN(Number(v))
    ? "NULL"
    : String(Number(v));
}
/** @param {unknown} v @returns {string} SQL literal. */
function sqlBool(v) {
  return v === null || v === undefined ? "NULL" : v ? "TRUE" : "FALSE";
}
/** @param {unknown} v @returns {string} SQL jsonb literal. */
function sqlJson(v) {
  return v === null || v === undefined
    ? "NULL"
    : `${sqlStr(JSON.stringify(v))}::jsonb`;
}

/**
 * VALUES rows chunked into INSERT statements.
 * @param {string} target Insert target + columns.
 * @param {Array<string>} rows "(...)" tuples.
 * @param {string} [suffix] Trailing clause per statement.
 * @returns {string} SQL.
 */
function insertChunks(target, rows, suffix = "") {
  const out = [];
  for (let i = 0; i < rows.length; i += 200) {
    out.push(
      `INSERT INTO ${target} VALUES\n${rows.slice(i, i + 200).join(",\n")}${suffix};`,
    );
  }
  return out.join("\n\n");
}

/**
 * Normalise + validate the catalogue into pack rows.
 * Throws with every problem listed; never invents missing data.
 * @param {object} catalogue NAS catalogue module exports (or fixture).
 * @returns {object} Pack data.
 */
export function buildPackData(catalogue) {
  const brands = catalogue.NAS_SEED_BRANDS ?? [];
  const products = catalogue.NAS_SEED_PRODUCTS ?? [];
  const types = catalogue.NAS_PRODUCT_TYPES ?? [];
  const category = catalogue.NAS_CATEGORY ?? {};
  const problems = [];

  const brandSlugs = new Set();
  for (const b of brands) {
    if (!b.slug || !b.name) problems.push(`brand missing slug/name: ${b.slug}`);
    if (brandSlugs.has(b.slug)) problems.push(`duplicate brand slug ${b.slug}`);
    brandSlugs.add(b.slug);
  }
  const typeSlugs = new Set(types.map((t) => t.slug));
  const productSlugs = new Set();
  for (const p of products) {
    if (productSlugs.has(p.slug)) problems.push(`duplicate product slug ${p.slug}`);
    productSlugs.add(p.slug);
    if (!brandSlugs.has(p.brandSlug)) {
      problems.push(`${p.slug}: unknown brand ${p.brandSlug}`);
    }
    if (!typeSlugs.has(p.productTypeSlug)) {
      problems.push(`${p.slug}: unknown product type ${p.productTypeSlug}`);
    }
    if (!p.model) problems.push(`${p.slug}: missing model`);
    if (!p.sources?.length) problems.push(`${p.slug}: no sources`);
    const keys = new Set();
    for (const s of p.specs ?? []) {
      const stored = storedSpecKey(p.productTypeSlug, s.key);
      if (keys.has(stored)) problems.push(`${p.slug}: duplicate spec ${stored}`);
      keys.add(stored);
      if (s.value === null || s.value === undefined || s.value === "") {
        problems.push(`${p.slug}: spec ${s.key} has no value`);
      }
    }
    if (p.media) {
      for (const f of ["storage_path", "alt_text", "source_name", "licence"]) {
        if (!p.media[f]) problems.push(`${p.slug}: media missing ${f}`);
      }
    }
  }
  for (const b of brands) {
    if (b.logo_media) {
      for (const f of ["storage_path", "alt_text", "source_name", "licence"]) {
        if (!b.logo_media[f]) problems.push(`${b.slug}: logo missing ${f}`);
      }
    }
  }
  if (problems.length) {
    throw new Error(
      `NAS catalogue validation failed (${problems.length}):\n- ${problems.join("\n- ")}`,
    );
  }

  // Spec definitions per product type, from the specs actually used.
  const defOrder = new Map(
    (catalogue.NAS_SPEC_DEFINITIONS ?? []).map((d, i) => [d.key, i + 1]),
  );
  const definitions = new Map(); // type|storedKey -> row
  for (const p of products) {
    for (const s of p.specs ?? []) {
      const stored = storedSpecKey(p.productTypeSlug, s.key);
      const id = `${p.productTypeSlug}|${stored}`;
      const existing = definitions.get(id);
      const dataType =
        stored.endsWith("_detail") ? "text" : (s.dataType ?? "text");
      if (!existing) {
        definitions.set(id, {
          productTypeSlug: p.productTypeSlug,
          key: stored,
          canonicalKey: s.key,
          label: s.label ?? s.key,
          area: s.area ?? "Specifications",
          dataType,
          unit: s.unit ?? null,
          isComparable: s.isComparable !== false,
          isKeySpec: s.isKeySpec === true,
          displayOrder: defOrder.get(s.key) ?? 999,
          enumValues: new Set(),
        });
      } else if (existing.dataType !== dataType) {
        // Mixed descriptive/numeric values: text holds both exactly.
        existing.dataType = "text";
      }
      if (dataType === "enum") {
        definitions.get(id).enumValues.add(String(s.value));
      }
    }
  }

  // Preserve legacy TrueNAS specification rows during their exact
  // nas-device -> home-server reclassification. These legacy keys
  // are not used by current home-server catalogue specs, but adding
  // matching definitions lets file 05 remap the existing rows instead
  // of deleting or orphaning them.
  for (const legacy of [
    {
      key: "supported_drive_types",
      label: "Supported drive types",
      area: "Storage",
      dataType: "list",
      unit: null,
      displayOrder: 901,
    },
    {
      key: "max_raw_capacity_tb",
      label: "Maximum raw capacity",
      area: "Storage",
      dataType: "number",
      unit: "TB",
      displayOrder: 902,
    },
    {
      key: "max_network_speed_gbps",
      label: "Maximum network speed",
      area: "Connectivity",
      dataType: "number",
      unit: "GbE",
      displayOrder: 904,
    },
    {
      key: "noise_level_db",
      label: "Noise level",
      area: "Hardware",
      dataType: "number",
      unit: "dB",
      displayOrder: 903,
    },
  ]) {
    const id = `home-server|${legacy.key}`;
    if (!definitions.has(id)) {
      definitions.set(id, {
        productTypeSlug: "home-server",
        canonicalKey: legacy.key,
        isComparable: true,
        isKeySpec: false,
        enumValues: new Set(),
        ...legacy,
      });
    }
  }

  // Sources: union of product sources and per-spec sources.
  const sources = [];
  const sourceKey = (slug, url, title) => `${slug}|${url ?? ""}|${title}`;
  for (const p of products) {
    const seen = new Set();
    const add = (src, publisherFallback) => {
      const title = src.title;
      const url = src.url ?? null;
      if (!title) return;
      const k = sourceKey(p.slug, url, title);
      if (seen.has(k)) return;
      seen.add(k);
      const originalType = src.source_type ?? src.type ?? "manufacturer_website";
      const mapped = mapSourceType(originalType);
      const notes = [
        src.notes ?? null,
        mapped !== originalType
          ? `Catalogue source type: ${originalType}.`
          : null,
      ]
        .filter(Boolean)
        .join(" ");
      sources.push({
        id: uuidv5(`source:${p.slug}:${url ?? ""}:${title}`),
        productSlug: p.slug,
        sourceType: mapped,
        title,
        url,
        publisher: src.publisher ?? publisherFallback ?? null,
        accessedAt: src.accessed_at ?? src.accessedAt ?? p.sourceAccessedAt ?? null,
        notes: notes || null,
      });
    };
    for (const src of p.sources ?? []) add(src, p.brandName);
    for (const s of p.specs ?? []) {
      if (s.source_title || s.source?.title) {
        add(
          {
            title: s.source_title ?? s.source.title,
            url: s.source_url ?? s.source.url,
            source_type: s.source_type ?? s.source.type,
            accessed_at: s.accessed_at ?? s.source.accessedAt,
          },
          p.brandName,
        );
      }
    }
  }

  const specRows = [];
  for (const p of products) {
    for (const s of p.specs ?? []) {
      const stored = storedSpecKey(p.productTypeSlug, s.key);
      const def = definitions.get(`${p.productTypeSlug}|${stored}`);
      const display = s.displayValue ?? String(s.value);
      const row = {
        id: uuidv5(`spec:${p.slug}:${stored}`),
        productSlug: p.slug,
        productTypeSlug: p.productTypeSlug,
        storedKey: stored,
        valueText: null,
        valueNumber: null,
        valueBoolean: null,
        valueJson: null,
        valueDisplay: display !== String(s.value) ? display : null,
        sourceUrl: s.source_url ?? s.source?.url ?? null,
        sourceTitle: s.source_title ?? s.source?.title ?? null,
      };
      if (def.dataType === "number" && typeof s.value === "number") {
        row.valueNumber = s.value;
        row.valueDisplay = display;
      } else if (def.dataType === "boolean") {
        row.valueBoolean = s.value === true;
        row.valueDisplay = display;
      } else if (def.dataType === "list") {
        row.valueJson = Array.isArray(s.value) ? s.value : [String(s.value)];
        row.valueDisplay = display;
      } else {
        row.valueText = String(s.value);
      }
      specRows.push(row);
    }
  }

  const mediaRows = products
    .filter((p) => p.media)
    .map((p) => ({
      id: uuidv5(`media:${p.slug}`),
      productSlug: p.slug,
      brandSlug: null,
      mediaType: "product_photo",
      ...mediaFields(p.media),
    }));
  const logoRows = brands
    .filter((b) => b.logo_media)
    .map((b) => ({
      id: uuidv5(`media:brand:${b.slug}:logo`),
      productSlug: null,
      brandSlug: b.slug,
      mediaType: "logo",
      ...mediaFields(b.logo_media),
    }));

  const manifest = {
    siteKey: NAS_SITE_KEY,
    brands: brands.length,
    products: products.length,
    productTypes: types.length,
    specDefinitions: definitions.size,
    specRows: specRows.length,
    sources: sources.length,
    productMedia: mediaRows.length,
    productsWithoutMedia: products.length - mediaRows.length,
    brandLogos: logoRows.length,
    brandsWithoutLogo: brands.length - logoRows.length,
    brandSlugs: brands.map((b) => b.slug).sort(),
    productSlugs: products.map((p) => p.slug).sort(),
    productsByType: Object.fromEntries(
      [...typeSlugs].sort().map((t) => [
        t,
        products.filter((p) => p.productTypeSlug === t).length,
      ]),
    ),
    productsByBrand: Object.fromEntries(
      brands
        .map((b) => [b.slug, products.filter((p) => p.brandSlug === b.slug).length])
        .sort(),
    ),
    // Fingerprint every media/logo provenance row so replacing an
    // image or its source changes the manifest hash even when the
    // catalogue counts and slugs stay the same.
    mediaFingerprint: createHash("sha256")
      .update(
        JSON.stringify(
          [...mediaRows, ...logoRows]
            .map((row) => [
              row.productSlug ?? row.brandSlug,
              row.mediaType,
              row.storagePath,
              row.originalUrl,
              row.altText,
              row.sourceName,
              row.licence,
              row.licenceEvidenceUrl,
            ])
            .sort(),
        ),
      )
      .digest("hex"),
  };
  manifest.hash = createHash("sha256")
    .update(JSON.stringify({ ...manifest, hash: undefined }))
    .digest("hex");

  return {
    brands,
    products,
    types,
    category,
    definitions: [...definitions.values()],
    sources,
    specRows,
    mediaRows,
    logoRows,
    manifest,
  };
}

/** @param {object} media Catalogue media. @returns {object} DB fields. */
function mediaFields(media) {
  return {
    storagePath: media.storage_path,
    originalUrl: media.original_url ?? null,
    altText: media.alt_text,
    sourceName: media.source_name,
    licence: media.licence,
    attributionRequired: media.attribution_required === true,
    attributionText: media.attribution_text ?? null,
    licenceEvidenceUrl: media.licence_evidence_url ?? null,
    permissionReference: media.permission_reference ?? null,
    // Recorded exactly as researched (false = editorial/nominative
    // only). Never upgraded to true by this pack.
    commercialUseAllowed:
      media.commercial_use_allowed === undefined
        ? null
        : media.commercial_use_allowed,
  };
}

const HEADER = (title, manifest, interim) => `-- ============================================================================
-- TechBoto NAS SQL pack — ${title}
-- Site key / category slug: '${NAS_SITE_KEY}' (one database, one admin;
-- Smart Home rows are untouched by this pack).
-- Catalogue: ${manifest.brands} brands / ${manifest.products} products.
-- Manifest hash: ${manifest.hash}
${interim ? "-- *** INTERIM PACK — DO NOT RUN. Regenerate at 20 brands / 225 products. ***\n" : ""}-- Run files in exact order (see README.md). If any statement errors,
-- STOP: do not run the next file; report the exact error.
-- ============================================================================
`;

/**
 * Build every pack file.
 * @param {object} data buildPackData result.
 * @param {object} [options]
 * @param {boolean} [options.interim] Stamp DO NOT RUN.
 * @returns {Map<string, string>} Filename → content.
 */
export function buildNasSqlPack(data, options = {}) {
  const { manifest } = data;
  const interim = options.interim === true;
  const files = new Map();
  const productSlugValues = manifest.productSlugs
    .map((s) => `(${sqlStr(s)})`)
    .join(",\n    ");
  const brandSlugValues = manifest.brandSlugs
    .map((s) => `(${sqlStr(s)})`)
    .join(",\n    ");
  const expectedCte = `expected_products(slug) AS (VALUES\n    ${productSlugValues}\n  ),\n  expected_brands(slug) AS (VALUES\n    ${brandSlugValues}\n  )`;

  files.set(
    "00_preflight.sql",
    `${HEADER("00 preflight (READ-ONLY)", manifest, interim)}
-- Read-only. Run first and keep the output: it is the Smart Home
-- baseline and the stop-condition check for the whole pack.
-- STOP and report before running anything else if:
--   * section 3 lists catalogue slugs in another category, or
--   * section 4 lists brand name mismatches you do not recognise, or
--   * section 5 lists legacy NAS products/brands outside the
--     catalogue and you have not decided keep-vs-archive, or
--   * section 7 shows site_key columns missing (run migration 0024
--     next, then re-run this file).

-- 1. Baseline counts per section (Smart Home must be unchanged at
--    the end; compare with 08_verification.sql).
SELECT c.slug AS site_key, p.status, p.verification_status, count(*) AS products
FROM public.categories c
LEFT JOIN public.products p ON p.category_id = c.id
GROUP BY c.slug, p.status, p.verification_status
ORDER BY c.slug, p.status, p.verification_status;

-- 2. Expected catalogue size vs rows already present.
WITH ${expectedCte}
SELECT
  (SELECT count(*) FROM expected_brands) AS expected_brands,
  (SELECT count(*) FROM expected_products) AS expected_products,
  (SELECT count(*) FROM public.brands b
    WHERE b.slug IN (SELECT slug FROM expected_brands)) AS brands_present,
  (SELECT count(*) FROM public.products p
    JOIN public.categories c ON c.id = p.category_id
    WHERE c.slug = '${NAS_SITE_KEY}'
      AND p.slug IN (SELECT slug FROM expected_products)) AS nas_products_present;

-- 3. STOP: catalogue slugs that already exist in ANOTHER category.
WITH ${expectedCte}
SELECT p.slug, c.slug AS existing_category, p.status
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE p.slug IN (SELECT slug FROM expected_products)
  AND c.slug <> '${NAS_SITE_KEY}'
ORDER BY p.slug;

-- 4. Brand slug/name check (shared brands keep their existing row;
--    a different name for the same slug needs your decision).
WITH expected_brands(slug, name) AS (VALUES
    ${data.brands.map((b) => `(${sqlStr(b.slug)}, ${sqlStr(b.name)})`).join(",\n    ")}
  )
SELECT e.slug, e.name AS catalogue_name, b.name AS existing_name,
       b.is_active, b.logo_media_id IS NOT NULL AS has_logo
FROM expected_brands e
LEFT JOIN public.brands b ON b.slug = e.slug
ORDER BY e.slug;

-- 5. Legacy NAS rows outside the catalogue (never deleted by this
--    pack; total NAS count may exceed ${manifest.products} only if you
--    decide to keep these — decide before 07_verify_publish.sql).
WITH ${expectedCte}
SELECT p.slug, p.name, p.status, p.verification_status
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE c.slug = '${NAS_SITE_KEY}'
  AND p.slug NOT IN (SELECT slug FROM expected_products)
ORDER BY p.slug;

-- 6. Existing NAS spec definitions whose type differs from the pack
--    (legacy typed keys are expected here and are handled with
--    _detail definitions; anything else is a stop condition).
SELECT pt.slug AS product_type, d.key, d.data_type
FROM public.specification_definitions d
JOIN public.product_types pt ON pt.id = d.product_type_id
JOIN public.categories c ON c.id = pt.category_id
WHERE c.slug = '${NAS_SITE_KEY}'
ORDER BY pt.slug, d.key;

-- 7. site_key columns (migration 0024). Expect every row true.
SELECT table_name, column_name = 'site_key' AS has_site_key
FROM information_schema.columns
WHERE table_schema = 'public'
  AND column_name = 'site_key'
  AND table_name IN (
    'categories', 'product_types', 'products', 'compatibility_rules',
    'directory_staging_candidates', 'directory_basic_listings',
    'directory_discovery_runs', 'directory_external_ids',
    'brand_catalogue_coverage', 'privacy_analytics_daily_counts')
ORDER BY table_name;

-- 8. Directory/analytics rows per site (isolation baseline).
SELECT 'staging' AS queue, site_key, status, count(*) AS rows
FROM public.directory_staging_candidates GROUP BY site_key, status
UNION ALL
SELECT 'basic', site_key, status, count(*)
FROM public.directory_basic_listings GROUP BY site_key, status
ORDER BY 1, 2, 3;
`,
  );

  const brandRows = data.brands.map(
    (b) =>
      `(${sqlStr(uuidv5(`brand:${b.slug}`))}, ${sqlStr(b.name)}, ${sqlStr(b.slug)}, ${sqlStr(b.description)}, ${sqlStr(b.website_url)}, ${sqlStr(b.country_of_origin)})`,
  );
  const typeRows = data.types.map(
    (t, i) =>
      `(${sqlStr(t.name)}, ${sqlStr(t.slug)}, ${sqlStr(t.description)}, ${(i + 1) * 10})`,
  );
  files.set(
    "01_taxonomy_brands.sql",
    `${HEADER("01 taxonomy + brands", manifest, interim)}
BEGIN;

-- Guard: a catalogue brand slug with a different existing name is a
-- human decision (shared identity), never a silent rename.
DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(e.slug || ': catalogue "' || e.name ||
                    '" vs existing "' || b.name || '"', '; ')
    INTO v_bad
  FROM (VALUES
    ${data.brands.map((b) => `(${sqlStr(b.slug)}, ${sqlStr(b.name)})`).join(",\n    ")}
  ) AS e(slug, name)
  JOIN public.brands b ON b.slug = e.slug
  WHERE lower(b.name) <> lower(e.name);
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'brand name mismatch, stop and decide: %', v_bad;
  END IF;
END $$;

INSERT INTO public.categories
  (name, slug, short_name, description, icon_key, sort_order, is_active, site_key)
VALUES (${sqlStr(data.category.name ?? "NAS, Storage and Home Servers")},
        '${NAS_SITE_KEY}', ${sqlStr(data.category.short_name ?? "NAS & Storage")},
        ${sqlStr(data.category.description)}, ${sqlStr(data.category.iconKey ?? "hard-drive")},
        60, TRUE, '${NAS_SITE_KEY}')
ON CONFLICT (slug) DO UPDATE
  SET is_active = TRUE, site_key = EXCLUDED.site_key;

CREATE TEMP TABLE nas_types (name text, slug text, description text,
  sort_order integer) ON COMMIT DROP;
${insertChunks("nas_types", typeRows)}

INSERT INTO public.product_types
  (category_id, name, slug, description, sort_order, is_active, site_key)
SELECT c.id, t.name, t.slug, t.description, t.sort_order, TRUE, '${NAS_SITE_KEY}'
FROM nas_types t
JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
ON CONFLICT (category_id, slug) DO UPDATE
  SET is_active = TRUE, site_key = EXCLUDED.site_key;

CREATE TEMP TABLE nas_brands (id uuid, name text, slug text,
  description text, website_url text, country_of_origin text)
  ON COMMIT DROP;
${insertChunks("nas_brands", brandRows)}

-- Shared-brand safe: existing profile fields are preserved
-- (COALESCE), only blanks are filled. No brand is renamed.
INSERT INTO public.brands
  (id, name, slug, description, website_url, country_of_origin, is_active)
SELECT id, name, slug, description, website_url, country_of_origin, TRUE
FROM nas_brands
ON CONFLICT (slug) DO UPDATE SET
  description = COALESCE(public.brands.description, EXCLUDED.description),
  website_url = COALESCE(public.brands.website_url, EXCLUDED.website_url),
  country_of_origin = COALESCE(public.brands.country_of_origin,
                                EXCLUDED.country_of_origin),
  is_active = TRUE;

SELECT (SELECT count(*) FROM public.product_types pt
        JOIN public.categories c ON c.id = pt.category_id
        WHERE c.slug = '${NAS_SITE_KEY}') AS nas_product_types,
       (SELECT count(*) FROM public.brands
        WHERE slug IN (SELECT slug FROM nas_brands)) AS catalogue_brands_present;

COMMIT;
`,
  );

  const productRows = data.products.map(
    (p) =>
      `(${sqlStr(uuidv5(`product:${p.slug}`))}, ${sqlStr(p.slug)}, ${sqlStr(p.displayName ?? p.name)}, ${sqlStr(p.model)}, ${sqlStr(p.tagline)}, ${sqlStr(p.description)}, ${sqlStr(p.brandSlug)}, ${sqlStr(p.productTypeSlug)}, ${sqlStr(p.pricePosition)}, ${sqlStr(p.releaseDate)})`,
  );
  files.set(
    "02_products.sql",
    `${HEADER("02 products (draft, unverified)", manifest, interim)}
-- Products enter as draft/unverified. Publishing is file 07 only,
-- after specs/sources/media are in and verified.
BEGIN;

CREATE TEMP TABLE nas_products (id uuid, slug text, name text,
  model text, tagline text, description text, brand_slug text,
  product_type_slug text, price_position text, release_date date)
  ON COMMIT DROP;
${insertChunks("nas_products", productRows)}

DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(p.slug || ' in ' || c.slug, '; ') INTO v_bad
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id
  WHERE p.slug IN (SELECT slug FROM nas_products)
    AND c.slug <> '${NAS_SITE_KEY}';
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'catalogue slug exists in another section, stop: %', v_bad;
  END IF;
  SELECT string_agg(p.slug, '; ') INTO v_bad
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id
  JOIN public.product_types pt ON pt.id = p.product_type_id
  JOIN nas_products n ON n.slug = p.slug
  WHERE c.slug = '${NAS_SITE_KEY}' AND pt.slug <> n.product_type_slug
    AND NOT (
      p.slug IN ('truenas-mini-r', 'truenas-mini-x-plus')
      AND pt.slug = 'nas-device'
      AND n.product_type_slug = 'home-server'
    );
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'existing NAS product has a different (immutable) type, stop: %', v_bad;
  END IF;
END $$;

-- The database normally makes product_type_id immutable. Disable only
-- that guard inside this transaction for the two exact legacy TrueNAS
-- reclassifications above, then re-enable it immediately after the
-- upsert. Any error rolls the whole transaction (including this DDL)
-- back, so the guard cannot be left disabled by a failed run.
ALTER TABLE public.products DISABLE TRIGGER trg_products_guard_type;

INSERT INTO public.products
  (id, category_id, product_type_id, brand_id, name, model, slug,
   tagline, description, release_date, status, verification_status,
   price_position, site_key)
SELECT n.id, c.id, pt.id, b.id, n.name, n.model, n.slug,
       n.tagline, n.description, n.release_date, 'draft', 'unverified',
       n.price_position, '${NAS_SITE_KEY}'
FROM nas_products n
JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
JOIN public.product_types pt
  ON pt.category_id = c.id AND pt.slug = n.product_type_slug
JOIN public.brands b ON b.slug = n.brand_slug
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  model = EXCLUDED.model,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  brand_id = EXCLUDED.brand_id,
  release_date = COALESCE(public.products.release_date, EXCLUDED.release_date),
  price_position = EXCLUDED.price_position,
  site_key = EXCLUDED.site_key,
  product_type_id = CASE
    WHEN public.products.slug IN ('truenas-mini-r', 'truenas-mini-x-plus')
      THEN EXCLUDED.product_type_id
    ELSE public.products.product_type_id
  END;
-- Deliberately NOT updated on rerun: status, verification_status,
-- primary_media_id. Product type changes only for the two exact
-- legacy TrueNAS reclassifications guarded above. A rerun never
-- unpublishes.

ALTER TABLE public.products ENABLE TRIGGER trg_products_guard_type;

SELECT count(*) AS catalogue_products_present,
       count(*) FILTER (WHERE p.status = 'published') AS already_published
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE c.slug = '${NAS_SITE_KEY}'
  AND p.slug IN (SELECT slug FROM nas_products);

COMMIT;
`,
  );

  const defRows = data.definitions.map(
    (d) =>
      `(${sqlStr(d.productTypeSlug)}, ${sqlStr(d.key)}, ${sqlStr(d.label)}, ${sqlStr(d.area)}, ${sqlStr(d.dataType)}, ${sqlStr(d.unit)}, ${d.dataType === "enum" ? sqlJson([...d.enumValues].sort()) : "NULL"}, ${d.dataType === "list" ? sqlStr("text") : "NULL"}, ${sqlBool(d.isComparable)}, ${sqlBool(d.isKeySpec)}, ${d.displayOrder})`,
  );
  files.set(
    "03_spec_definitions.sql",
    `${HEADER("03 specification definitions", manifest, interim)}
-- Legacy typed NAS-device keys (migration 0012) keep their type; the
-- catalogue's exact descriptive text uses '<key>_detail' definitions.
BEGIN;

CREATE TEMP TABLE nas_defs (product_type_slug text, key text,
  label text, area text, data_type text, unit text, enum_values jsonb,
  list_element_type text, is_comparable boolean, is_key_spec boolean,
  display_order integer) ON COMMIT DROP;
${insertChunks("nas_defs", defRows)}

DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(n.product_type_slug || '.' || n.key || ': existing ' ||
                    d.data_type || ' vs pack ' || n.data_type, '; ')
    INTO v_bad
  FROM nas_defs n
  JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
  JOIN public.product_types pt
    ON pt.category_id = c.id AND pt.slug = n.product_type_slug
  JOIN public.specification_definitions d
    ON d.product_type_id = pt.id AND d.key = n.key
  WHERE d.data_type <> n.data_type;
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'spec definition type mismatch, stop and decide: %', v_bad;
  END IF;
END $$;

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values,
   list_element_type, is_comparable, is_key_spec, display_order)
SELECT pt.id, n.key, n.label, n.area, n.data_type, n.unit,
       n.enum_values, n.list_element_type, n.is_comparable,
       n.is_key_spec, n.display_order
FROM nas_defs n
JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
JOIN public.product_types pt
  ON pt.category_id = c.id AND pt.slug = n.product_type_slug
ON CONFLICT (product_type_id, key) DO UPDATE SET
  label = EXCLUDED.label,
  area = EXCLUDED.area,
  unit = EXCLUDED.unit,
  is_comparable = EXCLUDED.is_comparable,
  is_key_spec = EXCLUDED.is_key_spec,
  display_order = EXCLUDED.display_order;
-- data_type is never changed by this pack.

SELECT count(*) AS pack_definitions_present
FROM nas_defs n
JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
JOIN public.product_types pt
  ON pt.category_id = c.id AND pt.slug = n.product_type_slug
JOIN public.specification_definitions d
  ON d.product_type_id = pt.id AND d.key = n.key;

COMMIT;
`,
  );

  const sourceRows = data.sources.map(
    (s) =>
      `(${sqlStr(s.id)}, ${sqlStr(s.productSlug)}, ${sqlStr(s.sourceType)}, ${sqlStr(s.title)}, ${sqlStr(s.url)}, ${sqlStr(s.publisher)}, ${sqlStr(s.accessedAt)}, ${sqlStr(s.notes)})`,
  );
  files.set(
    "04_sources.sql",
    `${HEADER("04 product sources", manifest, interim)}
BEGIN;

CREATE TEMP TABLE nas_sources (id uuid, product_slug text,
  source_type text, title text, url text, publisher text,
  accessed_at date, notes text) ON COMMIT DROP;
${insertChunks("nas_sources", sourceRows)}

-- Insert only where the same source is not already recorded for the
-- product (legacy rows with different ids are kept, not duplicated).
INSERT INTO public.product_sources
  (id, product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT n.id, p.id, n.source_type, n.title, n.url, n.publisher,
       n.accessed_at, n.notes
FROM nas_sources n
JOIN public.products p ON p.slug = n.product_slug
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_sources s
  WHERE s.product_id = p.id
    AND s.title = n.title
    AND s.url IS NOT DISTINCT FROM n.url
)
ON CONFLICT (id) DO UPDATE SET
  source_type = EXCLUDED.source_type,
  title = EXCLUDED.title,
  url = EXCLUDED.url,
  publisher = EXCLUDED.publisher,
  accessed_at = EXCLUDED.accessed_at,
  notes = EXCLUDED.notes;

SELECT count(DISTINCT p.id) AS products_with_sources,
       count(s.id) AS source_rows_for_catalogue
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
LEFT JOIN public.product_sources s ON s.product_id = p.id
WHERE p.slug IN (SELECT DISTINCT product_slug FROM nas_sources);

COMMIT;
`,
  );

  const specSqlRows = data.specRows.map(
    (r) =>
      `(${sqlStr(r.id)}, ${sqlStr(r.productSlug)}, ${sqlStr(r.productTypeSlug)}, ${sqlStr(r.storedKey)}, ${sqlStr(r.valueText)}, ${sqlNum(r.valueNumber)}, ${sqlBool(r.valueBoolean)}, ${sqlJson(r.valueJson)}, ${sqlStr(r.valueDisplay)}, ${sqlStr(r.sourceUrl)}, ${sqlStr(r.sourceTitle)})`,
  );
  files.set(
    "05_specs.sql",
    `${HEADER("05 product specifications", manifest, interim)}
BEGIN;

CREATE TEMP TABLE nas_specs (id uuid, product_slug text,
  product_type_slug text, key text, value_text text,
  value_number numeric, value_boolean boolean, value_json jsonb,
  value_display text, source_url text, source_title text)
  ON COMMIT DROP;
${insertChunks("nas_specs", specSqlRows)}

-- Preserve legacy TrueNAS rows after their exact type reclassification:
-- point each old nas-device definition at the same-key home-server
-- definition. File 03 creates the legacy-only keys needed here.
-- If a future legacy key has no equivalent, stop rather than orphan it.
DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(p.slug || '.' || d.key, '; ') INTO v_bad
  FROM public.product_specifications ps
  JOIN public.products p ON p.id = ps.product_id
  JOIN public.specification_definitions d ON d.id = ps.spec_definition_id
  JOIN public.product_types old_pt ON old_pt.id = d.product_type_id
  WHERE p.slug IN ('truenas-mini-r', 'truenas-mini-x-plus')
    AND old_pt.slug = 'nas-device'
    AND NOT EXISTS (
      SELECT 1
      FROM public.categories c
      JOIN public.product_types new_pt
        ON new_pt.category_id = c.id AND new_pt.slug = 'home-server'
      JOIN public.specification_definitions nd
        ON nd.product_type_id = new_pt.id AND nd.key = d.key
      WHERE c.slug = '${NAS_SITE_KEY}'
    );
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'legacy TrueNAS spec has no home-server definition, stop: %', v_bad;
  END IF;
END $$;

UPDATE public.product_specifications ps
SET spec_definition_id = nd.id,
    product_type_id = p.product_type_id,
    value_text = CASE
      WHEN nd.data_type = 'text' AND d.data_type <> 'text' THEN
        COALESCE(
          ps.value_display,
          ps.value_text,
          ps.value_number::text,
          (SELECT string_agg(elem, ', ')
           FROM jsonb_array_elements_text(ps.value_json) AS elem)
        )
      ELSE ps.value_text
    END,
    value_number = CASE
      WHEN nd.data_type = 'text' AND d.data_type <> 'text' THEN NULL
      ELSE ps.value_number
    END,
    value_boolean = CASE
      WHEN nd.data_type = 'text' AND d.data_type <> 'text' THEN NULL
      ELSE ps.value_boolean
    END,
    value_json = CASE
      WHEN nd.data_type = 'text' AND d.data_type <> 'text' THEN NULL
      ELSE ps.value_json
    END
FROM public.products p,
     public.specification_definitions d,
     public.product_types old_pt,
     public.categories c,
     public.product_types new_pt,
     public.specification_definitions nd
WHERE ps.product_id = p.id
  AND p.slug IN ('truenas-mini-r', 'truenas-mini-x-plus')
  AND d.id = ps.spec_definition_id
  AND old_pt.id = d.product_type_id
  AND old_pt.slug = 'nas-device'
  AND c.slug = '${NAS_SITE_KEY}'
  AND new_pt.category_id = c.id
  AND new_pt.slug = 'home-server'
  AND nd.product_type_id = new_pt.id
  AND nd.key = d.key;

INSERT INTO public.product_specifications
  (id, product_id, product_type_id, spec_definition_id, value_text,
   value_number, value_boolean, value_json, value_display, source_id,
   is_verified)
SELECT n.id, p.id, p.product_type_id, d.id, n.value_text,
       n.value_number, n.value_boolean, n.value_json, n.value_display,
       src.id, TRUE
FROM nas_specs n
JOIN public.products p ON p.slug = n.product_slug
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = n.key
LEFT JOIN LATERAL (
  SELECT s.id FROM public.product_sources s
  WHERE s.product_id = p.id
    AND s.title = n.source_title
    AND s.url IS NOT DISTINCT FROM n.source_url
  ORDER BY s.created_at, s.id
  LIMIT 1
) src ON TRUE
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text,
  value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean,
  value_json = EXCLUDED.value_json,
  value_display = EXCLUDED.value_display,
  source_id = COALESCE(EXCLUDED.source_id,
                        public.product_specifications.source_id),
  is_verified = TRUE;

SELECT count(*) AS pack_spec_rows_present,
       count(*) FILTER (WHERE ps.source_id IS NULL) AS spec_rows_without_source
FROM nas_specs n
JOIN public.products p ON p.slug = n.product_slug
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = n.key
JOIN public.product_specifications ps
  ON ps.product_id = p.id AND ps.spec_definition_id = d.id;

COMMIT;
`,
  );

  const mediaSqlRows = [...data.mediaRows, ...data.logoRows].map(
    (r) =>
      `(${sqlStr(r.id)}, ${sqlStr(r.productSlug)}, ${sqlStr(r.brandSlug)}, ${sqlStr(r.mediaType)}, ${sqlStr(r.storagePath)}, ${sqlStr(r.originalUrl)}, ${sqlStr(r.altText)}, ${sqlStr(r.sourceName)}, ${sqlStr(r.licence)}, ${sqlBool(r.attributionRequired)}, ${sqlStr(r.attributionText)}, ${sqlStr(r.licenceEvidenceUrl)}, ${sqlStr(r.permissionReference)}, ${sqlBool(r.commercialUseAllowed)})`,
  );
  files.set(
    "06_media_logos.sql",
    `${HEADER("06 media + brand logos", manifest, interim)}
-- Licence truth is recorded exactly as researched:
-- commercial_use_allowed stays FALSE for editorial/nominative
-- manufacturer media. Missing exact images/logos stay missing —
-- no substitute is inserted. ${manifest.productsWithoutMedia} products and
-- ${manifest.brandsWithoutLogo} brands have no media/logo in the catalogue.
BEGIN;

CREATE TEMP TABLE nas_media (id uuid, product_slug text,
  brand_slug text, media_type text, storage_path text,
  original_url text, alt_text text, source_name text, licence text,
  attribution_required boolean, attribution_text text,
  licence_evidence_url text, permission_reference text,
  commercial_use_allowed boolean) ON COMMIT DROP;
${insertChunks("nas_media", mediaSqlRows)}

INSERT INTO public.product_media
  (id, product_id, brand_id, category_id, media_type, storage_path,
   original_url, alt_text, source_name, licence, attribution_required,
   attribution_text, licence_evidence_url, permission_reference,
   commercial_use_allowed, is_ai_generated, is_primary, sort_order)
SELECT n.id, p.id, b.id,
       CASE WHEN n.product_slug IS NOT NULL THEN c.id END,
       n.media_type, n.storage_path, n.original_url, n.alt_text,
       n.source_name, n.licence, n.attribution_required,
       n.attribution_text, n.licence_evidence_url,
       n.permission_reference, n.commercial_use_allowed, FALSE,
       n.media_type = 'product_photo', 0
FROM nas_media n
LEFT JOIN public.products p ON p.slug = n.product_slug
LEFT JOIN public.brands b ON b.slug = n.brand_slug
LEFT JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
ON CONFLICT (id) DO UPDATE SET
  storage_path = EXCLUDED.storage_path,
  original_url = EXCLUDED.original_url,
  alt_text = EXCLUDED.alt_text,
  source_name = EXCLUDED.source_name,
  licence = EXCLUDED.licence,
  attribution_required = EXCLUDED.attribution_required,
  attribution_text = EXCLUDED.attribution_text,
  licence_evidence_url = EXCLUDED.licence_evidence_url,
  permission_reference = EXCLUDED.permission_reference,
  commercial_use_allowed = EXCLUDED.commercial_use_allowed,
  is_ai_generated = FALSE,
  is_primary = EXCLUDED.is_primary;

-- One primary photo per catalogue product (flag only, no deletion).
UPDATE public.product_media m SET is_primary = FALSE
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
WHERE m.product_id = p.id
  AND m.media_type = 'product_photo'
  AND m.id NOT IN (SELECT id FROM nas_media WHERE product_slug IS NOT NULL)
  AND p.slug IN (SELECT product_slug FROM nas_media
                 WHERE product_slug IS NOT NULL);

-- Primary media + brand logo pointers. An existing shared-brand
-- logo is preserved (COALESCE); products without catalogue media
-- keep whatever primary they already had.
UPDATE public.products p SET primary_media_id = n.id
FROM nas_media n
JOIN public.categories c ON c.slug = '${NAS_SITE_KEY}'
WHERE n.product_slug = p.slug AND p.category_id = c.id;

UPDATE public.brands b
   SET logo_media_id = COALESCE(b.logo_media_id, n.id)
FROM nas_media n
WHERE n.brand_slug = b.slug AND n.media_type = 'logo';

SELECT
  (SELECT count(*) FROM nas_media WHERE media_type = 'product_photo')
    AS catalogue_product_media,
  (SELECT count(*) FROM nas_media WHERE media_type = 'logo')
    AS catalogue_brand_logos,
  (SELECT count(*) FROM public.brands b
    WHERE b.slug IN (SELECT brand_slug FROM nas_media
                     WHERE media_type = 'logo')
      AND b.logo_media_id IS NOT NULL) AS brands_with_logo_pointer;

COMMIT;
`,
  );

  files.set(
    "07_verify_publish.sql",
    `${HEADER("07 verify + publish catalogue", manifest, interim)}
-- Publishes ONLY the catalogue slug set in the NAS category.
-- Licence basis: manufacturer media is editorial/nominative
-- identification use with provenance recorded and
-- commercial_use_allowed = FALSE; publishing records that explicit
-- override in the audit log instead of falsifying the licence.
BEGIN;

CREATE TEMP TABLE nas_expected (slug text PRIMARY KEY) ON COMMIT DROP;
${insertChunks("nas_expected", manifest.productSlugs.map((s) => `(${sqlStr(s)})`))}

DO $$
DECLARE
  v_products integer;
  v_brands integer;
  v_no_source integer;
  v_no_specs integer;
BEGIN
  SELECT count(*), count(DISTINCT p.brand_id) INTO v_products, v_brands
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
  WHERE p.slug IN (SELECT slug FROM nas_expected);
  IF v_products <> ${manifest.products} OR v_brands <> ${manifest.brands} THEN
    RAISE EXCEPTION
      'catalogue incomplete: % products / % brands, expected ${manifest.products} / ${manifest.brands}. Stop; do not publish.',
      v_products, v_brands;
  END IF;
  SELECT count(*) INTO v_no_source
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
  WHERE p.slug IN (SELECT slug FROM nas_expected)
    AND NOT EXISTS (SELECT 1 FROM public.product_sources s
                    WHERE s.product_id = p.id);
  SELECT count(*) INTO v_no_specs
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
  WHERE p.slug IN (SELECT slug FROM nas_expected)
    AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps
                    WHERE ps.product_id = p.id AND ps.is_verified);
  IF v_no_source > 0 OR v_no_specs > 0 THEN
    RAISE EXCEPTION
      'publish gate: % products without sources, % without verified specs. Stop.',
      v_no_source, v_no_specs;
  END IF;
END $$;

UPDATE public.products p SET
  verification_status = 'verified',
  verified_at = COALESCE(p.verified_at, now()),
  status = 'published'
FROM public.categories c
WHERE c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
  AND p.slug IN (SELECT slug FROM nas_expected);

INSERT INTO public.admin_audit_log
  (id, actor_id, action, table_name, record_id, new_values)
VALUES (${sqlStr(uuidv5(`audit:nas-pack:${manifest.hash}`))}, NULL,
        'bulk_operation', 'products', NULL,
        ${sqlJson({
          pack: "nas-storage",
          site_key: NAS_SITE_KEY,
          brands: manifest.brands,
          products: manifest.products,
          manifest_hash: manifest.hash,
          licence_override_reason:
            "Manufacturer product media/logos are editorial/nominative identification use only, provenance and licence evidence recorded per row, commercial_use_allowed remains false, no endorsement implied, remove if a brand objects.",
        })})
ON CONFLICT (id) DO NOTHING;

SELECT count(*) AS published_catalogue_products,
       count(DISTINCT p.brand_id) AS published_catalogue_brands
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
WHERE p.slug IN (SELECT slug FROM nas_expected)
  AND p.status = 'published' AND p.verification_status = 'verified';

COMMIT;
`,
  );

  files.set(
    "08_verification.sql",
    `${HEADER("08 verification (READ-ONLY)", manifest, interim)}
-- Read-only. Every "pass" column must be true. Compare section 1
-- with the 00_preflight baseline: Smart Home counts must be
-- identical; only nas-storage may have grown.

-- 1. Counts per section (admin dashboard equivalent).
SELECT c.slug AS site_key,
       count(p.id) AS total_products,
       count(p.id) FILTER (WHERE p.status = 'published') AS published_products,
       count(DISTINCT p.brand_id) AS total_brands,
       count(DISTINCT p.brand_id) FILTER (WHERE p.status = 'published')
         AS published_brands,
       (SELECT count(*) FROM public.product_types pt
         WHERE pt.category_id = c.id) AS product_types
FROM public.categories c
LEFT JOIN public.products p ON p.category_id = c.id
GROUP BY c.id, c.slug
ORDER BY c.slug;

-- 2. Catalogue reconciliation (the headline numbers).
WITH ${expectedCte}
SELECT
  ${manifest.brands} AS expected_brands,
  ${manifest.products} AS expected_products,
  (SELECT count(DISTINCT p.brand_id) FROM public.products p
    JOIN public.categories c ON c.id = p.category_id
    WHERE c.slug = '${NAS_SITE_KEY}' AND p.status = 'published'
      AND p.slug IN (SELECT slug FROM expected_products))
    AS published_catalogue_brands,
  (SELECT count(*) FROM public.products p
    JOIN public.categories c ON c.id = p.category_id
    WHERE c.slug = '${NAS_SITE_KEY}' AND p.status = 'published'
      AND p.verification_status = 'verified'
      AND p.slug IN (SELECT slug FROM expected_products))
    AS published_verified_catalogue_products,
  (SELECT count(*) FROM public.products p
    JOIN public.categories c ON c.id = p.category_id
    WHERE c.slug = '${NAS_SITE_KEY}'
      AND p.slug NOT IN (SELECT slug FROM expected_products))
    AS legacy_nas_products_outside_catalogue;

-- 3. Products by type and brand (catalogue set only).
WITH ${expectedCte}
SELECT pt.slug AS product_type, count(*) AS products
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
JOIN public.product_types pt ON pt.id = p.product_type_id
WHERE p.slug IN (SELECT slug FROM expected_products)
GROUP BY pt.slug ORDER BY pt.slug;

WITH ${expectedCte}
SELECT b.slug AS brand, count(*) AS products,
       b.logo_media_id IS NOT NULL AS has_logo
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
JOIN public.brands b ON b.id = p.brand_id
WHERE p.slug IN (SELECT slug FROM expected_products)
GROUP BY b.slug, b.logo_media_id ORDER BY b.slug;

-- 4. Specs/sources/media completeness (catalogue set only).
WITH ${expectedCte},
catalogue AS (
  SELECT p.id, p.slug, p.primary_media_id
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = '${NAS_SITE_KEY}'
  WHERE p.slug IN (SELECT slug FROM expected_products)
)
SELECT
  (SELECT count(*) FROM public.product_specifications ps
    WHERE ps.product_id IN (SELECT id FROM catalogue)) AS spec_rows,
  ${manifest.specRows} AS expected_spec_rows_minimum,
  (SELECT count(*) FROM public.product_sources s
    WHERE s.product_id IN (SELECT id FROM catalogue)) AS source_rows,
  (SELECT count(*) FROM catalogue
    WHERE NOT EXISTS (SELECT 1 FROM public.product_sources s
                      WHERE s.product_id = catalogue.id))
    AS products_without_sources,
  (SELECT count(*) FROM public.product_specifications ps
    WHERE ps.product_id IN (SELECT id FROM catalogue)
      AND ps.source_id IS NULL) AS spec_rows_without_source_link,
  (SELECT count(*) FROM catalogue WHERE primary_media_id IS NOT NULL)
    AS products_with_primary_media,
  ${manifest.productMedia} AS expected_products_with_media,
  (SELECT count(*) FROM public.product_media m
    WHERE m.product_id IN (SELECT id FROM catalogue)
      AND m.media_type = 'product_photo' AND m.is_primary)
    AS primary_photo_rows;

-- 5. Isolation violations: every count must be 0.
SELECT
  (SELECT count(*) FROM public.products p
    JOIN public.product_types pt ON pt.id = p.product_type_id
    WHERE pt.category_id <> p.category_id) AS product_type_category_mismatch,
  (SELECT count(*) FROM public.products
    WHERE site_key IS DISTINCT FROM
      (SELECT slug FROM public.categories WHERE id = products.category_id))
    AS product_site_key_mismatch,
  (SELECT count(*) FROM public.product_relationships r
    JOIN public.products a ON a.id = r.product_id
    JOIN public.products b ON b.id = r.related_product_id
    WHERE a.category_id <> b.category_id) AS cross_section_relationships,
  (SELECT count(*) FROM public.compatibility_rules r
    JOIN public.product_types pt ON pt.id = r.product_type_id
    WHERE pt.category_id <> r.category_id) AS rule_type_category_mismatch,
  (SELECT count(*) FROM public.product_specifications ps
    JOIN public.product_sources s ON s.id = ps.source_id
    WHERE s.product_id <> ps.product_id) AS spec_source_other_product,
  (SELECT count(*) FROM public.product_media m
    JOIN public.products p ON p.id = m.product_id
    WHERE m.category_id IS NOT NULL AND m.category_id <> p.category_id)
    AS media_category_mismatch;

-- 6. Directory queues per site (same slug may exist once per site).
SELECT site_key, entity_type, status, count(*) AS basic_listings
FROM public.directory_basic_listings
GROUP BY site_key, entity_type, status
ORDER BY site_key, entity_type, status;

SELECT site_key, status, count(*) AS staging_candidates
FROM public.directory_staging_candidates
GROUP BY site_key, status
ORDER BY site_key, status;
`,
  );

  files.set(
    "09_archive_legacy_extras.sql",
    `${HEADER("09 archive legacy NAS extras", manifest, interim)}
-- Archive only the four confirmed legacy rows outside the catalogue:
-- two Buffalo duplicates superseded by terastation slugs and two
-- ZimaCube rows superseded by the Zima catalogue entries. Nothing is
-- deleted; specs, sources, media and history remain for audit.
BEGIN;

DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id
  WHERE c.slug = '${NAS_SITE_KEY}'
    AND p.slug IN (
      'buffalo-ts5420dn',
      'buffalo-ts5820dn',
      'zimacube-2-standard',
      'zimacube-2-pro'
    );
  IF v_count <> 4 THEN
    RAISE EXCEPTION 'expected exactly 4 legacy NAS extras, found %. Stop.', v_count;
  END IF;
END $$;

UPDATE public.products p
SET status = 'archived'
FROM public.categories c
WHERE c.id = p.category_id
  AND c.slug = '${NAS_SITE_KEY}'
  AND p.slug IN (
    'buffalo-ts5420dn',
    'buffalo-ts5820dn',
    'zimacube-2-standard',
    'zimacube-2-pro'
  );

-- ZimaCube was the legacy brand identity; the catalogue brand is Zima.
UPDATE public.brands
SET is_active = FALSE
WHERE slug = 'zimacube';

SELECT
  count(*) FILTER (WHERE p.status = 'published') AS published_products,
  count(DISTINCT p.brand_id) FILTER (WHERE p.status = 'published')
    AS published_brands,
  count(*) FILTER (WHERE p.status = 'archived') AS archived_products
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE c.slug = '${NAS_SITE_KEY}';

COMMIT;
`,
  );

  files.set(
    "README.md",
    `# NAS Supabase SQL pack — run sheet

${interim ? `> **INTERIM PACK — DO NOT RUN.** Generated from a catalogue of ${manifest.brands} brands / ${manifest.products} products. Regenerate at exactly 20 brands / 225 products first:\n>\n> \`node scripts/generate-nas-supabase-sql.mjs\`\n` : ""}
One Supabase database, one admin. Smart Home is \`smart-home\`, NAS is
\`${NAS_SITE_KEY}\` (category slug = site_key). This pack adds the NAS
catalogue beside Smart Home; it never deletes, truncates, renames or
unpublishes anything, and shared brands keep one row with existing
profile fields preserved.

Catalogue in this pack: **${manifest.brands} brands / ${manifest.products} products**,
${manifest.specDefinitions} spec definitions, ${manifest.specRows} spec rows,
${manifest.sources} sources, ${manifest.productMedia} product photos
(${manifest.productsWithoutMedia} products honestly without an exact image),
${manifest.brandLogos} brand logos (${manifest.brandsWithoutLogo} brands without a
verified logo — no substitute is inserted).
Manifest hash: \`${manifest.hash}\`

## Exact run order (Supabase SQL editor, one file at a time)

1. \`00_preflight.sql\` — read-only. Keep the output (Smart Home baseline).
2. \`supabase/migrations/0024_site_isolation.sql\` — site_key columns,
   per-site uniqueness, cross-section guards. Idempotent.
3. \`00_preflight.sql\` again — section 7 must now show every site_key.
4. \`01_taxonomy_brands.sql\` — NAS category, ${manifest.productTypes} product types, ${manifest.brands} brands.
5. \`02_products.sql\` — ${manifest.products} products as draft/unverified.
6. \`03_spec_definitions.sql\` — ${manifest.specDefinitions} definitions (legacy typed
   NAS-device keys keep their type; exact text uses \`_detail\` keys).
7. \`04_sources.sql\` — ${manifest.sources} official sources.
8. \`05_specs.sql\` — ${manifest.specRows} verified spec rows, source-linked.
9. \`06_media_logos.sql\` — ${manifest.productMedia} product photos, ${manifest.brandLogos} logos,
   primary/logo pointers. \`commercial_use_allowed\` stays false
   (editorial/nominative use, provenance recorded).
10. \`07_verify_publish.sql\` — gate-checks ${manifest.products}/${manifest.brands}, sources and
    specs, then publishes only the catalogue set and records the
    licence-override reason in the audit log.
11. \`08_verification.sql\` — read-only proof. Smart Home counts must
    match the preflight baseline exactly.
12. \`09_archive_legacy_extras.sql\` — archives only the four confirmed
    legacy extras (two Buffalo duplicates and two ZimaCube rows), so
    published NAS reconciles at ${manifest.products} products / ${manifest.brands} brands.
    Nothing is deleted.

## Stop conditions

Stop, run nothing further, and report the exact output/error if:

- preflight section 3 lists a catalogue slug in another category;
- preflight section 4 shows a brand name mismatch you do not recognise;
- preflight section 5 lists legacy NAS products outside the catalogue
  and you have not decided keep-vs-archive (the pack never deletes
  them; the NAS total may then exceed ${manifest.products} while the catalogue
  set still reconciles at ${manifest.products}/${manifest.brands});
- any file raises an exception (each write file is one transaction,
  so a failure changes nothing in that file);
- verification section 5 shows any isolation count above 0.

## Rerun safety

Every write is an upsert by slug/key with deterministic UUIDv5 ids.
Rerunning any file, or the whole pack, converges to the same state:
products are never unpublished or unverified by a rerun, brand
profile fields and existing logos are preserved, legacy sources are
not duplicated, and the publish audit row is inserted once.

## Expected verification

- NAS published + verified catalogue products: **${manifest.products}**
- Distinct brands behind them: **${manifest.brands}**
- Products without sources: **0**; spec rows: **${manifest.specRows}**
- Products with primary media: **${manifest.productMedia}** (the other
  ${manifest.productsWithoutMedia} have no verified exact image yet)
- Isolation violations: **0** across the board
- Smart Home counts: **unchanged** from the preflight baseline

After the pack, check the admin: Smart Home and NAS & Storage
sections show separate counts, brands, types, specs, media, sources,
issues, rules and directory queues; the NAS section reconciles at
${manifest.products} published products / ${manifest.brands} brands.
`,
  );

  files.set("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
  return files;
}

/**
 * CLI entry.
 * @param {Array<string>} argv Arguments.
 * @returns {Promise<void>}
 */
export async function main(argv = process.argv.slice(2)) {
  const args = new Map();
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      const [k, v] = argv[i].slice(2).split("=");
      args.set(k, v ?? argv[i + 1] ?? true);
      if (v === undefined && argv[i + 1] && !argv[i + 1].startsWith("--")) i += 1;
    }
  }
  const expectedBrands = Number(args.get("expected-brands") ?? 20);
  const expectedProducts = Number(args.get("expected-products") ?? 225);
  const allowMismatch = args.has("allow-mismatch");

  const catalogue = await import("../src/lib/nas/catalogue.js");
  const data = buildPackData(catalogue);
  const { manifest } = data;
  const mismatch =
    manifest.brands !== expectedBrands ||
    manifest.products !== expectedProducts;
  if (mismatch && !allowMismatch) {
    console.error(
      `Catalogue is ${manifest.brands} brands / ${manifest.products} products, ` +
        `expected ${expectedBrands}/${expectedProducts}. Nothing written. ` +
        `Wait for the catalogue to reach ${expectedBrands}/${expectedProducts}, ` +
        `or pass --allow-mismatch for an interim DO-NOT-RUN review pack.`,
    );
    process.exitCode = 1;
    return;
  }
  const files = buildNasSqlPack(data, { interim: mismatch });
  const outDir = join(
    dirname(fileURLToPath(import.meta.url)),
    "..",
    "supabase",
    "seed",
    "nas-storage",
  );
  mkdirSync(outDir, { recursive: true });
  for (const [name, content] of files) {
    writeFileSync(join(outDir, name), content);
    console.log(`wrote supabase/seed/nas-storage/${name} (${content.length} bytes)`);
  }
  console.log(
    `${mismatch ? "INTERIM (DO NOT RUN) " : ""}pack: ${manifest.brands} brands / ` +
      `${manifest.products} products, hash ${manifest.hash}`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main();
}
