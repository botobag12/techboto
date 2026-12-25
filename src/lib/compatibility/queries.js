import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicClient } from "@/lib/supabase/public";
import { fetchPublicDeviceProfiles } from "./device-profile-queries.js";
import {
  getProductSpecs,
  getPublishedProductBySlug,
  getPublishedProducts,
  getSpecDefinitions,
} from "@/lib/products/queries";
import { SITE } from "../site-config.js";

/**
 * Server-side compatibility reads (Supabase).
 *
 * Rules are public data: RLS allows public SELECT where
 * `status = 'active'`, so the anon key through the cookie-free
 * public client (src/lib/supabase/public.js) sees exactly the
 * rules the engine may evaluate — with no session and no
 * `next/headers` access, so the compatibility page stays
 * statically renderable. Product specs come through the same
 * product queries as the product pages, so the checker and the
 * product page never disagree about a product.
 */

const RULE_COLUMNS =
  "id, category_id, product_type_id, feature_key, feature_label, " +
  "rule_type, expected_value, is_mandatory, weight, pass_text, " +
  "fail_text, unknown_text, conditional_text, version, status";

/**
 * All active compatibility rules, in a stable order (category,
 * then feature). Draft, superseded and retired versions are never
 * returned — the engine only ever evaluates active versions.
 * @param {object} [options]
 * @param {string} [options.categorySlug] Section slug; defaults to this site.
 * @returns {Promise<Array<import("./engine").CompatibilityRule>>}
 */
export async function getActiveCompatibilityRules({ categorySlug = null } = {}) {
  const supabase = getSupabasePublicClient();
  // Strict section isolation: rules are scoped to this site's
  // category (categories.slug = site_key). Another section's rules
  // are never loaded, let alone evaluated, on this site.
  const slug = categorySlug ?? SITE.categorySlug;
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (categoryError) throw categoryError;
  if (!category) return [];
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("compatibility_rules")
      .select(RULE_COLUMNS)
      .eq("status", "active")
      .eq("category_id", category.id)
      .order("feature_key", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return /** @type {Array<import("./engine").CompatibilityRule>} */ (rows);
}

/**
 * The typed raw value of one stored specification row, or null when
 * the row carries no usable value for its data type. Mirrors the
 * comparison engine's extraction so both engines read specs the
 * same way; kept local because the compare engine lives in its own
 * module.
 * @param {import("../products/queries").SpecificationDefinition} definition
 * @param {import("../products/queries").ProductSpecification} row
 * @returns {number|boolean|string|string[]|number[]|null}
 */
function rawSpecValue(definition, row) {
  switch (definition.data_type) {
    case "number": {
      const value = Number(row.value_number);
      return Number.isFinite(value) ? value : null;
    }
    case "boolean":
      return row.value_boolean ?? null;
    case "text":
    case "enum":
    case "date":
      return row.value_text ?? null;
    case "list":
      return Array.isArray(row.value_json) ? row.value_json : null;
    default:
      return null;
  }
}

/**
 * A product's specifications as the engine needs them: a Map from
 * spec key to `{ value, is_verified }`. Unverified rows are kept
 * in the map with `is_verified: false` — the engine treats them
 * as missing, so an unverified claim is never presented as
 * compatible. Specs with no stored value are absent from the map.
 * @param {string} productId
 * @param {string} productTypeId
 * @returns {Promise<Map<string, { value: unknown, is_verified: boolean }>>}
 */
export async function getVerifiedProductSpecMap(productId, productTypeId) {
  const [definitions, rows] = await Promise.all([
    getSpecDefinitions(productTypeId),
    getProductSpecs(productId),
  ]);
  const definitionsById = new Map(
    definitions.map((definition) => [definition.id, definition]),
  );
  const specMap = new Map();
  for (const row of rows) {
    const definition = definitionsById.get(row.spec_definition_id);
    if (!definition) continue;
    const value = rawSpecValue(definition, row);
    if (value === null) continue;
    specMap.set(definition.key, {
      value,
      is_verified: row.is_verified === true,
    });
  }
  return specMap;
}

/**
 * Everything the compatibility page needs for one product: the
 * product itself and its verified spec map. Returns null when the
 * product does not exist or is not published.
 * @param {string} slug
 * @returns {Promise<{ product: import("../products/queries").Product, productSpecs: Map<string, { value: unknown, is_verified: boolean }> }|null>}
 */
export async function getCompatibilityProduct(slug) {
  const product = await getPublishedProductBySlug(slug);
  if (!product) return null;
  const productSpecs = await getVerifiedProductSpecMap(
    product.id,
    product.product_type_id,
  );
  return { product, productSpecs };
}

/**
 * Published products for the compatibility picker, in name order.
 * Capped at 500 — the catalogue is curated manually and far below
 * that; raise the cap if curation ever approaches it.
 * @returns {Promise<Array<import("../products/queries").Product>>}
 */
export async function getCompatibilityProducts() {
  return getPublishedProducts({ limit: 500, sort: "name-asc" });
}

/**
 * Device profiles the public picker may offer (Phase 6/8).
 *
 * How profiles are read — the RLS decision. device_profiles has
 * no public SELECT policy: it is owner-only by design
 * (device_profiles_owner_all, migrations/0009), so the anon key
 * cannot see any row. The public device list is therefore read
 * server-side with the admin (service-role) client, which bypasses
 * RLS — the same client already used for audit writes. Two
 * safeguards keep that safe:
 *
 * 1. Only profiles owned by an admin account are returned. The
 *    starter laptops in supabase/seed/device-profiles.sql belong
 *    to the owner's admin account; a future visitor's own saved
 *    devices (Phase 8) belong to them and must never appear in
 *    someone else's picker.
 * 2. `user_id` is never returned. The rows sent to the client
 *    carry id, name, category_id and specs only — the owner's
 *    auth UUID never reaches the browser.
 *
 * Profiles hold laptop specifications only, no personal data, so
 * serving the admin's starter set publicly is the intended use.
 * The alternative — a public read policy for profiles flagged
 * public — is prepared for owner review in
 * supabase/migrations/0016_device_profiles_public_read.sql and
 * deliberately NOT applied: it would need a schema change and a
 * decision about which profiles are public, and this read needs
 * neither.
 *
 * The optional client parameter exists for tests, which pass the
 * in-memory fake client; production callers omit it. Throws on a
 * database error or when the service role is not configured —
 * callers treat that as "no saved devices" and fall back to
 * manual entry. The query itself lives in
 * ./device-profile-queries.js (fetchPublicDeviceProfiles) so it is
 * testable without the Next.js server client.
 * @returns {Promise<Array<import("./device-profiles").DeviceProfile>>}
 */
export async function getPublicDeviceProfiles() {
  return fetchPublicDeviceProfiles(getSupabaseAdminClient());
}
