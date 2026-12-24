import {
  ecosystemsFromText,
  explicitProfileText,
  normalizeEcosystem,
  normalizeProtocol,
  protocolsFromProfile,
} from "../compatibility/smart-home.js";
import { priceIndicatorFor } from "./pricing.js";

/**
 * Compare for Sanity detailed profiles (all 1,534), optionally
 * enriched with the matching Supabase catalogue row's structured
 * specifications and relative price indicator.
 *
 * Why this is not an exact-label table: published profiles carry
 * 1,500+ free-text specification labels ("Battery", "Lock battery",
 * "Wireless", "Connectivity", "Weather resistance", "IP rating"…).
 * Matching labels character-for-character manufactures "Not
 * specified" cells for facts both profiles actually record. This
 * module therefore canonicalises labels through an alias map,
 * merges structured fields first, then explicit specification /
 * setup / compatibility text, and only then leaves a value missing.
 *
 * Honesty rules are unchanged: same type only, genuinely missing =
 * "Not specified" and counts for nobody, no invented specs, prices,
 * ratings or testing. A "leader" is named only where the recorded
 * values have a safe deterministic direction (broader recorded
 * support, more lumens, longer stated battery life, higher IP
 * rating…). Our pick is deterministic: verdict stance first, then
 * recorded feature leads, support breadth and evidence completeness.
 * Price is shown as a relative indicator and never decides the pick.
 */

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
const ECOSYSTEM_LABELS = {
  alexa: "Alexa",
  "apple-home": "Apple Home",
  "google-home": "Google Home",
  smartthings: "SmartThings",
  "home-assistant": "Home Assistant",
  matter: "Matter",
};

export const COMPARE_GROUPS = [
  "Price",
  "Connectivity & compatibility",
  "Features & performance",
  "Power & battery",
  "Fit, dimensions & environment",
  "Setup & ownership",
  "Identity & availability",
  "Our judgement",
];

/**
 * Canonical feature definitions. `aliases` are normalised labels
 * (see normalizeLabel). Priority drives key-difference ordering:
 * lower is more decision-relevant. `leader` names the safe numeric
 * direction, if any.
 */
const FEATURES = [
  // Connectivity & compatibility
  { key: "protocols", label: "Protocols", group: "Connectivity & compatibility", priority: 1, leader: "count", aliases: ["protocol", "protocols", "wireless protocol", "wireless protocols", "connectivity", "wireless", "radio", "network", "wireless connection", "connection", "wireless connectivity", "communication", "communications"] },
  { key: "ecosystems", label: "Ecosystems", group: "Connectivity & compatibility", priority: 1, leader: "count", aliases: ["ecosystem", "ecosystems", "ecosystem compatibility", "third party compatibility", "compatibility", "platforms", "smart home platforms", "voice assistants", "works with"] },
  { key: "hub-requirement", label: "Hub requirement", group: "Connectivity & compatibility", priority: 2, aliases: ["hub", "hub required", "hub requirement", "bridge", "bridge required", "controller", "gateway"] },
  { key: "app-control", label: "App & control", group: "Connectivity & compatibility", priority: 4, aliases: ["app", "control", "controls", "app control", "control methods", "remote control"] },
  { key: "compatibility-notes", label: "Compatibility notes", group: "Connectivity & compatibility", priority: 5, aliases: [] },
  // Features & performance
  { key: "unlock-methods", label: "Unlock / access methods", group: "Features & performance", priority: 1, aliases: ["unlock methods", "unlock method", "access", "access methods", "entry methods", "authentication"] },
  { key: "resolution", label: "Resolution", group: "Features & performance", priority: 1, leader: "resolution", aliases: ["resolution", "video resolution", "camera resolution", "image resolution"] },
  { key: "brightness", label: "Brightness", group: "Features & performance", priority: 1, leader: "lumens", aliases: ["brightness", "luminous flux", "light output", "output lumens"] },
  { key: "fitting", label: "Fitting", group: "Features & performance", priority: 1, aliases: ["fitting", "base", "bulb base", "socket", "lamp base"] },
  { key: "door-fit", label: "Door fit", group: "Features & performance", priority: 1, aliases: ["door fit", "door requirements", "door requirement", "door type", "lock type", "cylinder", "backset"] },
  { key: "heating", label: "Heating system", group: "Features & performance", priority: 1, aliases: ["heating system", "heating", "boiler", "hvac", "system type"] },
  { key: "detection", label: "Detection", group: "Features & performance", priority: 2, aliases: ["detection", "sensor", "sensors", "detection type", "sensing", "measures", "measurement", "measurements"] },
  { key: "detection-range", label: "Detection range", group: "Features & performance", priority: 3, leader: "metres", aliases: ["detection range", "range", "coverage", "sensing range", "motion range"] },
  { key: "field-of-view", label: "Field of view", group: "Features & performance", priority: 2, leader: "degrees", aliases: ["field of view", "fov", "viewing angle", "lens angle"] },
  { key: "night-vision", label: "Night vision", group: "Features & performance", priority: 3, aliases: ["night vision", "low light", "infrared", "ir"] },
  { key: "storage", label: "Storage", group: "Features & performance", priority: 2, leader: "storage", aliases: ["storage", "local storage", "recording storage", "memory", "microsd", "sd card"] },
  { key: "colour-temperature", label: "Colour temperature", group: "Features & performance", priority: 2, leader: "kelvin-range", aliases: ["colour temperature", "color temperature", "white temperature", "cct"] },
  { key: "colour", label: "Colour", group: "Features & performance", priority: 3, aliases: ["colour", "color", "colours", "colors", "colour options", "finish"] },
  { key: "colour-rendering", label: "Colour rendering", group: "Features & performance", priority: 3, leader: "cri", aliases: ["colour rendering", "color rendering", "cri", "colour rendering index"] },
  { key: "dimming", label: "Dimming", group: "Features & performance", priority: 3, aliases: ["dimming", "dimmable", "dimmer"] },
  { key: "audio", label: "Audio", group: "Features & performance", priority: 4, aliases: ["audio", "speaker", "microphone", "two way audio", "siren"] },
  { key: "alerts", label: "Alerts", group: "Features & performance", priority: 4, aliases: ["alerts", "alert", "notifications", "alarm"] },
  { key: "display", label: "Display", group: "Features & performance", priority: 3, aliases: ["display", "screen"] },
  { key: "buttons-channels", label: "Buttons / channels", group: "Features & performance", priority: 3, leader: "count-number", aliases: ["buttons", "channels", "gangs", "button count", "channel count", "outlets", "sockets", "zones"] },
  { key: "supported-devices", label: "Supported devices", group: "Features & performance", priority: 2, leader: "count-number", aliases: ["supported devices", "device capacity", "capacity", "child devices", "max devices"] },
  { key: "functions", label: "Functions", group: "Features & performance", priority: 4, aliases: ["function", "functions", "modes", "mode", "features", "use", "role", "type", "configuration", "versions", "version"] },
  { key: "camera", label: "Camera", group: "Features & performance", priority: 3, aliases: ["camera", "image sensor", "sensor size", "lens", "zoom", "pan and tilt", "pan tilt", "video"] },
  { key: "beam-angle", label: "Beam angle", group: "Features & performance", priority: 4, leader: "degrees", aliases: ["beam angle"] },
  { key: "certification", label: "Certification", group: "Features & performance", priority: 5, aliases: ["certification", "certifications", "standards", "standard"] },
  // Power & battery
  { key: "power", label: "Power", group: "Power & battery", priority: 2, aliases: ["power", "power input", "power supply", "supply", "input", "electrical rating", "rated parameters", "rating electrical", "voltage", "power source", "keypad power", "lock power"] },
  { key: "battery", label: "Battery", group: "Power & battery", priority: 2, aliases: ["battery", "lock battery", "batteries", "battery type", "battery backup", "backup battery"] },
  { key: "battery-life", label: "Battery life", group: "Power & battery", priority: 2, leader: "duration", aliases: ["battery life", "battery duration", "runtime"] },
  { key: "maximum-load", label: "Maximum load", group: "Power & battery", priority: 2, leader: "load", aliases: ["maximum load", "max load", "load rating", "load", "rated load", "current rating"] },
  { key: "minimum-load", label: "Minimum load", group: "Power & battery", priority: 4, aliases: ["minimum load", "min load"] },
  { key: "wiring", label: "Wiring", group: "Power & battery", priority: 1, aliases: ["wiring", "neutral wire", "neutral", "wire requirements"] },
  { key: "output", label: "Output", group: "Power & battery", priority: 4, aliases: ["output", "power output", "charging output"] },
  // Fit, dimensions & environment
  { key: "dimensions", label: "Dimensions", group: "Fit, dimensions & environment", priority: 4, aliases: ["dimensions", "dimension", "size", "product dimensions"] },
  { key: "weight", label: "Weight", group: "Fit, dimensions & environment", priority: 5, aliases: ["weight", "product weight"] },
  { key: "weather-rating", label: "Weather / protection rating", group: "Fit, dimensions & environment", priority: 2, leader: "ip", aliases: ["weather rating", "weather resistance", "weather resistant", "protection rating", "ip rating", "ingress protection", "keypad rating", "water resistance", "outdoor rating"] },
  { key: "operating-temperature", label: "Operating temperature", group: "Fit, dimensions & environment", priority: 4, aliases: ["operating temperature", "temperature range", "working temperature"] },
  { key: "operating-humidity", label: "Operating humidity", group: "Fit, dimensions & environment", priority: 5, aliases: ["operating humidity", "humidity", "humidity range"] },
  { key: "mounting", label: "Mounting / placement", group: "Fit, dimensions & environment", priority: 3, aliases: ["mounting", "installation", "placement", "location", "mount", "frame", "form factor"] },
  { key: "length", label: "Length", group: "Fit, dimensions & environment", priority: 4, leader: "metres", aliases: ["length", "cable length", "strip length"] },
  // Setup & ownership
  { key: "setup", label: "Setup requirements", group: "Setup & ownership", priority: 3, aliases: ["setup", "setup requirements", "requirements", "in the box", "included"] },
  { key: "subscription", label: "Subscription", group: "Setup & ownership", priority: 3, aliases: ["subscription", "plan", "cloud plan", "monitoring plan"] },
  { key: "warranty", label: "Warranty & support", group: "Setup & ownership", priority: 4, leader: "years", aliases: ["warranty", "support", "warranty term"] },
  // Identity & availability
  { key: "brand", label: "Brand", group: "Identity & availability", priority: 6, aliases: ["brand", "manufacturer"] },
  { key: "model", label: "Model", group: "Identity & availability", priority: 6, aliases: ["model", "model number", "sku", "model sku", "models", "mpn", "manufacturer part number"] },
  { key: "countries", label: "Countries available", group: "Identity & availability", priority: 4, leader: "count", aliases: ["countries available", "availability", "countries", "regions", "regional variants", "variants"] },
  { key: "release-year", label: "Release year", group: "Identity & availability", priority: 6, aliases: ["release year", "released", "launch year"] },
  // Our judgement
  { key: "verdict", label: "Our verdict", group: "Our judgement", priority: 1, aliases: [] },
  { key: "recommendation", label: "Our recommendation", group: "Our judgement", priority: 2, aliases: [] },
  { key: "best-for", label: "Best for", group: "Our judgement", priority: 3, aliases: [] },
  { key: "not-for", label: "Not for", group: "Our judgement", priority: 3, aliases: [] },
  { key: "strengths", label: "Strengths", group: "Our judgement", priority: 3, aliases: [] },
  { key: "considerations", label: "Considerations", group: "Our judgement", priority: 3, aliases: [] },
];

const FEATURE_BY_KEY = new Map(FEATURES.map((f) => [f.key, f]));
const ALIAS_TO_KEY = new Map();
for (const feature of FEATURES) {
  ALIAS_TO_KEY.set(normalizeLabel(feature.label), feature.key);
  for (const alias of feature.aliases) ALIAS_TO_KEY.set(normalizeLabel(alias), feature.key);
}

/**
 * Normalise a free-text specification label for alias matching.
 * @param {string} label
 * @returns {string}
 */
export function normalizeLabel(label) {
  return String(label ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Canonical feature key for a specification label. Unknown labels
 * keep their own normalised key so genuinely distinct recorded
 * features still compare when both profiles use the same wording.
 * @param {string} label
 * @returns {string}
 */
export function canonicalFeatureKey(label) {
  const normalized = normalizeLabel(label);
  if (!normalized) return "";
  if (ALIAS_TO_KEY.has(normalized)) return ALIAS_TO_KEY.get(normalized);
  // Singular/plural and trailing-word variants of known aliases.
  const singular = normalized.replace(/ies$/, "y").replace(/s$/, "");
  if (ALIAS_TO_KEY.has(singular)) return ALIAS_TO_KEY.get(singular);
  for (const [alias, key] of ALIAS_TO_KEY) {
    if (alias.length >= 5 && (normalized.startsWith(`${alias} `) || normalized.endsWith(` ${alias}`))) {
      return key;
    }
  }
  return `spec:${normalized.replace(/ /g, "-")}`;
}

/**
 * Clean one recorded value; missing markers become null.
 * @param value
 */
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

/**
 * Merge two recorded values without duplicating contained text.
 * @param existing
 * @param incoming
 */
function mergeValues(existing, incoming) {
  const a = cleanValue(existing);
  const b = cleanValue(incoming);
  if (!a) return b;
  if (!b) return a;
  const na = normalizeLabel(a);
  const nb = normalizeLabel(b);
  if (na === nb || na.includes(nb)) return a;
  if (nb.includes(na)) return b;
  return `${a}; ${b}`;
}

/**
 * Title-case the first letter of a label.
 * @param label
 */
function titleCaseLabel(label) {
  const text = String(label ?? "").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/**
 * Brand display name from catalogue or profile slug.
 * @param profile
 * @param catalogue
 */
function brandLabel(profile, catalogue) {
  const name = catalogue?.brands?.name;
  if (name) return name;
  const slug = profile.brandSlug ?? catalogue?.brands?.slug;
  if (!slug) return null;
  const acronyms = { adt: "ADT", aqara: "Aqara", ikea: "IKEA", tp: "TP", lg: "LG" };
  return slug.split("-").map((part) => acronyms[part] ?? titleCaseLabel(part)).join(" ");
}

/**
 * Normalised recorded protocols from structured and explicit text.
 * @param profile
 * @param catalogueSpecs
 */
function protocolValues(profile, catalogueSpecs) {
  const found = new Set(protocolsFromProfile(profile));
  for (const spec of catalogueSpecs) {
    if (canonicalFeatureKey(spec.label) === "protocols") {
      for (const part of String(spec.value ?? "").split(/[,;/]/)) {
        const protocol = normalizeProtocol(part);
        if (protocol) found.add(protocol);
      }
    }
  }
  const order = ["Matter", "Thread", "Zigbee", "Z-Wave", "Wi-Fi", "Ethernet", "Bluetooth", "NFC", "KNX", "AbodeRF", "LoRaWAN", "DECT ULE", "433 MHz RF", "868 MHz RF", "Cellular", "Infrared"];
  return [...found].sort((a, b) => {
    const ia = order.indexOf(a); const ib = order.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });
}

/**
 * Normalised recorded ecosystems from structured and explicit text.
 * @param profile
 * @param catalogueSpecs
 */
function ecosystemValues(profile, catalogueSpecs) {
  const found = new Set(
    (profile.ecosystems ?? []).map(normalizeEcosystem).filter(Boolean),
  );
  for (const key of ecosystemsFromText(explicitProfileText(profile))) found.add(key);
  for (const spec of catalogueSpecs) {
    if (canonicalFeatureKey(spec.label) === "ecosystems") {
      for (const part of String(spec.value ?? "").split(/[,;/]/)) {
        const eco = normalizeEcosystem(part.trim());
        if (eco) found.add(eco);
      }
    }
  }
  // Matter/Thread/Zigbee etc. recorded in the ecosystems field are
  // protocols, not ecosystems; protocolsFromProfile already has them.
  return [...found].map((key) => ECOSYSTEM_LABELS[key] ?? titleCaseLabel(key)).sort();
}

/**
 * Explicit hub/controller requirement from setup/compatibility text.
 * @param profile
 */
function hubRequirement(profile) {
  const text = explicitProfileText(profile);
  const brand = String(profile.brandSlug ?? "").replace(/-/g, " ");
  if (/\bno (?:\w+ )?hub required\b|\bwithout (?:a |an )?(?:\w+ )?hub\b|\bno proprietary hub\b/.test(text)) {
    return "No brand hub required (see compatibility notes for controller needs)";
  }
  const brandHub = new RegExp(`\\b(?:compatible ${brand}|${brand} hub|${brand} bridge)\\b[^.\\n]{0,60}\\b(?:required|needed|must)\\b|\\b(?:requires?|needs?)\\b[^.\\n]{0,50}\\b(?:compatible ${brand}|${brand} hub|${brand} bridge)\\b`);
  if (brand && brandHub.test(text)) return `Compatible ${titleCaseLabel(brand)} hub required for full features`;
  if (/\b(?:hub|bridge|gateway)\b[^.\n]{0,40}\b(?:required|needed)\b|\b(?:requires?|needs?)\b[^.\n]{0,40}\b(?:hub|bridge|gateway)\b/.test(text)) {
    return "Hub required (see setup requirements)";
  }
  if (/\bmatter controller\b|\bthread border router\b/.test(text)) {
    return "Matter controller / Thread border router needed for Matter ecosystems";
  }
  return null;
}

/**
 * Explicit subscription evidence from setup/compatibility text.
 * @param profile
 */
function subscriptionValue(profile) {
  const text = explicitProfileText(profile);
  if (/\bno subscription (?:required|needed)\b|\bwithout (?:a )?subscription\b/.test(text)) return "No subscription required";
  if (/\bsubscription (?:required|needed|plan)\b|\bcloud plan\b|\bmonitoring plan\b|\bpaid plan\b/.test(text)) {
    return "Subscription / paid plan applies to some features (see notes)";
  }
  return null;
}

/**
 * Explicit power-source evidence when no power spec is recorded.
 * @param profile
 */
function powerFallback(profile) {
  const text = explicitProfileText(profile);
  const parts = [];
  if (/\bbattery(?: powered| operated)?\b|\bcr\d{3,4}[a-z]?\b|\baa batteries\b|\baaa batteries\b/.test(text)) parts.push("Battery");
  if (/\bmains\b|\bhardwired\b|\bwired power\b|\bconstant power\b/.test(text)) parts.push("Mains / wired");
  if (/\bpoe\b|power over ethernet/.test(text)) parts.push("PoE");
  if (/\bsolar\b/.test(text)) parts.push("Solar");
  if (/\busb-?c\b/.test(text)) parts.push("USB-C");
  return parts.length ? [...new Set(parts)].join(", ") : null;
}

/**
 * Extract one profile's canonical feature values.
 * @param {object} profile Sanity productProfile.
 * @param {object} [enrichment] Matching catalogue data, if any.
 * @param {object|null} [enrichment.catalogue] Supabase product row.
 * @param {Array<{label: string, value: string|null}>} [enrichment.catalogueSpecs]
 * @returns {Map<string, {label: string, group: string, priority: number, leader: string|null, value: string|null}>}
 */
export function extractCompareFeatures(profile, enrichment = {}) {
  const catalogue = enrichment.catalogue ?? null;
  const catalogueSpecs = enrichment.catalogueSpecs ?? [];
  const features = new Map();
  const set = (key, value, fallbackLabel = null) => {
    const cleaned = cleanValue(value);
    if (!cleaned) return;
    const definition = FEATURE_BY_KEY.get(key);
    const existing = features.get(key);
    features.set(key, {
      key,
      label: definition?.label ?? fallbackLabel ?? titleCaseLabel(key.replace(/^spec:/, "").replace(/-/g, " ")),
      group: definition?.group ?? "Features & performance",
      priority: definition?.priority ?? 5,
      leader: definition?.leader ?? null,
      value: existing ? mergeValues(existing.value, cleaned) : cleaned,
    });
  };

  // 1. Structured catalogue specifications (verified rows first).
  for (const spec of catalogueSpecs) {
    const key = canonicalFeatureKey(spec.label);
    if (key && key !== "protocols" && key !== "ecosystems") set(key, spec.value, spec.label);
  }
  // 2. Sanity specification rows, canonicalised by alias.
  for (const spec of profile.specifications ?? []) {
    const key = canonicalFeatureKey(spec.label);
    if (!key) continue;
    // A "Rating" row is only a weather rating when the value is an
    // IP code; otherwise keep it as its own recorded feature.
    if (normalizeLabel(spec.label) === "rating" && !/\bip[x0-9]/i.test(String(spec.value ?? ""))) {
      set("spec:rating", spec.value, spec.label);
    } else if (key !== "protocols" && key !== "ecosystems") {
      set(key, spec.value, spec.label);
    }
  }
  // 3. Structured profile fields.
  const protocols = protocolValues(profile, catalogueSpecs);
  if (protocols.length) set("protocols", protocols.join(", "));
  const ecosystems = ecosystemValues(profile, catalogueSpecs);
  if (ecosystems.length) set("ecosystems", ecosystems.join(", "));
  set("brand", brandLabel(profile, catalogue));
  set("model", profile.modelNumber ?? catalogue?.model);
  set("countries", (profile.countriesAvailable ?? []).join(", "));
  set("release-year", profile.releaseYear);
  set("setup", profile.setupRequirements);
  set("compatibility-notes", profile.compatibilityNotes);
  set("verdict", profile.verdict?.headline
    ? `${profile.verdict.headline}${profile.verdict.stance ? ` (${STANCE_LABELS[profile.verdict.stance] ?? profile.verdict.stance})` : ""}`
    : STANCE_LABELS[profile.verdict?.stance] ?? profile.verdict?.stance);
  set("recommendation", profile.verdict?.recommendation ?? profile.verdict?.summary);
  set("best-for", profile.verdict?.bestFor);
  set("not-for", profile.verdict?.notFor);
  set("strengths", profile.strengths);
  set("considerations", profile.considerations);
  const warranty = profile.supportAndWarranty;
  if (warranty?.warrantySummary || warranty?.warrantyYears || warranty?.supportSummary) {
    set("warranty", [
      warranty.warrantyYears ? `${warranty.warrantyYears} year warranty` : null,
      warranty.warrantySummary,
      warranty.supportSummary,
    ].filter(Boolean).join("; "));
  }
  // 4. Explicit-text fallbacks, only where no structured value exists.
  if (!features.has("hub-requirement")) set("hub-requirement", hubRequirement(profile));
  if (!features.has("subscription")) set("subscription", subscriptionValue(profile));
  if (!features.has("battery")) {
    const batteryMatch = explicitProfileText(profile).match(/\b(?:cr\d{3,4}[a-z]?|\d+\s*x\s*(?:aa|aaa|lr6)|rechargeable[^.\n]{0,30}battery|battery included)\b/i);
    if (batteryMatch) set("battery", batteryMatch[0].toUpperCase());
  }
  if (!features.has("power")) set("power", powerFallback(profile));
  return features;
}

/**
 * Safe numeric value for a leader direction, or null.
 * @param kind
 * @param value
 */
function numericLeaderValue(kind, value) {
  const text = String(value ?? "").toLowerCase().replace(/,/g, "");
  const first = (pattern) => {
    const match = text.match(pattern);
    return match ? Number(match[1]) : null;
  };
  switch (kind) {
    case "count":
      return value ? String(value).split(",").filter((p) => p.trim()).length : null;
    case "count-number":
      return first(/(\d+(?:\.\d+)?)/);
    case "lumens":
      return first(/(\d+(?:\.\d+)?)\s*(?:lm|lumens?)\b/);
    case "resolution": {
      const mp = first(/(\d+(?:\.\d+)?)\s*mp\b/);
      if (mp) return mp;
      const dims = text.match(/(\d{3,5})\s*x\s*(\d{3,5})/);
      return dims ? (Number(dims[1]) * Number(dims[2])) / 1_000_000 : null;
    }
    case "degrees":
      return first(/(\d+(?:\.\d+)?)\s*(?:°|degrees?\b)/);
    case "metres": {
      const m = first(/(\d+(?:\.\d+)?)\s*m\b/);
      if (m) return m;
      const cm = first(/(\d+(?:\.\d+)?)\s*cm\b/);
      return cm ? cm / 100 : null;
    }
    case "storage": {
      const tb = first(/(\d+(?:\.\d+)?)\s*tb\b/);
      if (tb) return tb * 1024;
      return first(/(\d+(?:\.\d+)?)\s*gb\b/);
    }
    case "kelvin-range": {
      const nums = [...text.matchAll(/(\d{4})\s*k?\b/g)].map((m) => Number(m[1])).filter((n) => n >= 1000 && n <= 12000);
      return nums.length >= 2 ? Math.max(...nums) - Math.min(...nums) : null;
    }
    case "cri":
      return first(/(?:cri|ra)\D{0,12}(\d{2,3})/) ?? first(/(\d{2,3})/);
    case "duration": {
      const years = first(/(\d+(?:\.\d+)?)\s*years?\b/);
      if (years) return years * 365;
      const months = first(/(\d+(?:\.\d+)?)\s*months?\b/);
      if (months) return months * 30;
      const weeks = first(/(\d+(?:\.\d+)?)\s*weeks?\b/);
      if (weeks) return weeks * 7;
      const days = first(/(\d+(?:\.\d+)?)\s*days?\b/);
      if (days) return days;
      const hours = first(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/);
      return hours ? hours / 24 : null;
    }
    case "load": {
      const amps = first(/(\d+(?:\.\d+)?)\s*a\b/);
      if (amps) return amps;
      const watts = first(/(\d+(?:\.\d+)?)\s*w\b/);
      return watts ? watts / 230 : null;
    }
    case "ip": {
      const match = text.match(/\bip([0-9x])([0-9x])\b/);
      if (!match) return null;
      const digit = (d) => (d === "x" ? 0 : Number(d));
      return digit(match[1]) * 10 + digit(match[2]);
    }
    case "years":
      return first(/(\d+(?:\.\d+)?)\s*years?\b/);
    default:
      return null;
  }
}

const LEADER_REASONS = {
  count: "Broader recorded support",
  "count-number": "Higher recorded count",
  lumens: "Higher stated brightness",
  resolution: "Higher stated resolution",
  degrees: "Wider stated angle",
  metres: "Longer stated range/length",
  storage: "More stated storage",
  "kelvin-range": "Wider stated colour-temperature range",
  cri: "Higher stated colour rendering",
  duration: "Longer stated battery life",
  load: "Higher stated load rating",
  ip: "Higher stated IP rating",
  years: "Longer stated warranty",
};

/**
 * Deterministic leader for a fully specified row, if safe.
 * @param row
 * @param profiles
 */
function rowLeader(row, profiles) {
  if (!row.leaderKind || row.values.some((v) => !v)) return { leaderSlugs: [], leaderReason: null };
  const scored = row.values.map((value, i) => ({
    slug: profiles[i].slug,
    score: numericLeaderValue(row.leaderKind, value),
  }));
  if (scored.some((s) => s.score === null)) return { leaderSlugs: [], leaderReason: null };
  const best = Math.max(...scored.map((s) => s.score));
  if (scored.every((s) => s.score === best)) return { leaderSlugs: [], leaderReason: null };
  return {
    leaderSlugs: scored.filter((s) => s.score === best).map((s) => s.slug),
    leaderReason: LEADER_REASONS[row.leaderKind] ?? "Leads on recorded values",
  };
}

/**
 * Compare detailed profiles of one type, with optional catalogue
 * enrichment and relative price indicators per slug.
 * @param {object[]} profiles Sanity productProfiles.
 * @param {object} [options]
 * @param {Map<string, object>} [options.enrichmentBySlug]
 *   slug -> { catalogue, catalogueSpecs, priceIndicator }
 * @returns {object} comparison result (see fields inline)
 */
export function compareSanityProfiles(profiles, options = {}) {
  const types = [...new Set(profiles.map((p) => p.productTypeSlug))];
  if (profiles.length < 2 || types.length !== 1) {
    return {
      comparable: false,
      reason: profiles.length < 2
        ? "A comparison needs at least two products of the same type."
        : "We only compare products of the same type — a sensor is never compared with a lock. Pick products from one type.",
      rows: [], groups: [], keyDifferences: [], priceIndicators: [],
      summary: null, pick: null, pickReasons: [], scores: [],
    };
  }
  const enrichmentBySlug = options.enrichmentBySlug ?? new Map();
  const extracted = profiles.map((profile) =>
    extractCompareFeatures(profile, enrichmentBySlug.get(profile.slug) ?? {}),
  );
  const priceIndicators = profiles.map((profile) =>
    enrichmentBySlug.get(profile.slug)?.priceIndicator ?? priceIndicatorFor(),
  );

  const keys = [];
  const seen = new Set();
  const addKey = (key) => { if (!seen.has(key)) { seen.add(key); keys.push(key); } };
  for (const feature of FEATURES) {
    if (extracted.some((features) => features.has(feature.key))) addKey(feature.key);
  }
  for (const features of extracted) for (const key of features.keys()) addKey(key);

  const rows = keys.map((key) => {
    const definition = FEATURE_BY_KEY.get(key);
    const sample = extracted.find((features) => features.has(key))?.get(key);
    const values = extracted.map((features) => features.get(key)?.value ?? null);
    const presentCount = values.filter(Boolean).length;
    const distinct = new Set(values.filter(Boolean).map(normalizeLabel));
    const row = {
      key,
      label: definition?.label ?? sample?.label ?? titleCaseLabel(key),
      group: definition?.group ?? sample?.group ?? "Features & performance",
      priority: definition?.priority ?? sample?.priority ?? 5,
      leaderKind: definition?.leader ?? sample?.leader ?? null,
      values,
      presentCount,
      status: presentCount < profiles.length ? "partial" : distinct.size > 1 ? "different" : "same",
    };
    return { ...row, ...rowLeader(row, profiles) };
  }).filter((row) => row.presentCount > 0);

  const priceRow = {
    key: "price-indicator",
    label: "Price indicator",
    group: "Price",
    priority: 0,
    leaderKind: null,
    values: priceIndicators.map((indicator) => indicator.label),
    presentCount: priceIndicators.filter((i) => i.hasIndicator).length,
    status: priceIndicators.some((i) => !i.hasIndicator)
      ? "partial"
      : new Set(priceIndicators.map((i) => i.label)).size > 1 ? "different" : "same",
    leaderSlugs: profiles.filter((_, i) => priceIndicators[i].leader).map((p) => p.slug),
    leaderReason: priceIndicators.some((i) => i.leader) ? "Lower relative price indicator" : null,
  };
  const allRows = [priceRow, ...rows];

  const byPriority = (a, b) =>
    a.priority - b.priority || a.label.localeCompare(b.label);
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
  const groups = COMPARE_GROUPS
    .map((group) => ({
      group,
      rows: allRows.filter((row) => row.group === group).sort(byPriority),
    }))
    .filter((entry) => entry.rows.length > 0);

  const unspecifiedBySlug = profiles.map((profile, i) => ({
    slug: profile.slug,
    title: profile.title,
    labels: allRows.filter((row) => !row.values[i] || row.values[i] === "Not specified").map((row) => row.label),
  }));
  const summary = {
    availableFeatures: allRows.length,
    fullySpecified: allRows.filter((row) => row.presentCount === profiles.length).length,
    partiallySpecified: allRows.filter((row) => row.presentCount < profiles.length).length,
    unspecifiedCells: allRows.reduce((total, row) => total + (profiles.length - row.presentCount), 0),
    differences: allRows.filter((row) => row.status === "different").length,
    priceIndicatorsRecorded: priceRow.presentCount,
    unspecifiedBySlug,
  };

  const leadCounts = new Map(profiles.map((p) => [p.slug, 0]));
  for (const row of rows) {
    if (row.leaderSlugs.length === 1) leadCounts.set(row.leaderSlugs[0], leadCounts.get(row.leaderSlugs[0]) + 1);
  }
  const scored = profiles.map((profile, i) => {
    const stance = STANCE_SCORE[profile.verdict?.stance] ?? 2;
    const completeness = rows.filter((row) => row.values[i]).length;
    const breadth = (extracted[i].get("ecosystems")?.value?.split(",").length ?? 0) +
      (extracted[i].get("protocols")?.value?.split(",").length ?? 0);
    return {
      profile,
      stance,
      leads: leadCounts.get(profile.slug) ?? 0,
      completeness,
      breadth,
      score: stance * 1000 + (leadCounts.get(profile.slug) ?? 0) * 25 + breadth * 5 + completeness,
    };
  }).sort((a, b) => b.score - a.score || a.profile.title.localeCompare(b.profile.title));
  const pick = scored[0].profile;
  const pickIndex = profiles.findIndex((p) => p.slug === pick.slug);
  const pickReasons = [];
  const pickStance = STANCE_LABELS[pick.verdict?.stance];
  if (pickStance) pickReasons.push(`our verdict stance is “${pickStance}”`);
  const pickLeads = rows.filter((row) => row.leaderSlugs.length === 1 && row.leaderSlugs[0] === pick.slug);
  if (pickLeads.length) {
    pickReasons.push(`it leads on recorded ${pickLeads.slice(0, 3).map((r) => r.label.toLowerCase()).join(", ")}`);
  }
  if (scored[0].breadth > Math.min(...scored.map((s) => s.breadth))) {
    pickReasons.push("it has broader recorded protocol/ecosystem support");
  }
  if (scored[0].completeness >= Math.max(...scored.map((s) => s.completeness))) {
    pickReasons.push(`its recorded evidence is the most complete here (${scored[0].completeness} of ${rows.length} features specified)`);
  }
  if (priceIndicators[pickIndex]?.hasIndicator) {
    pickReasons.push(`its price indicator is “${priceIndicators[pickIndex].label}” (shown for context; price does not decide the pick)`);
  }
  if (!pickReasons.length) pickReasons.push("the recorded evidence is closest, and it edges the deterministic completeness check");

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
