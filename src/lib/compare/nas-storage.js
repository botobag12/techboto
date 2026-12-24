/**
 * Compare helper for NAS / storage detailed profiles.
 *
 * The generic Sanity compare (./sanity.js) canonicalises smart-home
 * labels; NAS products need their own recorded-spec rows (drive
 * bays, supported drive types, RAID, network speed, capacity…) with
 * safe deterministic leaders. This helper keeps the same result
 * shape as compareSanityProfiles — { comparable, reason, typeSlug,
 * rows, groups, keyDifferences, priceIndicators, summary, pick,
 * pickReasons, scores } — so the compare UI can render either.
 *
 * Honesty rules are unchanged:
 * - Same product type only. A NAS device is never compared with a
 *   hard drive, and a NAS hard drive is never compared with an
 *   internal HDD — they measure different things.
 * - A missing specification is null ("Not specified") and counts
 *   for nobody; a leader is named only when every product records
 *   the value and the direction is safe (more bays/capacity/speed,
 *   lower recorded noise, longer warranty/endurance).
 * - Price comes only from the authorised relative `price_position`
 *   band via priceIndicatorFor. Exact price fields on a profile are
 *   ignored and never copied into the result, and price never
 *   decides Our pick.
 * - Our pick is deterministic: recorded verdict stance first, then
 *   sole-leader recorded specs, then evidence completeness, then
 *   title. It is always named for a comparable set, with reasons.
 */
import {
  NAS_STORAGE_PRODUCT_TYPES,
  extractNasSpecs,
  nasNumericSpec,
  nasProductTypeSlug,
} from "../compatibility/nas-storage.js";
import { priceIndicatorFor } from "./pricing.js";

export { NAS_STORAGE_PRODUCT_TYPES };

const STANCE_SCORE = {
  recommended: 4,
  "recommended-with-conditions": 3,
  neutral: 2,
  "insufficient-evidence": 1,
  "not-recommended": 0,
  disputed: 0,
};
const STANCE_LABELS = {
  recommended: "Recommended",
  "recommended-with-conditions": "Recommended with conditions",
  neutral: "Neutral",
  "insufficient-evidence": "Insufficient evidence",
  "not-recommended": "Not recommended",
  disputed: "Disputed",
};

/**
 * Canonical NAS compare rows. `leader` is the safe direction, if
 * any; rows without one are shown without a winner. `format`
 * renders the recorded value with its unit.
 */
const NAS_FEATURES = [
  { key: "drive_bays", label: "Drive bays", group: "Storage", priority: 1, leader: "higher", format: (v) => `${v}` },
  { key: "supported_drive_types", label: "Supported drive types", group: "Storage", priority: 1 },
  { key: "drive_interface", label: "Drive interface", group: "Storage", priority: 1 },
  { key: "form_factor", label: "Form factor", group: "Storage", priority: 2 },
  { key: "capacity_tb", label: "Capacity", group: "Storage", priority: 1, leader: "higher", format: (v) => `${v} TB` },
  { key: "max_raw_capacity_tb", label: "Maximum raw capacity", group: "Storage", priority: 1, leader: "higher", format: (v) => `${v} TB` },
  { key: "supported_raid", label: "Supported RAID", group: "Storage", priority: 2 },
  { key: "filesystem", label: "Filesystem", group: "Storage", priority: 3 },
  { key: "max_network_speed_gbps", label: "Maximum network speed", group: "Connectivity", priority: 1, leader: "higher", format: (v) => `${v} GbE` },
  { key: "network_ports", label: "Network ports", group: "Connectivity", priority: 2 },
  { key: "usb_ports", label: "USB / host ports", group: "Connectivity", priority: 3 },
  { key: "host_connection", label: "Host connection", group: "Connectivity", priority: 1 },
  { key: "port_type", label: "Port type", group: "Connectivity", priority: 1 },
  { key: "pcie_slots", label: "PCIe slots", group: "Expansion & performance", priority: 2, leader: "higher", format: (v) => `${v}` },
  { key: "cpu_model", label: "Processor", group: "Expansion & performance", priority: 3 },
  { key: "max_memory_gb", label: "Maximum memory", group: "Expansion & performance", priority: 2, leader: "higher", format: (v) => `${v} GB` },
  { key: "memory_gb", label: "Memory", group: "Expansion & performance", priority: 3, leader: "higher", format: (v) => `${v} GB` },
  { key: "read_speed_mbps", label: "Sequential read speed", group: "Expansion & performance", priority: 2, leader: "higher", format: (v) => `${v} MB/s` },
  { key: "write_speed_mbps", label: "Sequential write speed", group: "Expansion & performance", priority: 2, leader: "higher", format: (v) => `${v} MB/s` },
  { key: "endurance_tbw", label: "Endurance", group: "Expansion & performance", priority: 2, leader: "higher", format: (v) => `${v} TBW` },
  { key: "recording_technology", label: "Recording technology", group: "Expansion & performance", priority: 2 },
  { key: "noise_level_db", label: "Noise level", group: "Ownership", priority: 3, leader: "lower", format: (v) => `${v} dB` },
  { key: "warranty_years", label: "Warranty", group: "Ownership", priority: 3, leader: "higher", format: (v) => `${v} years` },
  { key: "power_consumption_w", label: "Power consumption", group: "Ownership", priority: 4, leader: "lower", format: (v) => `${v} W` },
];

const FEATURE_BY_KEY = new Map(NAS_FEATURES.map((feature) => [feature.key, feature]));
const GROUP_ORDER = ["Price", "Storage", "Connectivity", "Expansion & performance", "Recorded specifications", "Ownership", "Our judgement"];

function cleanValue(value) {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) {
    const parts = value.map(cleanValue).filter(Boolean);
    return parts.length ? [...new Set(parts)].join("; ") : null;
  }
  const text = String(value).replace(/\s+/g, " ").trim();
  if (!text || /^(not specified|unknown|n\/a|none recorded)$/i.test(text)) return null;
  return text;
}

function profileTitle(profile) {
  return profile.title ?? profile.name ?? profile.product?.name ?? "Unknown product";
}

function profileSlug(profile) {
  return profile.slug ?? profile.product?.slug ?? profileTitle(profile);
}

/**
 * Profile copy safe to return: exact-price fields are removed so a
 * backend price can never ride along in pick/scores. The relative
 * price_position band is kept.
 * @param {object} profile Product profile.
 * @returns {object} Sanitised shallow copy.
 */
function publicProfile(profile) {
  const copy = { ...profile };
  for (const key of Object.keys(copy)) {
    if (/^(price|amount|cost|rrp|msrp|currency)$/i.test(key)) delete copy[key];
  }
  return copy;
}

/**
 * Relative price indicator from price_position only. Exact price
 * fields (price, amount, …) are deliberately never read.
 * @param {object} profile Product profile.
 * @returns {object} priceIndicatorFor result.
 */
export function nasPriceIndicator(profile = {}) {
  const pricePosition = profile.price_position ?? profile.pricePosition ??
    profile.product?.price_position ?? profile.catalogue?.price_position ?? null;
  return priceIndicatorFor({ pricePosition });
}

/**
 * One profile's canonical compare values: known NAS spec keys first
 * (with units), then any other recorded specification label so
 * genuinely recorded features still compare when both profiles use
 * the same wording. Missing values stay absent (null in rows).
 * @param {object} profile Product profile.
 * @returns {Map<string, {key: string, label: string, group: string, priority: number, leader: string|null, value: string, numeric: number|null}>}
 *   Canonical values by key.
 */
export function extractNasCompareFeatures(profile = {}) {
  const specs = extractNasSpecs(profile);
  const features = new Map();
  const set = (key, label, group, priority, leader, value, numeric = null) => {
    const cleaned = cleanValue(value);
    if (!cleaned || features.has(key)) return;
    features.set(key, { key, label, group, priority, leader, value: cleaned, numeric });
  };

  for (const definition of NAS_FEATURES) {
    const spec = specs.get(definition.key);
    if (!spec) continue;
    const numeric = definition.leader ? nasNumericSpec(specs, [definition.key]) : null;
    const display = spec.display ?? (numeric !== null && definition.format
      ? definition.format(numeric)
      : spec.value);
    set(definition.key, definition.label, definition.group, definition.priority,
      definition.leader ?? null, display, numeric);
  }
  // Other recorded specifications, under their own label.
  for (const spec of specs.values()) {
    if (FEATURE_BY_KEY.has(spec.key)) continue;
    // Never surface exact-price-like recorded fields.
    if (/^(price|amount|cost|rrp|msrp)/.test(spec.key)) continue;
    const label = spec.label && spec.label !== spec.key
      ? spec.label
      : spec.key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
    set(`spec:${spec.key}`, label, "Recorded specifications", 5, null,
      spec.display ?? spec.value);
  }
  // Our judgement rows, when recorded.
  const stance = profile.verdict?.stance;
  set("verdict", "Our verdict", "Our judgement", 1, null,
    profile.verdict?.headline
      ? `${profile.verdict.headline}${stance ? ` (${STANCE_LABELS[stance] ?? stance})` : ""}`
      : STANCE_LABELS[stance] ?? stance);
  set("recommendation", "Our recommendation", "Our judgement", 2, null,
    profile.verdict?.recommendation ?? profile.verdict?.summary);
  set("best-for", "Best for", "Our judgement", 3, null, profile.verdict?.bestFor);
  set("not-for", "Not for", "Our judgement", 3, null, profile.verdict?.notFor);
  return features;
}

function rowLeader(row, profiles, extracted) {
  if (!row.leaderKind || row.values.some((value) => !value)) {
    return { leaderSlugs: [], leaderReason: null };
  }
  const scored = profiles.map((profile, i) => ({
    slug: profileSlug(profile),
    score: extracted[i].get(row.key)?.numeric ?? null,
  }));
  if (scored.some((entry) => entry.score === null)) {
    return { leaderSlugs: [], leaderReason: null };
  }
  const best = row.leaderKind === "lower"
    ? Math.min(...scored.map((entry) => entry.score))
    : Math.max(...scored.map((entry) => entry.score));
  if (scored.every((entry) => entry.score === best)) {
    return { leaderSlugs: [], leaderReason: null };
  }
  return {
    leaderSlugs: scored.filter((entry) => entry.score === best).map((entry) => entry.slug),
    leaderReason: row.leaderKind === "lower"
      ? `Lower recorded ${row.label.toLowerCase()}`
      : `Higher recorded ${row.label.toLowerCase()}`,
  };
}

/**
 * Compare NAS/storage profiles of one exact product type.
 * @param {object[]} profiles Product profiles (Sanity, catalogue or seed-shaped).
 * @returns {object} Comparison result in the compareSanityProfiles shape.
 */
export function compareNasStorageProfiles(profiles = []) {
  const types = [...new Set(profiles.map((profile) => nasProductTypeSlug(profile)))];
  const declaredTypes = [...new Set(profiles.map((profile) =>
    profile.productTypeSlug ?? profile.product_type_slug ?? profile.product?.product_type_slug ?? null))];
  if (profiles.length < 2 || types.length !== 1 || declaredTypes.length !== 1 ||
      !NAS_STORAGE_PRODUCT_TYPES.includes(declaredTypes[0])) {
    return {
      comparable: false,
      reason: profiles.length < 2
        ? "A comparison needs at least two products of the same type."
        : "We only compare NAS/storage products of the same type — a NAS device is never compared with a drive, and a NAS hard drive is never compared with an internal HDD. Pick products from one type.",
      rows: [], groups: [], keyDifferences: [], priceIndicators: [],
      summary: null, pick: null, pickReasons: [], scores: [],
    };
  }

  const extracted = profiles.map((profile) => extractNasCompareFeatures(profile));
  const priceIndicators = profiles.map((profile) => nasPriceIndicator(profile));

  const keys = [];
  const seen = new Set();
  const addKey = (key) => { if (!seen.has(key)) { seen.add(key); keys.push(key); } };
  for (const definition of NAS_FEATURES) {
    if (extracted.some((features) => features.has(definition.key))) addKey(definition.key);
  }
  for (const features of extracted) for (const key of features.keys()) addKey(key);

  const rows = keys.map((key) => {
    const definition = FEATURE_BY_KEY.get(key);
    const sample = extracted.find((features) => features.has(key))?.get(key);
    const values = extracted.map((features) => features.get(key)?.value ?? null);
    const presentCount = values.filter(Boolean).length;
    const distinct = new Set(values.filter(Boolean).map((value) => value.toLowerCase()));
    const row = {
      key,
      label: definition?.label ?? sample?.label ?? key,
      group: definition?.group ?? sample?.group ?? "Recorded specifications",
      priority: definition?.priority ?? sample?.priority ?? 5,
      leaderKind: definition?.leader ?? sample?.leader ?? null,
      values,
      presentCount,
      status: presentCount < profiles.length ? "partial" : distinct.size > 1 ? "different" : "same",
    };
    return { ...row, ...rowLeader(row, profiles, extracted) };
  }).filter((row) => row.presentCount > 0);

  const priceRow = {
    key: "price-indicator",
    label: "Price indicator",
    group: "Price",
    priority: 0,
    leaderKind: null,
    values: priceIndicators.map((indicator) => indicator.label),
    presentCount: priceIndicators.filter((indicator) => indicator.hasIndicator).length,
    status: priceIndicators.some((indicator) => !indicator.hasIndicator)
      ? "partial"
      : new Set(priceIndicators.map((indicator) => indicator.label)).size > 1 ? "different" : "same",
    leaderSlugs: profiles
      .filter((_, i) => priceIndicators[i].leader)
      .map((profile) => profileSlug(profile)),
    leaderReason: priceIndicators.some((indicator) => indicator.leader)
      ? "Lower relative price indicator"
      : null,
  };
  const allRows = [priceRow, ...rows];

  const byPriority = (a, b) => a.priority - b.priority || a.label.localeCompare(b.label);
  const byDifference = (a, b) =>
    (a.priority + (a.status === "partial" ? 2 : 0)) -
      (b.priority + (b.status === "partial" ? 2 : 0)) ||
    (a.status === "partial" ? 1 : 0) - (b.status === "partial" ? 1 : 0) ||
    a.label.localeCompare(b.label);
  const keyDifferences = allRows
    .filter((row) => row.status !== "same" && row.group !== "Our judgement" &&
      !(row.key === "price-indicator" && row.presentCount === 0))
    .sort(byDifference)
    .slice(0, 8);
  const groups = GROUP_ORDER
    .map((group) => ({
      group,
      rows: allRows.filter((row) => row.group === group).sort(byPriority),
    }))
    .filter((entry) => entry.rows.length > 0);

  const unspecifiedBySlug = profiles.map((profile, i) => ({
    slug: profileSlug(profile),
    title: profileTitle(profile),
    labels: allRows
      .filter((row) => !row.values[i] || row.values[i] === "Not specified")
      .map((row) => row.label),
  }));
  const summary = {
    availableFeatures: allRows.length,
    fullySpecified: allRows.filter((row) => row.presentCount === profiles.length).length,
    partiallySpecified: allRows.filter((row) => row.presentCount < profiles.length).length,
    unspecifiedCells: allRows.reduce(
      (total, row) => total + (profiles.length - row.presentCount), 0),
    differences: allRows.filter((row) => row.status === "different").length,
    priceIndicatorsRecorded: priceRow.presentCount,
    unspecifiedBySlug,
  };

  const leadCounts = new Map(profiles.map((profile) => [profileSlug(profile), 0]));
  for (const row of rows) {
    if (row.leaderSlugs.length === 1) {
      leadCounts.set(row.leaderSlugs[0], leadCounts.get(row.leaderSlugs[0]) + 1);
    }
  }
  const scored = profiles.map((profile, i) => {
    const stance = STANCE_SCORE[profile.verdict?.stance] ?? 2;
    const completeness = rows.filter((row) => row.values[i]).length;
    const leads = leadCounts.get(profileSlug(profile)) ?? 0;
    return {
      profile: publicProfile(profile),
      stance,
      leads,
      completeness,
      breadth: 0,
      score: stance * 1000 + leads * 25 + completeness,
    };
  }).sort((a, b) =>
    b.score - a.score || profileTitle(a.profile).localeCompare(profileTitle(b.profile)));
  const pick = scored[0].profile;
  const pickIndex = profiles.findIndex(
    (profile) => profileSlug(profile) === profileSlug(pick));
  const pickReasons = [];
  const pickStance = STANCE_LABELS[pick.verdict?.stance];
  if (pickStance) pickReasons.push(`our verdict stance is “${pickStance}”`);
  const pickLeads = rows.filter((row) =>
    row.leaderSlugs.length === 1 && row.leaderSlugs[0] === profileSlug(pick));
  if (pickLeads.length) {
    pickReasons.push(
      `it leads on recorded ${pickLeads.slice(0, 3).map((row) => row.label.toLowerCase()).join(", ")}`);
  }
  if (scored[0].completeness >= Math.max(...scored.map((entry) => entry.completeness))) {
    pickReasons.push(
      `its recorded evidence is the most complete here (${scored[0].completeness} of ${rows.length} features specified)`);
  }
  if (priceIndicators[pickIndex]?.hasIndicator) {
    pickReasons.push(
      `its price indicator is “${priceIndicators[pickIndex].label}” (shown for context; price does not decide the pick)`);
  }
  if (!pickReasons.length) {
    pickReasons.push("the recorded evidence is closest, and it edges the deterministic completeness check");
  }

  return {
    comparable: true,
    reason: null,
    typeSlug: types[0],
    rows: allRows,
    groups,
    keyDifferences,
    priceIndicators,
    summary,
    pick,
    pickReasons,
    scores: scored,
  };
}
