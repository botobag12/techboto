import { z } from "zod";
import { logAdminAction } from "./audit.js";

/**
 * Admin directory operations: the human side of the worldwide
 * sectioned TechBoto directory (migrations 0019/0021/0022/0023).
 *
 * Tiers, in order:
 *   1. Staging candidates (directory_staging_candidates) — private,
 *      discovered from free sources, quality-gated. Never public,
 *      never readable by anon/authenticated.
 *   2. Basic listings (directory_basic_listings) — a human approves
 *      a basic-candidate here; the listing is source-labelled,
 *      always noindex (generated is_indexable = false in the
 *      schema) and excluded from the sitemap in code.
 *   3. Detailed profiles — Sanity editorial (brandProfile /
 *      productProfile) joined by slug to the Supabase catalogue
 *      (brands/products, verified specs, compatibility rules).
 *      Graduation to this tier is a separate human publish act in
 *      Sanity plus the existing admin publish gate. NOTHING in
 *      this module publishes a detailed profile, sets
 *      products.status / brands.is_active, or writes to Sanity:
 *      markDetailedDraft only moves a candidate into the
 *      graduation research queue, and recordGraduation only
 *      records, after the fact, that a human already published
 *      the detailed profile elsewhere.
 *
 * Every mutation is called from a Server Action that has already
 * run requireAdmin() and passes the service-role client; every
 * mutation writes an explicit application-level audit row
 * (src/lib/admin/audit.js) with the actor and the review note.
 * The quality gate recommends; only a named human approves.
 *
 * Reads degrade honestly when a table is absent (migration not
 * applied yet): { available: false } with null/empty data, never
 * invented counts. The same applies to the privacy-friendly
 * analytics aggregate table: until a collector is wired and
 * rows exist, analytics status reads "not configured" and no
 * tracking is implied.
 */

export const CANDIDATE_STATUSES = [
  "discovered",
  "quarantined",
  "basic-candidate",
  "detailed-candidate",
  "basic-approved",
  "detailed-draft",
  "detailed-published",
  "rejected",
  "archived",
];

export const BASIC_LISTING_STATUSES = [
  "draft",
  "basic-approved",
  "graduated",
  "archived",
];

/** Candidate statuses a human may still act on from the queue. */
const ACTIONABLE_STATUSES = [
  "discovered",
  "quarantined",
  "basic-candidate",
  "detailed-candidate",
];

/** Statuses that mean a human already made a public decision. */
const PUBLIC_STATUSES = ["basic-approved", "detailed-published"];

const CANDIDATE_COLUMNS =
  "id, entity_type, identity_key, name, slug, brand_name, brand_slug, " +
  "model, summary, product_type_slug, ecosystems, countries, " +
  "headquarters, foundation_year, official_website_url, external_ids, " +
  "sources, source_id, status, quality_score, quality_decision, " +
  "quality_blockers, quality_warnings, linked_brand_id, " +
  "linked_product_id, sanity_document_id, reviewed_by, reviewed_at, " +
  "created_at, updated_at";

const BASIC_COLUMNS =
  "id, entity_type, slug, name, brand_name, brand_slug, model, summary, " +
  "product_type_slug, ecosystems, countries, official_website_url, " +
  "sources, status, is_indexable, approved_by, approved_at, " +
  "graduated_to_slug, candidate_id, created_at, updated_at";

const RUN_COLUMNS =
  "id, source_id, status, started_by, started_at, finished_at, " +
  "candidates_seen, candidates_new, notes";

// site_key (migrations 0023/0024) rides along on every section-aware
// read so queues can label and preserve the section. Loaders retry
// without it only for Smart Home / combined views when the column
// does not exist yet; a NAS view without the column is unavailable
// rather than leaking legacy Smart Home rows.
const candidateColumns = (withSiteKey) =>
  withSiteKey ? `site_key, ${CANDIDATE_COLUMNS}` : CANDIDATE_COLUMNS;
const basicColumns = (withSiteKey) =>
  withSiteKey ? `site_key, ${BASIC_COLUMNS}` : BASIC_COLUMNS;
const runColumns = (withSiteKey) =>
  withSiteKey ? `site_key, ${RUN_COLUMNS}` : RUN_COLUMNS;

export const DIRECTORY_PAGE_SIZE = 25;

/** Review-note form shared by every directory decision. */
export const directoryDecisionSchema = z.object({
  note: z.string().trim().max(1000).optional().default(""),
});

/** Recording a graduation requires the detailed slug + confirmation. */
export const directoryGraduationSchema = z.object({
  graduated_to_slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use the detailed profile slug."),
  confirmed_detailed_published: z.literal("on", {
    message:
      "Confirm the detailed profile is already published in Sanity " +
      "and the catalogue before recording graduation.",
  }),
  note: z.string().trim().max(1000).optional().default(""),
});

/** List filters for /admin/directory (GET params). */
export const directoryListSchema = z.object({
  status: z.enum(CANDIDATE_STATUSES).optional(),
  entity_type: z.enum(["brand", "product"]).optional(),
  q: z.string().trim().max(120).optional().default(""),
  min_quality: z.coerce.number().int().min(0).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

/**
 * True when an error means "this table/view does not exist yet"
 * (migration not applied), as opposed to a real failure.
 * PostgREST reports a missing table as PGRST205 (schema cache) or
 * Postgres 42P01 (undefined table); a missing view is the same.
 * @param {object|null} error
 * @returns {boolean}
 */
export function isMissingTableError(error) {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const message = String(error.message ?? "").toLowerCase();
  return (
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

const TABLES_NOT_APPLIED =
  "Directory tables are not available yet — migration 0019 " +
  "(directory staging) must be reviewed and applied first. " +
  "Nothing was changed.";

/**
 * Count rows in a table, optionally filtered by one column.
 * @param {object} client - Service-role client.
 * @param {string} table
 * @param {string} [column]
 * @param {string} [value]
 * @returns {Promise<number|null>} Null when the table is absent.
 */
export function isMissingSiteKeyError(error) {
  const message = String(error?.message ?? "").toLowerCase();
  return message.includes("site_key") && (message.includes("does not exist") || message.includes("could not find") || message.includes("schema cache") || error?.code === "42703" || error?.code === "PGRST204");
}
function specificSiteKey(siteKey) { return siteKey && siteKey !== "all" ? siteKey : null; }
async function countRows(client, table, column, value, siteKey = null) {
  const run = async (withSite) => {
    let query = client.from(table).select("id", { count: "exact", head: true });
    if (column) query = query.eq(column, value);
    if (withSite) query = query.eq("site_key", withSite);
    return query;
  };
  let { count, error } = await run(specificSiteKey(siteKey));
  if (error && isMissingSiteKeyError(error)) {
    if (specificSiteKey(siteKey) && siteKey !== "smart-home") return null;
    ({ count, error } = await run(null));
  }
  if (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
  return count ?? 0;
}

/**
 * Full-vs-basic listing counts exactly as the public UI merges
 * them: detailed (full published profile) wins on a shared slug,
 * so a basic listing underneath a detailed profile is not double
 * counted in the visible total.
 * @param {object} input
 * @param {string[]} input.detailedBrandSlugs
 * @param {string[]} input.detailedProductSlugs
 * @param {string[]} input.basicBrandSlugs
 * @param {string[]} input.basicProductSlugs
 * @returns {object}
 */
export function summarizeListingCounts({
  detailedBrandSlugs = [],
  detailedProductSlugs = [],
  basicBrandSlugs = [],
  basicProductSlugs = [],
} = {}) {
  const detailedBrands = new Set(detailedBrandSlugs.filter(Boolean));
  const detailedProducts = new Set(detailedProductSlugs.filter(Boolean));
  const basicBrands = new Set(basicBrandSlugs.filter(Boolean));
  const basicProducts = new Set(basicProductSlugs.filter(Boolean));
  const visibleBasicBrands = [...basicBrands].filter((slug) => !detailedBrands.has(slug));
  const visibleBasicProducts = [...basicProducts].filter((slug) => !detailedProducts.has(slug));
  return {
    detailedBrands: detailedBrands.size,
    detailedProducts: detailedProducts.size,
    basicBrands: basicBrands.size,
    basicProducts: basicProducts.size,
    basicBrandsVisible: visibleBasicBrands.length,
    basicProductsVisible: visibleBasicProducts.length,
    totalBrandsVisible: detailedBrands.size + visibleBasicBrands.length,
    totalProductsVisible: detailedProducts.size + visibleBasicProducts.length,
    // Basic listings still waiting to graduate to a full profile.
    awaitingGraduation: visibleBasicBrands.length + visibleBasicProducts.length,
  };
}

/**
 * Listing counts from the same daily-cached merged dataset the
 * public /products and /brands pages render (Supabase catalogue
 * UNION Sanity detailed profiles UNION visible basic listings,
 * deduped by slug with detailed winning). Counting only Supabase
 * catalogue rows here understated the directory (29 brands / 58
 * products) and treated graduated basic rows as still visible,
 * while the public merged truth was 100 / 1,534 with no visible
 * basic-only listings. Rows are already site scoped by the
 * dataset builder, so no other category can leak into these counts.
 * @param {object} datasets loadListingDatasets() result
 * @returns {object|null} Null when the dataset shape is absent.
 */
export function summarizeListingDatasets(datasets) {
  const productRows = datasets?.products?.rows;
  const brandRows = datasets?.brands?.rows;
  if (!Array.isArray(productRows) || !Array.isArray(brandRows)) return null;
  const slugs = (rows, tier) =>
    rows.filter((row) => row?.tier === tier).map((row) => row.slug);
  return {
    ...summarizeListingCounts({
      detailedBrandSlugs: slugs(brandRows, "detailed"),
      detailedProductSlugs: slugs(productRows, "detailed"),
      basicBrandSlugs: slugs(brandRows, "basic"),
      basicProductSlugs: slugs(productRows, "basic"),
    }),
    detailedBrandSlugs: [...new Set(slugs(brandRows, "detailed").filter(Boolean))],
  };
}

/**
 * Load listing counts, reusing the daily-cached public dataset.
 * Injectable for tests; a failed load reads as unavailable rather
 * than falling back to the old catalogue-only undercount.
 * @param {object} [options]
 * @param {object} [options.listingDatasets] Preloaded dataset.
 * @param {() => Promise<object>} [options.loadListingDatasets] Dataset loader.
 * @returns {Promise<object|null>}
 */
async function getListingCounts({ listingDatasets, loadListingDatasets, siteKey = null } = {}) {
  try {
    const load = loadListingDatasets
      ? (key) => loadListingDatasets(key)
      : async (key) =>
          (await import("../directory/listing-datasets.js")).loadListingDatasets(key);
    if (listingDatasets !== undefined) return summarizeListingDatasets(listingDatasets);
    if (siteKey === "all") {
      // Combined view sums the two live sections. Slug sets are
      // summed per section, never unioned: the same brand slug in
      // Smart Home and NAS is one visible brand on each site.
      const [smart, nas] = await Promise.all([load("smart-home"), load("nas-storage")]);
      const a = summarizeListingDatasets(smart);
      const b = summarizeListingDatasets(nas);
      if (!a || !b) return null;
      const sum = {};
      for (const key of Object.keys(a)) {
        if (key === "detailedBrandSlugs") continue;
        sum[key] = (a[key] ?? 0) + (b[key] ?? 0);
      }
      return {
        ...sum,
        detailedBrandSlugs: [...new Set([...a.detailedBrandSlugs, ...b.detailedBrandSlugs])],
        bySite: { "smart-home": a, "nas-storage": b },
      };
    }
    const datasets = await load(specificSiteKey(siteKey) ?? undefined);
    return summarizeListingDatasets(datasets);
  } catch {
    return null;
  }
}

/**
 * Structured-catalogue counts straight from Supabase for one
 * section (or both live sections): published products and the
 * distinct brands behind them, scoped by category slug. This is
 * the reconciliation counterpart to the visible listing counts
 * above — after the NAS SQL pack runs, NAS must read 225 published
 * products / 20 brands here as well as in the listing dataset.
 * Null when the catalogue tables cannot be read.
 */
async function getCatalogueDbCounts(client, siteKey) {
  try {
    const slugs = siteKey === "all" ? ["smart-home", "nas-storage"] : [specificSiteKey(siteKey) ?? "smart-home"];
    const bySite = {};
    for (const slug of slugs) {
      const { data: category, error: categoryError } = await client
        .from("categories").select("id").eq("slug", slug).maybeSingle();
      if (categoryError) throw categoryError;
      if (!category) {
        bySite[slug] = { publishedProducts: 0, publishedBrands: 0, totalProducts: 0, totalBrands: 0 };
        continue;
      }
      const rows = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await client
          .from("products").select("id, brand_id, status")
          .eq("category_id", category.id)
          .order("id", { ascending: true })
          .range(from, from + 999);
        if (error) throw error;
        rows.push(...(data ?? []));
        if ((data ?? []).length < 1000) break;
      }
      const published = rows.filter((row) => row.status === "published");
      bySite[slug] = {
        publishedProducts: published.length,
        publishedBrands: new Set(published.map((row) => row.brand_id).filter(Boolean)).size,
        totalProducts: rows.length,
        totalBrands: new Set(rows.map((row) => row.brand_id).filter(Boolean)).size,
      };
    }
    if (siteKey === "all") {
      const total = { publishedProducts: 0, publishedBrands: 0, totalProducts: 0, totalBrands: 0 };
      for (const counts of Object.values(bySite)) {
        for (const key of Object.keys(total)) total[key] += counts[key];
      }
      return { ...total, bySite };
    }
    return { ...bySite[slugs[0]], bySite };
  } catch {
    return null;
  }
}

/**
 * Paginated staging candidates, newest first. Honest
 * { available: false } when migration 0019 is not applied.
 * @param {object} client - Service-role client.
 * @param {object} [filters]
 * @param {string} [filters.status]
 * @param {string} [filters.entityType] - brand | product.
 * @param {string} [filters.q] - name/brand/model/slug search.
 * @param {number} [filters.minQuality] - minimum quality score.
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @returns {Promise<object>}
 */
export async function listStagingCandidates(
  client,
  { status = "", entityType = "", q = "", minQuality = null, page = 1, perPage = DIRECTORY_PAGE_SIZE, siteKey = null } = {},
) {
  const offset = (page - 1) * perPage;
  const apply = (query, withSite = specificSiteKey(siteKey)) => {
    let filtered = query;
    if (withSite) filtered = filtered.eq("site_key", withSite);
    if (status) filtered = filtered.eq("status", status);
    if (entityType) filtered = filtered.eq("entity_type", entityType);
    if (minQuality !== null && minQuality !== undefined) {
      filtered = filtered.gte("quality_score", minQuality);
    }
    const term = String(q).replace(/[%_,()]/g, " ").trim();
    if (term) {
      filtered = filtered.or(
        `name.ilike.%${term}%,brand_name.ilike.%${term}%,model.ilike.%${term}%,slug.ilike.%${term}%`,
      );
    }
    return filtered;
  };
  const run = async (withSite, withSiteKeyColumn = Boolean(specificSiteKey(siteKey)) || siteKey === "all") => Promise.all([
    apply(client.from("directory_staging_candidates").select("id", { count: "exact", head: true }), withSite),
    apply(client.from("directory_staging_candidates").select(candidateColumns(withSiteKeyColumn)).order("created_at", { ascending: false }).range(offset, offset + perPage - 1), withSite),
  ]);
  let [{ count, error: countError }, { data, error }] = await run(specificSiteKey(siteKey));
  if (isMissingSiteKeyError(countError) || isMissingSiteKeyError(error)) {
    if (specificSiteKey(siteKey) && siteKey !== "smart-home") return { available: false, siteKeyUnavailable: true, candidates: [], total: 0, page, perPage, totalPages: 1 };
    // Smart Home / combined view on a pre-0023 database: every row
    // is Smart Home by construction, so the unscoped retry is exact.
    [{ count, error: countError }, { data, error }] = await run(null, false);
  }
  if (countError) {
    if (isMissingTableError(countError)) {
      return { available: false, candidates: [], total: 0, page, perPage, totalPages: 1 };
    }
    throw countError;
  }
  if (error) throw error;
  const total = count ?? 0;
  return {
    available: true,
    candidates: data ?? [],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

/**
 * Basic listings, newest first, optionally by status.
 * @param {object} client
 * @param {object} [filters]
 * @param {string} [filters.status]
 * @param {number} [filters.limit]
 * @returns {Promise<{available: boolean, listings: object[]}>}
 */
export async function listBasicListings(
  client,
  { status = "", limit = 50, siteKey = null } = {},
) {
  const run = async (withSite, withSiteKeyColumn = Boolean(specificSiteKey(siteKey)) || siteKey === "all") => {
    let query = client.from("directory_basic_listings").select(basicColumns(withSiteKeyColumn)).order("created_at", { ascending: false }).limit(limit);
    if (status) query = query.eq("status", status);
    if (withSite) query = query.eq("site_key", withSite);
    return query;
  };
  let { data, error } = await run(specificSiteKey(siteKey));
  if (error && isMissingSiteKeyError(error)) {
    if (specificSiteKey(siteKey) && siteKey !== "smart-home") return { available: false, siteKeyUnavailable: true, listings: [] };
    ({ data, error } = await run(null, false));
  }
  if (error) {
    if (isMissingTableError(error)) return { available: false, listings: [] };
    throw error;
  }
  return { available: true, listings: data ?? [] };
}

/**
 * The graduation research queue: candidates the quality gate (or a
 * human) flagged as detailed-worthy, plus those already being
 * researched as detailed drafts. Research only — publishing the
 * detailed profile happens in Sanity + the catalogue publish gate.
 * @param {object} client
 * @param {object} [options]
 * @param {number} [options.limit]
 * @returns {Promise<{available: boolean, candidates: object[]}>}
 */
export async function listGraduationQueue(client, { limit = 50, siteKey = null } = {}) {
  const run = async (withSite, withSiteKeyColumn = Boolean(specificSiteKey(siteKey)) || siteKey === "all") => { let q = client.from("directory_staging_candidates").select(candidateColumns(withSiteKeyColumn)).in("status", ["detailed-candidate", "detailed-draft"]); if (withSite) q = q.eq("site_key", withSite); return q.order("quality_score", { ascending: false }).limit(limit); };
  let { data, error } = await run(specificSiteKey(siteKey));
  if (error && isMissingSiteKeyError(error)) { if (specificSiteKey(siteKey) && siteKey !== "smart-home") return { available: false, siteKeyUnavailable: true, candidates: [] }; ({ data, error } = await run(null, false)); }
  if (error) {
    if (isMissingTableError(error)) return { available: false, candidates: [] };
    throw error;
  }
  return { available: true, candidates: data ?? [] };
}

/**
 * Privacy-friendly analytics status. Reads ONLY the daily
 * aggregate table from migration 0022:
 * one row per day/path-group with a count — no cookies, no IP
 * addresses, no user agents, no per-visitor rows. Until that
 * migration is applied AND a collector is wired, this returns
 * configured: false and the dashboard says so plainly. No
 * tracking is invented here.
 * @param {object} client
 * @returns {Promise<{configured: boolean, tablePresent: boolean,
 *   last28Days: number|null, topPaths: object[]}>}
 */
export async function getAnalyticsStatus(client, { siteKey = null } = {}) {
  const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const run = async (withSite) => { let q = client.from("privacy_analytics_daily_counts").select("day, path_group, view_count").gte("day", since); if (withSite) q = q.eq("site_key", withSite); return q.order("day", { ascending: false }).limit(1000); };
  let { data, error } = await run(specificSiteKey(siteKey));
  if (error && isMissingSiteKeyError(error) && specificSiteKey(siteKey)) {
    if (siteKey !== "smart-home") return { configured: false, tablePresent: true, siteKeyUnavailable: true, last28Days: null, topPaths: [] };
    ({ data, error } = await run(null));
  }
  if (error) {
    if (isMissingTableError(error)) {
      return { configured: false, tablePresent: false, last28Days: null, topPaths: [] };
    }
    throw error;
  }
  const rows = data ?? [];
  const byPath = new Map();
  let total = 0;
  for (const row of rows) {
    total += row.view_count ?? 0;
    byPath.set(row.path_group, (byPath.get(row.path_group) ?? 0) + (row.view_count ?? 0));
  }
  const topPaths = [...byPath.entries()]
    .map(([pathGroup, views]) => ({ pathGroup, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);
  // Table present but empty = migration applied, collector not
  // wired yet. That is still "not configured", said honestly.
  return {
    configured: rows.length > 0,
    tablePresent: true,
    last28Days: rows.length > 0 ? total : null,
    topPaths,
  };
}

/**
 * Directory overview for the dashboard and /admin/directory:
 * tier counts, quality distribution, discovery sources,
 * completeness (migration 0021 view) and analytics status.
 * Every section reports available: false / null when its table
 * is absent — placeholders are labelled, never filled in.
 * Internal operations data only; none of these totals are
 * rendered on public pages.
 * @param {object} client
 * @param {object} [options] Listing dataset injection for tests.
 * @param {object} [options.listingDatasets] Preloaded dataset.
 * @param {() => Promise<object>} [options.loadListingDatasets] Loader.
 * @returns {Promise<object>}
 */
export async function getDirectoryOverview(
  client,
  { listingDatasets, loadListingDatasets, siteKey = null } = {},
) {
  // Every independent read starts together. The previous version
  // awaited 13 status counts, quality, runs, coverage, analytics,
  // listing joins and graduation rows one after another, so admin
  // latency was the sum of ~21 round trips; now it is roughly the
  // slowest single read (plus the daily-cached listing dataset).
  const countByStatus = (table, statuses) =>
    Promise.all(statuses.map((status) => countRows(client, table, "status", status, siteKey)));
  const countWhere = async (table, filters) => {
    const run = async (withSite) => { let query = client.from(table).select("id", { count: "exact", head: true }); for (const [column, value] of Object.entries(filters)) query = query.eq(column, value); if (withSite) query = query.eq("site_key", withSite); return query; };
    let { count, error } = await run(specificSiteKey(siteKey));
    if (error && isMissingSiteKeyError(error) && specificSiteKey(siteKey)) { if (siteKey !== "smart-home") return null; ({ count, error } = await run(null)); }
    if (error) {
      if (isMissingTableError(error)) return null;
      throw error;
    }
    return count ?? 0;
  };

  const [
    candidateCountValues,
    basicCountValues,
    qualityResult,
    runsResult,
    coverageResult,
    analytics,
    listings,
    graduationBrandCount,
    graduationProductCount,
    catalogueDb,
  ] = await Promise.all([
    countByStatus("directory_staging_candidates", CANDIDATE_STATUSES),
    countByStatus("directory_basic_listings", BASIC_LISTING_STATUSES),
    (async () => {
      const run = async (withSite) => {
        const rows = [];
        for (let from = 0; from < 20000; from += 1000) {
          let q = client.from("directory_staging_candidates")
            .select("quality_score, quality_decision, source_id")
            .order("id", { ascending: true })
            .range(from, from + 999);
          if (withSite) q = q.eq("site_key", withSite);
          const { data, error } = await q;
          if (error) return { data: null, error };
          rows.push(...(data ?? []));
          if ((data ?? []).length < 1000) break;
        }
        return { data: rows, error: null };
      };
      let result = await run(specificSiteKey(siteKey));
      if (result.error && isMissingSiteKeyError(result.error)) {
        result = specificSiteKey(siteKey) && siteKey !== "smart-home"
          ? { data: [], error: null, siteKeyUnavailable: true }
          : await run(null);
      }
      return result;
    })(),
    (async () => {
      const run = async (withSite, withColumn) => {
        let q = client.from("directory_discovery_runs").select(runColumns(withColumn));
        if (withSite) q = q.eq("site_key", withSite);
        return q.order("started_at", { ascending: false }).limit(8);
      };
      let result = await run(specificSiteKey(siteKey), true);
      if (result.error && isMissingSiteKeyError(result.error)) {
        result = specificSiteKey(siteKey) && siteKey !== "smart-home"
          ? { data: [], error: null, siteKeyUnavailable: true }
          : await run(null, false);
      }
      return result;
    })(),
    (async () => {
      const columns =
        "brand_slug, brand_name, completeness_status, " +
        "expected_current_models, published_models, draft_models, " +
        "published_coverage_pct, last_audited_at, next_audit_due";
      const run = async (withSiteKey) => {
        const rows = [];
        for (let from = 0; ; from += 1000) {
          let q = client.from("brand_coverage_summary")
            .select(withSiteKey ? `site_key, ${columns}` : columns)
            .order("brand_slug", { ascending: true })
            .range(from, from + 999);
          if (withSiteKey && specificSiteKey(siteKey)) q = q.eq("site_key", siteKey);
          const { data, error } = await q;
          if (error) return { data: null, error };
          rows.push(...(data ?? []));
          if ((data ?? []).length < 1000) break;
        }
        return { data: rows, error: null };
      };
      let result = await run(true);
      if (result.error && isMissingSiteKeyError(result.error)) result = await run(false);
      return result;
    })(),
    getAnalyticsStatus(client, { siteKey }),
    getListingCounts({ listingDatasets, loadListingDatasets, siteKey }),
    Promise.all(
      ["detailed-candidate", "detailed-draft"].map((status) =>
        countWhere("directory_staging_candidates", { entity_type: "brand", status }),
      ),
    ).then((values) => (values.includes(null) ? null : values.reduce((a, b) => a + b, 0))),
    Promise.all(
      ["detailed-candidate", "detailed-draft"].map((status) =>
        countWhere("directory_staging_candidates", { entity_type: "product", status }),
      ),
    ).then((values) => (values.includes(null) ? null : values.reduce((a, b) => a + b, 0))),
    getCatalogueDbCounts(client, siteKey),
  ]);

  const stagingAvailable = !candidateCountValues.includes(null);
  const basicAvailable = !basicCountValues.includes(null);
  const candidateCounts = Object.fromEntries(
    CANDIDATE_STATUSES.map((status, index) => [status, candidateCountValues[index] ?? 0]),
  );
  const basicCounts = Object.fromEntries(
    BASIC_LISTING_STATUSES.map((status, index) => [status, basicCountValues[index] ?? 0]),
  );

  // Quality distribution + source breakdown from a bounded sample
  // of staging rows (operations view, not a public statistic).
  let quality = null;
  let sources = null;
  let recentRuns = null;
  if (stagingAvailable) {
    if (qualityResult.error) throw qualityResult.error;
    const rows = qualityResult.data ?? [];
    quality = {
      scored: rows.filter((row) => row.quality_score !== null && row.quality_score !== undefined).length,
      unscored: rows.filter((row) => row.quality_score === null || row.quality_score === undefined).length,
      bands: {
        "80-100": rows.filter((row) => row.quality_score >= 80).length,
        "50-79": rows.filter((row) => row.quality_score >= 50 && row.quality_score < 80).length,
        "0-49": rows.filter(
          (row) => row.quality_score !== null && row.quality_score !== undefined && row.quality_score < 50,
        ).length,
      },
      decisions: {},
      sampled: rows.length,
    };
    const bySource = new Map();
    for (const row of rows) {
      if (row.quality_decision) {
        quality.decisions[row.quality_decision] =
          (quality.decisions[row.quality_decision] ?? 0) + 1;
      }
      bySource.set(row.source_id, (bySource.get(row.source_id) ?? 0) + 1);
    }
    sources = [...bySource.entries()]
      .map(([sourceId, candidates]) => ({ sourceId, candidates }))
      .sort((a, b) => b.candidates - a.candidates);

    if (runsResult.error) {
      if (!isMissingTableError(runsResult.error)) throw runsResult.error;
    } else {
      recentRuns = runsResult.data ?? [];
    }
  }

  // Completeness is scoped to the selected site detailed brands in
  // the public merged dataset. The coverage view spans every row
  // in the brands table across categories; audited means a recorded audit status /
  // timestamp for one of those detailed brands, never inferred
  // from having products.
  let completeness = null;
  if (coverageResult.error) {
    if (!isMissingTableError(coverageResult.error)) throw coverageResult.error;
  } else if (listings) {
    const detailedSlugs = new Set(listings.detailedBrandSlugs ?? []);
    const rows = (coverageResult.data ?? []).filter(
      (row) =>
        detailedSlugs.has(row.brand_slug) &&
        // Legacy view rows have no site_key; slug scoping above is
        // the fallback. Section rows must match the section (or be
        // one of the two live sections in the combined view).
        (!row.site_key ||
          siteKey === "all" ||
          !specificSiteKey(siteKey) ||
          row.site_key === siteKey),
    );
    const auditedRows = rows.filter(
      (row) =>
        row.last_audited_at ||
        (row.completeness_status && row.completeness_status !== "not-audited"),
    );
    const detailedTotal = listings.bySite
      ? Object.values(listings.bySite).reduce((sum, site) => sum + site.detailedBrands, 0)
      : detailedSlugs.size;
    const byStatus = { "not-audited": Math.max(0, detailedTotal - auditedRows.length) };
    for (const row of auditedRows) {
      const key = row.completeness_status ?? "not-audited";
      byStatus[key] = (byStatus[key] ?? 0) + 1;
    }
    completeness = {
      brands: listings.bySite
        ? Object.values(listings.bySite).reduce((sum, site) => sum + site.detailedBrands, 0)
        : detailedSlugs.size,
      byStatus,
      audited: auditedRows.length,
      dueNext: rows
        .filter((row) => row.next_audit_due)
        .sort((a, b) => String(a.next_audit_due).localeCompare(String(b.next_audit_due)))
        .slice(0, 8),
    };
  }

  const graduationByEntity =
    stagingAvailable && graduationBrandCount !== null && graduationProductCount !== null
      ? { brands: graduationBrandCount, products: graduationProductCount }
      : null;

  return {
    siteKey: specificSiteKey(siteKey),
    listings,
    catalogueDb,
    graduationByEntity,
    stagingAvailable,
    basicAvailable,
    candidateCounts: stagingAvailable ? candidateCounts : null,
    basicCounts: basicAvailable ? basicCounts : null,
    tiers: {
      staging: stagingAvailable
        ? ACTIONABLE_STATUSES.reduce((sum, s) => sum + (candidateCounts[s] ?? 0), 0)
        : null,
      basicApproved: basicAvailable ? (basicCounts["basic-approved"] ?? 0) : null,
      detailedDraft: stagingAvailable ? (candidateCounts["detailed-draft"] ?? 0) : null,
      detailedPublished: stagingAvailable
        ? (candidateCounts["detailed-published"] ?? 0)
        : null,
      graduated: basicAvailable ? (basicCounts.graduated ?? 0) : null,
    },
    queues: {
      basicApprovals: stagingAvailable
        ? (candidateCounts["basic-candidate"] ?? 0)
        : null,
      graduationResearch: stagingAvailable
        ? (candidateCounts["detailed-candidate"] ?? 0) +
          (candidateCounts["detailed-draft"] ?? 0)
        : null,
      quarantined: stagingAvailable ? (candidateCounts.quarantined ?? 0) : null,
    },
    quality,
    sources,
    recentRuns,
    completeness,
    analytics,
  };
}

/**
 * Load one candidate; missingTable when 0019 is not applied.
 * @param {object} client
 * @param {string} id
 * @returns {Promise<object>}
 */
async function loadCandidate(client, id) {
  const run = (withSiteKey) => client
    .from("directory_staging_candidates")
    .select(candidateColumns(withSiteKey))
    .eq("id", id)
    .maybeSingle();
  let { data, error } = await run(true);
  if (error && isMissingSiteKeyError(error)) {
    // Pre-0023 database: every candidate is Smart Home.
    ({ data, error } = await run(false));
    if (data) data = { ...data, site_key: "smart-home" };
  }
  if (error) {
    if (isMissingTableError(error)) return { missingTable: true, candidate: null };
    throw error;
  }
  return { missingTable: false, candidate: data ?? null };
}

/**
 * Update one candidate and return the fresh row.
 * @param {object} client
 * @param {string} id
 * @param {object} update
 * @returns {Promise<object>}
 */
async function updateCandidate(client, id, update) {
  const run = (withSiteKey) => client
    .from("directory_staging_candidates")
    .update(update)
    .eq("id", id)
    .select(candidateColumns(withSiteKey))
    .single();
  let { data, error } = await run(true);
  if (error && isMissingSiteKeyError(error)) ({ data, error } = await run(false));
  if (error) throw error;
  return data;
}

/**
 * Approve a basic-candidate as a basic listing. Human act only:
 * the quality gate must already have passed it as
 * basic-candidate, it must carry at least one recorded source,
 * and the approver + timestamp are recorded (the schema CHECK
 * requires both). The listing stays noindex and out of the
 * sitemap; this never publishes a detailed profile.
 * @param {object} client
 * @param {string} actorId - Admin user id (from requireAdmin).
 * @param {string} candidateId
 * @param {object} [input]
 * @param {string} [input.note]
 * @returns {Promise<{ok: boolean, error?: string, listing?: object}>}
 */
export async function approveBasicCandidate(
  client,
  actorId,
  candidateId,
  { note = "" } = {},
) {
  try {
    const { missingTable, candidate } = await loadCandidate(client, candidateId);
    if (missingTable) return { ok: false, error: TABLES_NOT_APPLIED };
    if (!candidate) return { ok: false, error: "Candidate not found." };
    if (candidate.status !== "basic-candidate") {
      return {
        ok: false,
        error:
          `Only a basic-candidate can be approved as a basic listing ` +
          `(this one is ${candidate.status}). Quarantined or ` +
          "unscored candidates must pass the quality gate first.",
      };
    }
    if (!Array.isArray(candidate.sources) || candidate.sources.length === 0) {
      return {
        ok: false,
        error:
          "This candidate has no recorded source. A basic listing " +
          "must be source-labelled, so it cannot be approved yet.",
      };
    }

    // The basic listing inherits the candidate's section. The same
    // slug may exist as a basic listing on another site (migration
    // 0024 makes uniqueness per site_key); only this section's row
    // blocks or is updated here.
    const siteKey = candidate.site_key ?? "smart-home";
    const loadExisting = async (withSiteKey) => {
      const { data, error } = await client
        .from("directory_basic_listings")
        .select(basicColumns(withSiteKey))
        .eq("entity_type", candidate.entity_type)
        .eq("slug", candidate.slug);
      if (error) return { data: null, error };
      // Match this section only; a legacy row without site_key is
      // Smart Home by construction (pre-0023 default).
      const match = (data ?? []).find(
        (row) => row.site_key === siteKey || (siteKey === "smart-home" && !row.site_key),
      );
      return { data: match ?? null, error: null };
    };
    let existing = await loadExisting(true);
    let siteKeyColumnPresent = true;
    if (existing.error && isMissingSiteKeyError(existing.error)) {
      if (siteKey !== "smart-home") {
        return {
          ok: false,
          error:
            "This candidate belongs to a section whose site_key " +
            "column is not applied yet (migrations 0023/0024). " +
            "Nothing was changed.",
        };
      }
      siteKeyColumnPresent = false;
      existing = await loadExisting(false);
    }
    if (existing.error) {
      if (isMissingTableError(existing.error)) {
        return { ok: false, error: TABLES_NOT_APPLIED };
      }
      throw existing.error;
    }
    if (existing.data?.status === "basic-approved") {
      return { ok: false, error: "This basic listing is already approved." };
    }
    if (existing.data?.status === "graduated") {
      return {
        ok: false,
        error:
          "This slug already graduated to a detailed profile; a " +
          "basic listing must not be recreated underneath it.",
      };
    }

    const now = new Date().toISOString();
    const listingValues = {
      ...(siteKeyColumnPresent ? { site_key: siteKey } : {}),
      entity_type: candidate.entity_type,
      slug: candidate.slug,
      name: candidate.name,
      brand_name: candidate.brand_name,
      brand_slug: candidate.brand_slug,
      model: candidate.model,
      summary: candidate.summary,
      product_type_slug: candidate.product_type_slug,
      ecosystems: candidate.ecosystems ?? [],
      countries: candidate.countries ?? [],
      official_website_url: candidate.official_website_url,
      sources: candidate.sources,
      status: "basic-approved",
      approved_by: actorId,
      approved_at: now,
      candidate_id: candidate.id,
    };
    // Update this section's existing row by id, else insert. This
    // avoids depending on which unique constraint the database has
    // (legacy entity+slug vs per-site site_key+entity+slug).
    const write = existing.data
      ? client.from("directory_basic_listings").update(listingValues).eq("id", existing.data.id)
      : client.from("directory_basic_listings").insert(listingValues);
    const { data: listing, error: upsertError } = await write
      .select(basicColumns(siteKeyColumnPresent))
      .single();
    if (upsertError) throw upsertError;

    await updateCandidate(client, candidate.id, {
      status: "basic-approved",
      reviewed_by: actorId,
      reviewed_at: now,
    });
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "directory_basic_listings",
      recordId: listing.id,
      previousValues: { candidate_status: candidate.status },
      newValues: {
        decision: "basic-approved",
        candidate_id: candidate.id,
        entity_type: candidate.entity_type,
        slug: candidate.slug,
        site_key: siteKey,
        note: note || null,
      },
    });
    return { ok: true, listing };
  } catch (error) {
    console.error("approveBasicCandidate failed:", error);
    return { ok: false, error: "Could not approve the basic listing. Please try again." };
  }
}

/**
 * Quarantine or reject a staging candidate. Neither is available
 * once a human has made it public (basic-approved /
 * detailed-published) — public states are undone by archiving
 * the basic listing, not by rewriting staging history. Rejecting
 * requires a note so the reason survives in the audit log.
 * @param {object} client
 * @param {string} actorId
 * @param {string} candidateId
 * @param {object} input
 * @param {"quarantined"|"rejected"} input.status
 * @param {string} [input.note]
 * @returns {Promise<{ok: boolean, error?: string, candidate?: object}>}
 */
export async function setCandidateReviewStatus(
  client,
  actorId,
  candidateId,
  { status, note = "" },
) {
  if (!["quarantined", "rejected"].includes(status)) {
    return { ok: false, error: "Unsupported review status." };
  }
  if (status === "rejected" && !note.trim()) {
    return { ok: false, error: "Rejecting a candidate requires a note." };
  }
  try {
    const { missingTable, candidate } = await loadCandidate(client, candidateId);
    if (missingTable) return { ok: false, error: TABLES_NOT_APPLIED };
    if (!candidate) return { ok: false, error: "Candidate not found." };
    if (PUBLIC_STATUSES.includes(candidate.status) || candidate.status === "detailed-draft") {
      return {
        ok: false,
        error:
          `This candidate is ${candidate.status}; it can no longer be ` +
          `${status} from staging. Archive the basic listing instead ` +
          "if it must come down.",
      };
    }
    const now = new Date().toISOString();
    const updated = await updateCandidate(client, candidate.id, {
      status,
      reviewed_by: actorId,
      reviewed_at: now,
    });
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "directory_staging_candidates",
      recordId: candidate.id,
      previousValues: { status: candidate.status },
      newValues: { decision: status, slug: candidate.slug, note: note || null },
    });
    return { ok: true, candidate: updated };
  } catch (error) {
    console.error("setCandidateReviewStatus failed:", error);
    return { ok: false, error: "Could not update the candidate. Please try again." };
  }
}

/**
 * Move a candidate into the graduation research queue
 * (detailed-draft). This records human intent to research a
 * detailed Sanity profile + verified catalogue entry. It does
 * NOT publish anything, create a Sanity document, or touch
 * brands/products — that remains a separate human publish act.
 * @param {object} client
 * @param {string} actorId
 * @param {string} candidateId
 * @param {object} [input]
 * @param {string} [input.note]
 * @returns {Promise<{ok: boolean, error?: string, candidate?: object}>}
 */
export async function markDetailedDraft(
  client,
  actorId,
  candidateId,
  { note = "" } = {},
) {
  try {
    const { missingTable, candidate } = await loadCandidate(client, candidateId);
    if (missingTable) return { ok: false, error: TABLES_NOT_APPLIED };
    if (!candidate) return { ok: false, error: "Candidate not found." };
    if (!["detailed-candidate", "basic-approved", "basic-candidate"].includes(candidate.status)) {
      return {
        ok: false,
        error:
          `Only a detailed-candidate, basic-candidate or ` +
          `basic-approved entry can enter graduation research ` +
          `(this one is ${candidate.status}).`,
      };
    }
    const now = new Date().toISOString();
    const updated = await updateCandidate(client, candidate.id, {
      status: "detailed-draft",
      reviewed_by: actorId,
      reviewed_at: now,
    });
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "directory_staging_candidates",
      recordId: candidate.id,
      previousValues: { status: candidate.status },
      newValues: {
        decision: "detailed-draft",
        slug: candidate.slug,
        note: note || null,
        auto_published: false,
      },
    });
    return { ok: true, candidate: updated };
  } catch (error) {
    console.error("markDetailedDraft failed:", error);
    return { ok: false, error: "Could not queue graduation research. Please try again." };
  }
}

/**
 * Archive a basic listing (takes the noindex basic page down).
 * Human act, audited; the staging candidate history is kept.
 * @param {object} client
 * @param {string} actorId
 * @param {string} listingId
 * @param {object} [input]
 * @param {string} [input.note]
 * @returns {Promise<{ok: boolean, error?: string, listing?: object}>}
 */
export async function archiveBasicListing(
  client,
  actorId,
  listingId,
  { note = "" } = {},
) {
  try {
    const { data: listing, error } = await client
      .from("directory_basic_listings")
      .select(BASIC_COLUMNS)
      .eq("id", listingId)
      .maybeSingle();
    if (error) {
      if (isMissingTableError(error)) return { ok: false, error: TABLES_NOT_APPLIED };
      throw error;
    }
    if (!listing) return { ok: false, error: "Basic listing not found." };
    if (listing.status === "archived") {
      return { ok: false, error: "This basic listing is already archived." };
    }
    if (listing.status === "graduated") {
      return {
        ok: false,
        error: "A graduated listing is history; it cannot be archived.",
      };
    }
    const { data: updated, error: updateError } = await client
      .from("directory_basic_listings")
      .update({ status: "archived" })
      .eq("id", listingId)
      .select(BASIC_COLUMNS)
      .single();
    if (updateError) throw updateError;
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "directory_basic_listings",
      recordId: listingId,
      previousValues: { status: listing.status },
      newValues: { decision: "archived", slug: listing.slug, note: note || null },
    });
    return { ok: true, listing: updated };
  } catch (error) {
    console.error("archiveBasicListing failed:", error);
    return { ok: false, error: "Could not archive the basic listing. Please try again." };
  }
}

/**
 * Record that a basic listing graduated: a human has ALREADY
 * published the detailed profile (Sanity) and verified catalogue
 * entry (Supabase publish gate) under graduatedToSlug. This
 * function publishes nothing itself; without the explicit
 * confirmation flag it refuses. The basic listing then stops
 * being served and the detailed profile is the canonical page.
 * @param {object} client
 * @param {string} actorId
 * @param {string} listingId
 * @param {object} input
 * @param {string} input.graduatedToSlug
 * @param {boolean} input.confirmedDetailedPublished
 * @param {string} [input.note]
 * @returns {Promise<{ok: boolean, error?: string, listing?: object}>}
 */
export async function recordGraduation(
  client,
  actorId,
  listingId,
  { graduatedToSlug, confirmedDetailedPublished, note = "" },
) {
  if (!confirmedDetailedPublished) {
    return {
      ok: false,
      error:
        "Graduation can only be recorded after a human has " +
        "published the detailed profile in Sanity and verified " +
        "the catalogue entry. Nothing is auto-published here.",
    };
  }
  try {
    const { data: listing, error } = await client
      .from("directory_basic_listings")
      .select(BASIC_COLUMNS)
      .eq("id", listingId)
      .maybeSingle();
    if (error) {
      if (isMissingTableError(error)) return { ok: false, error: TABLES_NOT_APPLIED };
      throw error;
    }
    if (!listing) return { ok: false, error: "Basic listing not found." };
    if (listing.status !== "basic-approved") {
      return {
        ok: false,
        error: `Only a basic-approved listing can graduate (this one is ${listing.status}).`,
      };
    }
    const { data: updated, error: updateError } = await client
      .from("directory_basic_listings")
      .update({ status: "graduated", graduated_to_slug: graduatedToSlug })
      .eq("id", listingId)
      .select(BASIC_COLUMNS)
      .single();
    if (updateError) throw updateError;

    if (listing.candidate_id) {
      await updateCandidate(client, listing.candidate_id, {
        status: "detailed-published",
        reviewed_by: actorId,
        reviewed_at: new Date().toISOString(),
      });
    }
    await logAdminAction(client, {
      actorId,
      action: "update",
      tableName: "directory_basic_listings",
      recordId: listingId,
      previousValues: { status: listing.status },
      newValues: {
        decision: "graduated",
        slug: listing.slug,
        graduated_to_slug: graduatedToSlug,
        note: note || null,
        auto_published: false,
      },
    });
    return { ok: true, listing: updated };
  } catch (error) {
    console.error("recordGraduation failed:", error);
    return { ok: false, error: "Could not record graduation. Please try again." };
  }
}
