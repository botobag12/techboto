/**
 * Candidate normalisation for directory discovery.
 *
 * Pure functions: adapters hand raw source records here and get back
 * one canonical candidate shape, or a list of problems. Nothing here
 * writes anywhere; a normalised candidate is still private staging
 * data until a human approves a basic or detailed listing.
 */
import {
  DIRECTORY_ECOSYSTEMS,
  DIRECTORY_PRODUCT_TYPES,
  getDiscoverySource,
} from "./config.js";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COUNTRY_PATTERN = /^[A-Z]{2}$/;

export function isValidSlug(value) {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

/** URL-safe slug from a display name; "" when nothing usable remains. */
export function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/g, "");
}

function cleanText(value, max = 500) {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : null;
}

/** Only http(s) URLs with a real host survive; everything else is null. */
export function cleanUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (!url.hostname.includes(".")) return null;
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

/** ISO 3166-1 alpha-2 codes only, de-duplicated, order preserved. */
export function cleanCountryCodes(values) {
  if (!Array.isArray(values)) return [];
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const code = String(value ?? "").trim().toUpperCase();
    if (COUNTRY_PATTERN.test(code) && !seen.has(code)) {
      seen.add(code);
      out.push(code);
    }
  }
  return out;
}

function cleanVocabulary(values, allowed) {
  if (!Array.isArray(values)) return [];
  const allowedSet = new Set(allowed);
  return [...new Set(values.map((v) => slugify(v)).filter((v) => allowedSet.has(v)))];
}

/**
 * Stable identity key for de-duplication. External IDs (Wikidata QID,
 * Matter VID/PID, barcode, Z-Wave certification id) beat name
 * matching; a product also keys on brand + model so regional
 * variants with different model numbers stay separate candidates.
 */
export function candidateIdentityKey(candidate) {
  const external = (candidate.externalIds ?? [])
    .filter((entry) => entry?.system && entry?.value)
    .map((entry) => `${slugify(entry.system)}:${String(entry.value).trim().toLowerCase()}`)
    .sort();
  if (external.length) return `${candidate.entityType}|${external[0]}`;
  const parts = [candidate.entityType, slugify(candidate.brandName ?? candidate.name)];
  if (candidate.entityType === "product") {
    parts.push(slugify(candidate.model ?? candidate.name));
  }
  return parts.join("|");
}

/**
 * Normalise one raw discovery record.
 * @param {object} raw adapter output
 * @returns {{ candidate: object|null, problems: string[] }}
 */
export function normalizeCandidate(raw) {
  const problems = [];
  if (!raw || typeof raw !== "object") {
    return { candidate: null, problems: ["record-not-an-object"] };
  }
  const source = getDiscoverySource(raw.sourceId);
  if (!source) problems.push("unknown-source");

  const entityType = raw.entityType === "product" ? "product" : "brand";
  if (source && !source.entityTypes.includes(entityType)) {
    problems.push("entity-type-not-supported-by-source");
  }

  const name = cleanText(raw.name, 160);
  if (!name) problems.push("missing-name");

  const brandName =
    entityType === "product" ? cleanText(raw.brandName, 160) : name;
  if (entityType === "product" && !brandName) problems.push("missing-brand");

  const model = entityType === "product" ? cleanText(raw.model, 120) : null;
  const slug = isValidSlug(raw.slug) ? raw.slug : slugify(name ?? "");
  if (!slug) problems.push("missing-slug");

  const productTypeSlug =
    entityType === "product" ? slugify(raw.productTypeSlug ?? "") : null;
  if (
    entityType === "product" &&
    productTypeSlug &&
    !DIRECTORY_PRODUCT_TYPES.includes(productTypeSlug)
  ) {
    problems.push("unmapped-product-type");
  }

  const externalIds = Array.isArray(raw.externalIds)
    ? raw.externalIds
        .filter((e) => e?.system && e?.value)
        .map((e) => ({
          system: slugify(e.system),
          value: String(e.value).trim().slice(0, 128),
        }))
        .filter((e) => e.system && e.value)
    : [];

  const sources = Array.isArray(raw.sources)
    ? raw.sources
        .map((s) => ({
          sourceId: getDiscoverySource(s?.sourceId) ? s.sourceId : raw.sourceId,
          url: cleanUrl(s?.url),
          title: cleanText(s?.title, 200),
          accessedAt: cleanText(s?.accessedAt, 40),
          official: s?.official === true,
        }))
        .filter((s) => s.url)
    : [];

  const foundationYear = Number.isInteger(raw.foundationYear)
    ? raw.foundationYear
    : null;
  if (
    foundationYear !== null &&
    (foundationYear < 1500 || foundationYear > new Date().getFullYear())
  ) {
    problems.push("implausible-foundation-year");
  }

  const candidate = {
    entityType,
    name,
    slug: slug || null,
    brandName,
    brandSlug: brandName ? slugify(brandName) : null,
    model,
    summary: cleanText(raw.summary, 600),
    productTypeSlug: productTypeSlug || null,
    ecosystems: cleanVocabulary(raw.ecosystems, DIRECTORY_ECOSYSTEMS),
    countries: cleanCountryCodes(raw.countries),
    headquarters: cleanText(raw.headquarters, 160),
    foundationYear:
      foundationYear !== null && !problems.includes("implausible-foundation-year")
        ? foundationYear
        : null,
    officialWebsiteUrl: cleanUrl(raw.officialWebsiteUrl),
    externalIds,
    sources,
    sourceId: source?.id ?? null,
    // Discovery output is private staging data by construction.
    tier: "staging",
    status: "discovered",
    indexable: false,
  };
  candidate.identityKey = candidateIdentityKey(candidate);
  return { candidate: problems.length && !name ? null : candidate, problems };
}

/**
 * Merge a re-discovered candidate into the stored one. Verified /
 * human-entered fields always win; discovery only fills blanks and
 * appends provenance. Returns a new object; inputs are not mutated.
 */
export function mergeCandidate(existing, incoming) {
  if (!existing) return incoming;
  if (!incoming) return existing;
  const merged = { ...existing };
  for (const field of [
    "name",
    "slug",
    "brandName",
    "brandSlug",
    "model",
    "summary",
    "productTypeSlug",
    "headquarters",
    "foundationYear",
    "officialWebsiteUrl",
  ]) {
    if (merged[field] == null || merged[field] === "") {
      merged[field] = incoming[field] ?? merged[field];
    }
  }
  for (const field of ["ecosystems", "countries"]) {
    merged[field] = [...new Set([...(existing[field] ?? []), ...(incoming[field] ?? [])])];
  }
  const idKey = (e) => `${e.system}:${e.value}`;
  const ids = new Map((existing.externalIds ?? []).map((e) => [idKey(e), e]));
  for (const entry of incoming.externalIds ?? []) ids.set(idKey(entry), entry);
  merged.externalIds = [...ids.values()];

  const sourceKey = (s) => `${s.sourceId}:${s.url}`;
  const sources = new Map((existing.sources ?? []).map((s) => [sourceKey(s), s]));
  for (const entry of incoming.sources ?? []) sources.set(sourceKey(entry), entry);
  merged.sources = [...sources.values()];

  // A merge can never change tier/status/indexability: promotion is a
  // human decision through the staging state machine.
  merged.tier = existing.tier;
  merged.status = existing.status;
  merged.indexable = existing.indexable === true && existing.tier === "detailed";
  merged.identityKey = candidateIdentityKey(merged);
  return merged;
}
