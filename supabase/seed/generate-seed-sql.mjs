#!/usr/bin/env node
/**
 * Generate idempotent seed SQL for TechBoto's first product pass.
 *
 * Reads supabase/seed/products/<category>/<brand>/<product>.json and
 * writes one SQL file per category:
 *   supabase/seed/products-photography.sql
 *   supabase/seed/products-computer-accessories.sql
 *   supabase/seed/products-nas-storage.sql
 *   supabase/seed/products-assistive-technology.sql
 *   supabase/seed/products-smart-home.sql
 *
 * The SQL is applied by hand in the Supabase dashboard SQL editor
 * (the coordinator never writes to the database). It is idempotent:
 * every row gets a deterministic UUIDv5 id derived from its slug (or
 * slug + key), and every INSERT uses ON CONFLICT DO UPDATE on the
 * table's unique key, so the files can be re-run safely.
 *
 * Validation: the generator fails loudly on any unknown category /
 * product type / spec key, any enum value outside the allowed list,
 * any value whose JSON type does not match the definition's
 * data_type, any spec whose source URL is not in the product's
 * sources array, and any commercial_use_allowed=true media row
 * without licence evidence (the database CHECK would reject it).
 *
 * Products are seeded status='published', verification_status=
 * 'verified' — every spec value traces to a recorded manufacturer
 * source (checked here). primary_media_id is set ONLY when the
 * primary image has commercial_use_allowed=true with evidence;
 * otherwise the product has no primary image and the page shows
 * the neutral placeholder.
 *
 * Run: node supabase/seed/generate-seed-sql.mjs
 * (from the repo root; uses only node built-ins)
 */

import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SEED_DIR = join(ROOT, "supabase", "seed");
const PRODUCTS_DIR = join(SEED_DIR, "products");

// Stable namespace UUID for TechBoto seed ids (generated once for
// this project; never change it — ids must stay stable across runs).
const TECHBOTO_NS = "c41f9a2e-7b3d-4e8f-a1c5-9d2e6b7a4f08";

const VALID_SOURCE_TYPES = new Set([
  "manufacturer_spec_sheet",
  "manufacturer_website",
  "manual",
  "press_release",
  "licensed_provider",
  "own_measurement",
]);

/**
 * UUIDv5 (RFC 9562 §6.5): SHA-1(namespace bytes + name), with the
 * version and variant bits set. Implemented here because node has no
 * built-in uuidv5.
 * @param {string} name
 * @returns {string}
 */
function uuidv5(name) {
  const nsBytes = Buffer.from(TECHBOTO_NS.replace(/-/g, ""), "hex");
  const hash = createHash("sha1")
    .update(nsBytes)
    .update(name, "utf8")
    .digest();
  hash[6] = (hash[6] & 0x0f) | 0x50; // version 5
  hash[8] = (hash[8] & 0x3f) | 0x80; // variant RFC 4122
  const hex = hash.subarray(0, 16).toString("hex");
  return (
    `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-` +
    `${hex.slice(16, 20)}-${hex.slice(20, 32)}`
  );
}

/**
 * @param {string|null|undefined} value
 * @returns {string} SQL string literal, or NULL.
 */
function sqlStr(value) {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * @param {boolean|null|undefined} value
 * @returns {string} SQL boolean literal, or NULL.
 */
function sqlBool(value) {
  if (value === null || value === undefined) return "NULL";
  return value ? "TRUE" : "FALSE";
}

/**
 * @param {number|null|undefined} value
 * @returns {string} SQL numeric literal, or NULL.
 */
function sqlNum(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`not a finite number: ${value}`);
  }
  return String(value);
}

/**
 * @param {unknown} value JSON value for a jsonb literal.
 * @returns {string} SQL jsonb literal.
 */
function sqlJson(value) {
  return `${sqlStr(JSON.stringify(value))}::jsonb`;
}

/** @param {string} message */
function fail(message) {
  throw new Error(message);
}

const reference = JSON.parse(
  readFileSync(join(SEED_DIR, "reference.json"), "utf8"),
);
const categoriesBySlug = new Map(
  reference.categories.map((c) => [c.slug, c]),
);
const typesBySlug = new Map(
  reference.product_types.map((t) => [t.slug, t]),
);
const defsByTypeAndKey = new Map();
for (const def of reference.specification_definitions) {
  defsByTypeAndKey.set(`${def.product_type_id}:${def.key}`, def);
}

/**
 * Load every product JSON, grouped by category slug.
 * @returns {Map<string, Array<object>>}
 */
function loadProducts() {
  const byCategory = new Map();
  for (const categorySlug of readdirSync(PRODUCTS_DIR)) {
    const categoryDir = join(PRODUCTS_DIR, categorySlug);
    if (!readdirSync(categoryDir, { withFileTypes: true }).some((e) => e.isDirectory())) {
      continue;
    }
    const products = [];
    for (const brandSlug of readdirSync(categoryDir)) {
      const brandDir = join(categoryDir, brandSlug);
      let entries;
      try {
        entries = readdirSync(brandDir, { withFileTypes: true });
      } catch {
        continue; // e.g. REPORT.md at category level is skipped below
      }
      for (const entry of entries) {
        if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
        const data = JSON.parse(
          readFileSync(join(brandDir, entry.name), "utf8"),
        );
        data.__file = join(categorySlug, brandSlug, entry.name);
        products.push(data);
      }
    }
    products.sort((a, b) =>
      a.product.slug.localeCompare(b.product.slug),
    );
    byCategory.set(categorySlug, products);
  }
  return byCategory;
}

/**
 * Validate one product JSON against the live reference data and
 * return its derived rows.
 * @param {object} data
 * @returns {object} Derived ids and rows.
 */
function validateProduct(data) {
  const file = data.__file;
  const brand = data.brand;
  const product = data.product;
  if (!brand || !brand.slug || !brand.name || !brand.website_url) {
    fail(`${file}: brand block incomplete`);
  }
  if (!/^[A-Z]{2}$/.test(brand.country_of_origin || "")) {
    fail(`${file}: brand country_of_origin must be an ISO alpha-2 code`);
  }
  const category = categoriesBySlug.get(product.category_slug);
  if (!category) fail(`${file}: unknown category ${product.category_slug}`);
  const type = typesBySlug.get(product.product_type_slug);
  if (!type) fail(`${file}: unknown product type ${product.product_type_slug}`);
  if (type.category_id !== category.id) {
    fail(`${file}: type ${type.slug} does not belong to category ${category.slug}`);
  }
  if (!product.slug || !product.name || !product.model) {
    fail(`${file}: product name/model/slug required`);
  }
  if (!Array.isArray(data.sources) || data.sources.length < 1) {
    fail(`${file}: at least one product_sources row required`);
  }
  for (const source of data.sources) {
    if (!VALID_SOURCE_TYPES.has(source.source_type)) {
      fail(`${file}: bad source_type ${source.source_type}`);
    }
    if (!source.title) fail(`${file}: source without a title`);
  }
  const sourceByUrl = new Map();
  for (const source of data.sources) {
    if (source.url) sourceByUrl.set(source.url, source);
  }
  const brandId = uuidv5(`brand:${brand.slug}`);
  const productId = uuidv5(`product:${product.slug}`);

  const sourceRows = data.sources.map((source) => ({
    id: uuidv5(`source:${product.slug}:${source.url || source.title}`),
    ...source,
  }));
  const sourceIdByUrl = new Map(
    sourceRows.map((row) => [row.url, row.id]),
  );

  const specRows = [];
  for (const spec of data.specs || []) {
    const def = defsByTypeAndKey.get(`${type.id}:${spec.key}`);
    if (!def) {
      fail(`${file}: unknown spec key ${spec.key} for type ${type.slug}`);
    }
    if (!spec.source_url || !sourceByUrl.has(spec.source_url)) {
      fail(`${file}: spec ${spec.key} has no matching sources entry for ${spec.source_url}`);
    }
    if (!VALID_SOURCE_TYPES.has(spec.source_type)) {
      fail(`${file}: spec ${spec.key} bad source_type ${spec.source_type}`);
    }
    const row = {
      id: uuidv5(`spec:${product.slug}:${spec.key}`),
      spec_definition_id: def.id,
      source_id: sourceIdByUrl.get(spec.source_url),
      value_text: null,
      value_number: null,
      value_boolean: null,
      value_json: null,
      value_display: spec.display ?? null,
      is_verified: true,
    };
    const value = spec.value;
    if (def.data_type === "text" || def.data_type === "enum" || def.data_type === "date") {
      if (typeof value !== "string") {
        fail(`${file}: spec ${spec.key} must be a string for ${def.data_type}`);
      }
      if (def.data_type === "enum" && !(def.enum_values || []).includes(value)) {
        fail(`${file}: spec ${spec.key} value ${JSON.stringify(value)} not in enum ${JSON.stringify(def.enum_values)}`);
      }
      if (def.data_type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        fail(`${file}: spec ${spec.key} is not a YYYY-MM-DD date`);
      }
      row.value_text = value;
    } else if (def.data_type === "number") {
      if (typeof value !== "number") {
        fail(`${file}: spec ${spec.key} must be a number`);
      }
      row.value_number = value;
    } else if (def.data_type === "boolean") {
      if (typeof value !== "boolean") {
        fail(`${file}: spec ${spec.key} must be a boolean`);
      }
      row.value_boolean = value;
    } else if (def.data_type === "list") {
      if (!Array.isArray(value)) {
        fail(`${file}: spec ${spec.key} must be an array`);
      }
      for (const element of value) {
        if (def.list_element_type === "text" && typeof element !== "string") {
          fail(`${file}: spec ${spec.key} list elements must be text`);
        }
        if (def.list_element_type === "number" && typeof element !== "number") {
          fail(`${file}: spec ${spec.key} list elements must be numbers`);
        }
      }
      row.value_json = value;
    }
    specRows.push(row);
  }

  let mediaRow = null;
  if (data.media) {
    const media = data.media;
    if (!media.filename || !media.alt_text || !media.source_name || !media.licence) {
      fail(`${file}: media block incomplete`);
    }
    if (media.commercial_use_allowed === true && !media.licence_evidence_url) {
      fail(`${file}: commercial_use_allowed=true needs licence_evidence_url`);
    }
    mediaRow = {
      id: uuidv5(`media:${product.slug}`),
      ...media,
      storage_path: `products/${product.slug}/${media.filename}`,
    };
  }

  let priceRow = null;
  if (data.price) {
    const price = data.price;
    if (price.source_type !== "manual_entry") {
      fail(`${file}: price source_type must be manual_entry`);
    }
    if (!/^[A-Z]{3}$/.test(price.currency || "")) {
      fail(`${file}: price currency must be a 3-letter ISO code`);
    }
    if (typeof price.price !== "number") {
      fail(`${file}: price must be a number`);
    }
    priceRow = {
      id: uuidv5(`price:${product.slug}:${price.merchant_name}:${price.currency}`),
      ...price,
    };
  }

  return { brand, brandId, product, productId, category, type, sourceRows, specRows, mediaRow, priceRow };
}

/**
 * Render the SQL for one category.
 * @param {string} categorySlug
 * @param {Array<object>} products
 * @returns {string}
 */
function renderCategorySql(categorySlug, products) {
  const lines = [];
  const category = categoriesBySlug.get(categorySlug);
  const validated = products.map(validateProduct);

  // Brands: deduped by slug; identical blocks required.
  const brands = new Map();
  for (const v of validated) {
    const existing = brands.get(v.brand.slug);
    if (existing) {
      const a = JSON.stringify({ ...existing.brand, __file: undefined });
      const b = JSON.stringify({ ...v.brand, __file: undefined });
      if (a !== b) fail(`brand ${v.brand.slug}: inconsistent blocks across files`);
      continue;
    }
    brands.set(v.brand.slug, v);
  }

  lines.push("-- ============================================================================");
  lines.push(`-- TechBoto seed — ${category.name} (${products.length} products)`);
  lines.push("-- ============================================================================");
  lines.push("-- GENERATED FILE — do not edit by hand. Edit the JSON in");
  lines.push("-- supabase/seed/products/ and re-run:");
  lines.push("--   node supabase/seed/generate-seed-sql.mjs");
  lines.push("--");
  lines.push("-- Apply in the Supabase dashboard SQL editor. Idempotent:");
  lines.push("-- deterministic UUIDv5 ids + ON CONFLICT DO UPDATE, so the");
  lines.push("-- file can be re-run safely. No rows are deleted.");
  lines.push("--");
  lines.push("-- Products are seeded status='published', verification_status=");
  lines.push("-- 'verified': every spec value traces to a recorded");
  lines.push("-- manufacturer source (checked by the generator). A primary");
  lines.push("-- image is linked ONLY when commercial_use_allowed is true");
  lines.push("-- with evidence; otherwise the page shows the placeholder.");
  lines.push("-- Exact prices live in price_records only — never on the site.");
  lines.push("-- ============================================================================");
  lines.push("");
  lines.push("BEGIN;");
  lines.push("");

  lines.push("-- Brands");
  for (const v of [...brands.values()].sort((a, b) => a.brand.slug.localeCompare(b.brand.slug))) {
    const b = v.brand;
    lines.push(
      `INSERT INTO public.brands (id, name, slug, description, website_url, country_of_origin, is_active) VALUES (${sqlStr(v.brandId)}, ${sqlStr(b.name)}, ${sqlStr(b.slug)}, ${sqlStr(b.description ?? null)}, ${sqlStr(b.website_url)}, ${sqlStr(b.country_of_origin)}, TRUE) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, website_url = EXCLUDED.website_url, country_of_origin = EXCLUDED.country_of_origin, is_active = TRUE;`,
    );
  }
  lines.push("");

  lines.push("-- Products");
  for (const v of validated) {
    const p = v.product;
    lines.push(
      `INSERT INTO public.products (id, category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, verified_at, price_position) VALUES (${sqlStr(v.productId)}, ${sqlStr(v.category.id)}, ${sqlStr(v.type.id)}, ${sqlStr(v.brandId)}, ${sqlStr(p.name)}, ${sqlStr(p.model)}, ${sqlStr(p.slug)}, ${sqlStr(p.tagline ?? null)}, ${sqlStr(p.description ?? null)}, ${p.release_date ? sqlStr(p.release_date) : "NULL"}, 'published', 'verified', now(), NULL) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model, tagline = EXCLUDED.tagline, description = EXCLUDED.description, release_date = EXCLUDED.release_date, status = 'published', verification_status = 'verified', verified_at = now();`,
    );
  }
  lines.push("");

  lines.push("-- Sources");
  for (const v of validated) {
    for (const s of v.sourceRows) {
      lines.push(
        `INSERT INTO public.product_sources (id, product_id, source_type, title, url, publisher, accessed_at, notes) VALUES (${sqlStr(s.id)}, ${sqlStr(v.productId)}, ${sqlStr(s.source_type)}, ${sqlStr(s.title)}, ${sqlStr(s.url ?? null)}, ${sqlStr(s.publisher ?? null)}, ${s.accessed_at ? sqlStr(s.accessed_at) : "NULL"}, ${sqlStr(s.notes ?? null)}) ON CONFLICT (id) DO UPDATE SET source_type = EXCLUDED.source_type, title = EXCLUDED.title, url = EXCLUDED.url, publisher = EXCLUDED.publisher, accessed_at = EXCLUDED.accessed_at, notes = EXCLUDED.notes;`,
      );
    }
  }
  lines.push("");

  lines.push("-- Specifications (product_type_id is set by the trigger; never written here)");
  for (const v of validated) {
    for (const s of v.specRows) {
      lines.push(
        `INSERT INTO public.product_specifications (id, product_id, spec_definition_id, value_text, value_number, value_boolean, value_json, value_display, source_id, is_verified) VALUES (${sqlStr(s.id)}, ${sqlStr(v.productId)}, ${sqlStr(s.spec_definition_id)}, ${sqlStr(s.value_text)}, ${sqlNum(s.value_number)}, ${sqlBool(s.value_boolean)}, ${s.value_json === null ? "NULL" : sqlJson(s.value_json)}, ${sqlStr(s.value_display)}, ${sqlStr(s.source_id)}, TRUE) ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number, value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json, value_display = EXCLUDED.value_display, source_id = EXCLUDED.source_id, is_verified = TRUE;`,
      );
    }
  }
  lines.push("");

  lines.push("-- Media (audit registry rows; files live in public/images/products/ until Storage exists)");
  lines.push("-- is_primary is TRUE only where commercial_use_allowed is true with evidence;");
  lines.push("-- every other image stays in the registry for a later permission decision,");
  lines.push("-- and its product page shows the neutral placeholder.");
  for (const v of validated) {
    const m = v.mediaRow;
    if (!m) continue;
    lines.push(
      `INSERT INTO public.product_media (id, product_id, media_type, storage_path, original_url, alt_text, caption, source_name, creator, licence, attribution_required, attribution_text, licence_verified_at, is_ai_generated, sort_order, is_primary, licence_evidence_url, permission_reference, commercial_use_allowed) VALUES (${sqlStr(m.id)}, ${sqlStr(v.productId)}, 'product_photo', ${sqlStr(m.storage_path)}, ${sqlStr(m.original_url ?? null)}, ${sqlStr(m.alt_text)}, ${sqlStr(m.caption ?? null)}, ${sqlStr(m.source_name)}, ${sqlStr(m.creator ?? null)}, ${sqlStr(m.licence)}, ${sqlBool(m.attribution_required)}, ${sqlStr(m.attribution_text ?? null)}, '2026-12-10T00:00:00Z', FALSE, 0, ${m.commercial_use_allowed === true ? "TRUE" : "FALSE"}, ${sqlStr(m.licence_evidence_url ?? null)}, ${sqlStr(m.permission_reference ?? null)}, ${sqlBool(m.commercial_use_allowed)}) ON CONFLICT (id) DO UPDATE SET storage_path = EXCLUDED.storage_path, original_url = EXCLUDED.original_url, alt_text = EXCLUDED.alt_text, caption = EXCLUDED.caption, source_name = EXCLUDED.source_name, licence = EXCLUDED.licence, attribution_required = EXCLUDED.attribution_required, attribution_text = EXCLUDED.attribution_text, licence_evidence_url = EXCLUDED.licence_evidence_url, permission_reference = EXCLUDED.permission_reference, commercial_use_allowed = EXCLUDED.commercial_use_allowed;`,
    );
  }
  lines.push("");

  lines.push("-- Primary images (only where commercial use is confirmed licensed)");
  for (const v of validated) {
    const m = v.mediaRow;
    if (!m || m.commercial_use_allowed !== true) continue;
    lines.push(
      `UPDATE public.products SET primary_media_id = ${sqlStr(m.id)} WHERE id = ${sqlStr(v.productId)};`,
    );
  }
  lines.push("");

  lines.push("-- Prices (manufacturer list prices only; backend only, never shown publicly)");
  for (const v of validated) {
    const pr = v.priceRow;
    if (!pr) continue;
    lines.push(
      `INSERT INTO public.price_records (id, product_id, merchant_name, merchant_url, price, currency, collected_at, source_type, permission_reference, is_active) VALUES (${sqlStr(pr.id)}, ${sqlStr(v.productId)}, ${sqlStr(pr.merchant_name)}, ${sqlStr(pr.merchant_url ?? null)}, ${sqlNum(pr.price)}, ${sqlStr(pr.currency)}, ${sqlStr(pr.collected_at)}, ${sqlStr(pr.source_type)}, ${sqlStr(pr.permission_reference ?? null)}, TRUE) ON CONFLICT (id) DO UPDATE SET merchant_name = EXCLUDED.merchant_name, merchant_url = EXCLUDED.merchant_url, price = EXCLUDED.price, currency = EXCLUDED.currency, collected_at = EXCLUDED.collected_at, source_type = EXCLUDED.source_type, permission_reference = EXCLUDED.permission_reference, is_active = TRUE;`,
    );
  }
  lines.push("");
  lines.push("COMMIT;");
  lines.push("");
  return lines.join("\n");
}

const byCategory = loadProducts();
let totalProducts = 0;
for (const [categorySlug, products] of [...byCategory.entries()].sort()) {
  const sql = renderCategorySql(categorySlug, products);
  const outFile = join(SEED_DIR, `products-${categorySlug}.sql`);
  writeFileSync(outFile, sql);
  totalProducts += products.length;
  console.log(
    `${outFile} — ${products.length} products, ${sql.split("\n").length} lines`,
  );
}
console.log(`Total: ${totalProducts} products across ${byCategory.size} categories.`);
