/**
 * Smart-home compatibility rules for Sanity detailed profiles.
 *
 * The checker is deliberately hands-on: every answer the user
 * gives is either used in a named feature result or reported as
 * missing. A preference is not treated as a hard requirement.
 * In particular, choosing an ecosystem does not by itself make
 * that ecosystem mandatory; the separate "must it work there?"
 * answer decides that. This matters because many detailed
 * profiles have a verified protocol/fit record but no ecosystem
 * list. Those products can now be Conditional (usable, with the
 * ecosystem still to verify) instead of a blanket Unknown, while
 * a user who says the ecosystem is mandatory still gets Unknown
 * when support is not evidenced.
 *
 * Hard rules remain: genuinely missing mandatory evidence is
 * Unknown, never Compatible; an explicit mandatory mismatch is
 * Incompatible; a workaround/brand-hub path is Conditional; and
 * sufficient matching evidence is Compatible. Product evidence is
 * read from the structured protocols/ecosystems/countries fields
 * first, then from explicit specification/setup/compatibility
 * text already recorded on the profile. Nothing is invented.
 */
import { computeFitScore, overallStatus } from "./engine.js";

export const SMART_HOME_RULES_VERSION = 2;

const ECOSYSTEM_FIELD = {
  key: "ecosystem",
  label: "Ecosystem you use",
  type: "select",
  options: ["Alexa", "Apple Home", "Google Home", "SmartThings", "Home Assistant", "Brand app only"],
  required: true,
  help: "The platform you want this product to appear in. Choose Brand app only if you do not need a voice/home platform.",
};
const ECOSYSTEM_REQUIRED_FIELD = {
  key: "ecosystem_required",
  label: "Must it work in that ecosystem?",
  type: "boolean",
  required: true,
  help: "Yes makes ecosystem support mandatory. No means we still check it, but an unlisted ecosystem will not hide a product that otherwise fits your hub and home.",
};
const INTEGRATION_FIELD = {
  key: "integration_mode",
  label: "How must it integrate?",
  type: "select",
  options: ["Must join my hub", "Brand hub / app acceptable", "No hub — app only"],
  required: true,
  help: "This decides whether a shared hub protocol is mandatory or whether the brand hub/app path is acceptable.",
};
const HUB_FIELD = {
  key: "hub_protocols",
  label: "Hub protocols in your home",
  type: "multiselect",
  options: ["Matter", "Thread", "Zigbee", "Z-Wave", "Wi-Fi", "Bluetooth", "Ethernet", "KNX"],
  required: true,
  help: "Tick every protocol your hub speaks. If you have no hub, choose No hub — app only above instead of guessing here.",
};
const HUB_BRAND_FIELD = {
  key: "hub_brand",
  label: "Your hub / controller",
  type: "select",
  options: [
    "Same brand as this product",
    "Apple TV / HomePod",
    "Amazon Echo",
    "Google Nest",
    "SmartThings",
    "Home Assistant",
    "Philips Hue Bridge",
    "Other brand hub",
    "No hub",
  ],
  required: false,
  help: "Optional, but useful: some Zigbee/Thread products still need their own brand hub for full features.",
};
const MATTER_FIELD = {
  key: "matter_required",
  label: "Do you need Matter support?",
  type: "boolean",
  required: false,
  help: "Yes only if Matter is a requirement — otherwise skipped.",
};
const COUNTRY_FIELD = {
  key: "country",
  label: "Your country",
  type: "select",
  options: ["United Kingdom", "United States", "Other"],
  required: false,
  help: "Regional variants, voltage and radio rules differ by country.",
};

const TYPE_FIELDS = {
  "smart-sensor": [
    { key: "placement", label: "Where will it go?", type: "select", options: ["Indoor", "Outdoor"], required: false, help: "Only asked because weather rating matters outdoors." },
  ],
  "leak-detector": [
    { key: "placement", label: "Where will it go?", type: "select", options: ["Indoor", "Outdoor"], required: false },
  ],
  "smart-lock": [
    { key: "door_type", label: "Your door lock type", type: "select", options: ["Deadbolt", "Euro cylinder", "Mortise", "Lever handle", "Rim lock"], required: true, help: "Door fit is mandatory for locks — check backset/cylinder too." },
  ],
  "smart-thermostat": [
    { key: "heating_system", label: "Your heating system", type: "select", options: ["Gas boiler", "HVAC", "Heat pump", "Electric underfloor", "Radiators / TRV"], required: true },
  ],
  "security-camera": [
    { key: "power_available", label: "Power available at the spot", type: "select", options: ["Mains / wired", "Battery only", "PoE", "Solar"], required: true },
    { key: "storage_preference", label: "Recording storage you want", type: "select", options: ["Cloud", "Local (microSD / NVR / hub)"], required: false },
  ],
  "video-doorbell": [
    { key: "power_available", label: "Doorbell power you have", type: "select", options: ["Mains / wired", "Battery only", "PoE", "Solar"], required: true },
    { key: "storage_preference", label: "Recording storage you want", type: "select", options: ["Cloud", "Local (microSD / NVR / hub)"], required: false },
  ],
  "smart-lighting": [
    { key: "fitting", label: "Fitting / form you need", type: "select", options: ["E27", "E14", "B22", "GU10", "Light strip", "Ceiling / panel"], required: false },
  ],
  "smart-bulb": [
    { key: "fitting", label: "Bulb fitting you need", type: "select", options: ["E27", "E14", "B22", "GU10"], required: true },
  ],
  "smart-switch": [
    { key: "neutral_wire", label: "Neutral wire in the switch box?", type: "select", options: ["Yes", "No"], required: true, help: "Many smart switches need a neutral; some are made for no-neutral wiring." },
  ],
  "smart-dimmer": [
    { key: "neutral_wire", label: "Neutral wire in the switch box?", type: "select", options: ["Yes", "No"], required: true },
  ],
  "smart-plug": [
    { key: "load_type", label: "What will you plug in?", type: "select", options: ["Lamp / small appliance", "Heater / kettle / high load", "Motor / pump"], required: false, help: "Load rating is mandatory for high-draw appliances." },
  ],
  "smart-hub": [],
  "smart-controller": [],
  "home-automation-device": [
    { key: "install_confirmed", label: "Wiring / installation checked?", type: "select", options: ["Yes — checked against the specs", "No — not checked yet"], required: false },
  ],
  "smart-appliance": [],
  "smart-security-accessory": [],
  "security-system": [
    { key: "monitoring", label: "Monitoring you want", type: "select", options: ["Self-monitoring", "Professional monitoring"], required: false },
  ],
  "energy-monitor": [
    { key: "install_confirmed", label: "Panel / CT-clamp fit checked?", type: "select", options: ["Yes — checked against the specs", "No — not checked yet"], required: false, help: "Panel work usually needs an electrician." },
  ],
};

export const SMART_HOME_PRODUCT_TYPES = Object.keys(TYPE_FIELDS);

/** Workflow (questions) for one smart-home product type. */
export function getSmartHomeWorkflow(productTypeSlug) {
  const type = TYPE_FIELDS[productTypeSlug] ? productTypeSlug : "home-automation-device";
  return {
    categorySlug: "smart-home",
    productTypeSlug: type,
    title: "Smart home",
    intro: "Answer the starred questions and we will use every answer. Only the fit questions this kind of product needs are shown.",
    fields: [
      ECOSYSTEM_FIELD,
      ECOSYSTEM_REQUIRED_FIELD,
      INTEGRATION_FIELD,
      HUB_FIELD,
      HUB_BRAND_FIELD,
      ...(TYPE_FIELDS[type] ?? []),
      MATTER_FIELD,
      COUNTRY_FIELD,
    ],
  };
}

/**
 * Required answers still missing for a usable check. Hub
 * protocols are only mandatory when the product must join the
 * user's hub; a brand-hub/app or no-hub answer is itself usable
 * input and must not be blocked for leaving the hub list blank.
 * @param {object} workflow
 * @param {Record<string, unknown>} answers
 * @returns {Array<object>} Missing workflow fields.
 */
export function missingCompatibilityAnswers(workflow, answers = {}) {
  if (!workflow?.fields) return [];
  return workflow.fields.filter((field) => {
    if (!field.required) return false;
    if (field.key === "hub_protocols" && answers.integration_mode !== "Must join my hub") {
      return false;
    }
    const value = answers[field.key];
    return value === undefined || value === null || value === "" ||
      (Array.isArray(value) && value.length === 0);
  });
}

const ECOSYSTEM_KEYS = {
  Alexa: "alexa",
  "Apple Home": "apple-home",
  "Google Home": "google-home",
  SmartThings: "smartthings",
  "Home Assistant": "home-assistant",
};
const ECOSYSTEM_LABELS = {
  alexa: "Alexa",
  "apple-home": "Apple Home",
  "google-home": "Google Home",
  smartthings: "SmartThings",
  "home-assistant": "Home Assistant",
  matter: "Matter",
};
const COUNTRY_KEYS = { "United Kingdom": "GB", "United States": "US" };

export function normalizeProtocol(value) {
  const v = String(value ?? "").toLowerCase();
  if (!v) return null;
  if (v.includes("matter")) return "Matter";
  if (v.includes("thread")) return "Thread";
  if (v.includes("zigbee")) return "Zigbee";
  if (v.includes("z-wave") || v.includes("zwave")) return "Z-Wave";
  if (v.includes("wi-fi") || v.includes("wifi") || v.includes("802.11")) return "Wi-Fi";
  if (v.includes("bluetooth")) return "Bluetooth";
  if (v.includes("knx")) return "KNX";
  if (v.includes("ethernet") || v.includes("poe")) return "Ethernet";
  if (v.includes("aboderf")) return "AbodeRF";
  if (v.includes("lorawan") || v.includes("lora")) return "LoRaWAN";
  if (v.includes("dect") || /\bule\b/.test(v)) return "DECT ULE";
  if (v.includes("433") && (v.includes("mhz") || v.includes("rf"))) return "433 MHz RF";
  if (v.includes("868") && (v.includes("mhz") || v.includes("rf"))) return "868 MHz RF";
  if (v.includes("cellular") || /\b4g\b|\b5g\b|\blte\b/.test(v)) return "Cellular";
  if (v.includes("infrared") || /\bir\b/.test(v)) return "Infrared";
  if (v.includes("nfc")) return "NFC";
  return null;
}

function specificationText(profile) {
  return (profile.specifications ?? [])
    .map((s) => `${s.label ?? ""}: ${s.value ?? ""}`)
    .filter(Boolean)
    .join(" \n ")
    .toLowerCase();
}

function evidenceText(profile) {
  return [
    profile.title,
    profile.modelNumber,
    profile.summary,
    profile.compatibilityNotes,
    ...(profile.setupRequirements ?? []),
    specificationText(profile),
  ].filter(Boolean).join(" \n ").toLowerCase();
}

export function explicitProfileText(profile) {
  // Summary prose can mention alternatives ("choose X instead"),
  // so ecosystem/protocol inference uses the more specific
  // compatibility, setup and specification record.
  return [
    profile.compatibilityNotes,
    ...(profile.setupRequirements ?? []),
    specificationText(profile),
  ].filter(Boolean).join(" \n ").toLowerCase();
}

export function normalizeEcosystem(value) {
  const v = String(value ?? "").toLowerCase().trim();
  if (["alexa", "amazon alexa", "echo"].includes(v)) return "alexa";
  if (["apple-home", "apple home", "homekit", "apple homekit"].includes(v)) return "apple-home";
  if (["google-home", "google home", "google assistant", "nest"].includes(v)) return "google-home";
  if (["smartthings", "samsung smartthings"].includes(v)) return "smartthings";
  if (["home-assistant", "home assistant"].includes(v)) return "home-assistant";
  if (v === "matter") return "matter";
  return null;
}

export function ecosystemsFromText(text) {
  const found = new Set();
  const patterns = [
    ["alexa", /\b(?:works with|compatible with|supports?|alexa compatibility|amazon alexa)\b[^.\n]{0,40}\balexa\b|\balexa\b[^.\n]{0,30}\b(?:support|compatible|integration)\b/],
    ["apple-home", /\b(?:works with|compatible with|supports?)\b[^.\n]{0,40}\b(?:apple home|homekit)\b|\b(?:apple home|homekit)\b[^.\n]{0,30}\b(?:support|compatible|integration)\b/],
    ["google-home", /\b(?:works with|compatible with|supports?)\b[^.\n]{0,40}\bgoogle (?:home|assistant)\b|\bgoogle (?:home|assistant)\b[^.\n]{0,30}\b(?:support|compatible|integration)\b/],
    ["smartthings", /\b(?:works with|compatible with|supports?)\b[^.\n]{0,40}\bsmartthings\b|\bsmartthings\b[^.\n]{0,30}\b(?:support|compatible|integration)\b/],
    ["home-assistant", /\b(?:works with|compatible with|supports?)\b[^.\n]{0,40}\bhome assistant\b|\bhome assistant\b[^.\n]{0,30}\b(?:support|compatible|integration)\b/],
    ["matter", /\bmatter (?:support|compatible|certified|over thread|over wi-?fi)\b|\bsupports? matter\b/],
  ];
  for (const [key, pattern] of patterns) {
    const name = key.replace("-", " ");
    const negated = new RegExp(`(?:no|not|without|unknown|unsupported)[^.\\n]{0,35}${name}|${name}[^.\\n]{0,35}(?:unknown|not supported|unsupported|no support)`).test(text);
    if (pattern.test(text) && !negated) {
      found.add(key);
    }
  }
  return found;
}

export function protocolsFromProfile(profile) {
  const structured = (profile.protocols ?? []).map(normalizeProtocol).filter(Boolean);
  const found = new Set(structured);
  const text = explicitProfileText(profile);
  // Only fill gaps from explicit recorded text. A protocol named
  // in a specification/setup requirement is evidence; a passing
  // summary comparison is not used.
  for (const candidate of [
    "Matter", "Thread", "Zigbee", "Z-Wave", "Wi-Fi", "Bluetooth",
    "Ethernet", "KNX", "AbodeRF", "LoRaWAN", "DECT ULE",
    "433 MHz RF", "868 MHz RF", "Cellular",
  ]) {
    const pattern = candidate === "Wi-Fi" ? /\bwi-?fi\b/
      : candidate === "Z-Wave" ? /\bz-?wave\b/
      : candidate === "433 MHz RF" ? /\b433\s*mhz\b/
      : candidate === "868 MHz RF" ? /\b868\s*mhz\b/
      : new RegExp(`\\b${candidate.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
    if (pattern.test(text)) found.add(candidate);
  }
  // Bluetooth used only for pairing/setup is not a control path.
  const bluetoothValues = (profile.protocols ?? []).map((p) => String(p).toLowerCase());
  if (bluetoothValues.length && bluetoothValues.every((p) => !p.includes("bluetooth") || p.includes("setup") || p.includes("pairing"))) {
    if (!/\bbluetooth (?:control|mesh|connection)\b/.test(text)) found.delete("Bluetooth");
  }
  return [...found];
}

const KEYWORD_EVIDENCE = {
  door_type: {
    Deadbolt: ["deadbolt", "single-cylinder", "single cylinder"],
    "Euro cylinder": ["euro cylinder", "euro-profile", "euro profile", "cylinder"],
    Mortise: ["mortise"],
    "Lever handle": ["lever handle", "lever latch", "lever lock"],
    "Rim lock": ["rim lock", "rim cylinder"],
  },
  heating_system: {
    "Gas boiler": ["boiler", "opentherm", "combi"],
    HVAC: ["hvac", "24v", "c-wire", "furnace", "air conditioner", "air-conditioner"],
    "Heat pump": ["heat pump"],
    "Electric underfloor": ["underfloor", "floor heating"],
    "Radiators / TRV": ["radiator", "trv", "thermostatic radiator"],
  },
  power_available: {
    "Mains / wired": ["wired", "mains", "hardwired", "usb-c power", "usb-c", "usb power", "5v", "power adapter", "transformer", "constant power"],
    "Battery only": ["battery"],
    PoE: ["poe", "power over ethernet"],
    Solar: ["solar"],
  },
  storage_preference: {
    Cloud: ["cloud storage", "cloud recording", "cloud plan", "cloud"],
    "Local (microSD / NVR / hub)": ["microsd", "micro sd", "nvr", "local storage", "hub storage", "homebase", "emmc", "onboard storage"],
  },
  fitting: {
    E27: ["e27"], E14: ["e14"], B22: ["b22"], GU10: ["gu10"],
    "Light strip": ["light strip", "strip light", "led strip"],
    "Ceiling / panel": ["ceiling light", "ceiling / panel", "panel light", "ceiling"],
  },
  placement: {
    Indoor: ["indoor"],
    Outdoor: ["outdoor", "ip65", "ip66", "ip67", "ip68", "weatherproof", "weather resistant", "weather-resistant"],
  },
  monitoring: {
    "Self-monitoring": ["self-monitoring", "self monitoring", "app alerts"],
    "Professional monitoring": ["professional monitoring", "monitored plan", "monitoring plan"],
  },
  load_type: {
    "Lamp / small appliance": ["max load", "maximum load", "rated load", "load rating", "13a", "15a", "16a"],
    "Heater / kettle / high load": ["16a", "15a", "13a", "3680", "3000w", "1800w", "max load", "maximum load"],
    "Motor / pump": ["motor", "pump", "inductive"],
  },
};

function feature(key, label, status, mandatory, explanation, detail = "") {
  return {
    featureKey: key,
    featureLabel: label,
    status,
    isMandatory: mandatory,
    weight: mandatory ? 2 : 1,
    explanation,
    detail,
    ruleId: `smart-home-v${SMART_HOME_RULES_VERSION}-${key}`,
    ruleVersion: SMART_HOME_RULES_VERSION,
  };
}

function answerLabel(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === true) return "Yes";
  if (value === false) return "No";
  return String(value);
}

function answersUsed(profile, answers) {
  const workflow = getSmartHomeWorkflow(profile.productTypeSlug);
  return workflow.fields
    .filter((field) => answers[field.key] !== undefined && answers[field.key] !== "" &&
      !(Array.isArray(answers[field.key]) && answers[field.key].length === 0))
    .map((field) => ({
      key: field.key,
      label: field.label,
      value: answerLabel(answers[field.key]),
    }));
}

function brandHubRequirement(profile, text) {
  const brand = String(profile.brandSlug ?? "").replace(/-/g, " ").trim();
  if (brand && new RegExp(`(?:compatible ${brand}|${brand} hub|${brand} bridge)[^.\\n]{0,50}(?:required|needed|must)|(?:requires?|needs?)[^.\\n]{0,40}(?:compatible ${brand}|${brand} hub|${brand} bridge)`).test(text)) {
    return brand;
  }
  if (/\b(?:brand hub|manufacturer hub|proprietary hub)\b[^.\n]{0,40}\b(?:required|needed)\b/.test(text)) {
    return brand || "brand";
  }
  return null;
}

/**
 * Evaluate one Sanity productProfile against user answers.
 * @param {object} profile Sanity productProfile.
 * @param {Record<string, unknown>} answers Sanitised workflow answers.
 */
export function evaluateSmartHomeCompatibility(profile, answers = {}) {
  const results = [];
  const protocols = protocolsFromProfile(profile);
  const structuredEcosystems = new Set(
    (profile.ecosystems ?? []).map(normalizeEcosystem).filter(Boolean),
  );
  const ecosystems = new Set([...structuredEcosystems, ...ecosystemsFromText(explicitProfileText(profile))]);
  const text = evidenceText(profile);
  const specs = specificationText(profile);
  const titleText = `${profile.title ?? ""} ${profile.modelNumber ?? ""}`.toLowerCase();
  const name = profile.title ?? "This product";
  const ecosystemMandatory = answers.ecosystem === "Brand app only" || answers.ecosystem_required === true;

  // Ecosystem: a stated preference is checked, but only a stated
  // requirement can force the whole result to Unknown.
  if (answers.ecosystem === "Brand app only") {
    const direct = protocols.some((p) => ["Wi-Fi", "Bluetooth", "Ethernet", "Cellular"].includes(p));
    const app = /\b(?:brand )?app\b/.test(text);
    const hubPath = protocols.some((p) => ["Zigbee", "Thread", "Z-Wave", "Matter", "KNX", "AbodeRF"].includes(p)) && app;
    if (direct && app) {
      results.push(feature("ecosystem", "Ecosystem", "compatible", true,
        "Brand-app control is evidenced and the product has a direct connection path.",
        `Product: ${protocols.join(", ") || "app evidence"} · You: Brand app only`));
    } else if (hubPath) {
      results.push(feature("ecosystem", "Ecosystem", "conditional", true,
        "Brand-app control is evidenced, but this product reaches the app through a compatible hub.",
        `Product: ${protocols.join(", ")} · You: Brand app only`));
    } else {
      results.push(feature("ecosystem", "Ecosystem", "unknown", true,
        "Brand-app control is not evidenced in the recorded specs — Unknown.",
        "You: Brand app only"));
    }
  } else if (answers.ecosystem) {
    const wanted = ECOSYSTEM_KEYS[answers.ecosystem];
    const listed = [...ecosystems].map((key) => ECOSYSTEM_LABELS[key] ?? key);
    if (ecosystems.has(wanted)) {
      results.push(feature("ecosystem", "Ecosystem", "compatible", ecosystemMandatory,
        `${name} lists ${answers.ecosystem} support.`,
        `Product: ${listed.join(", ")} · You: ${answers.ecosystem}${ecosystemMandatory ? " (required)" : " (preference)"}`));
    } else if (wanted === "apple-home" && ecosystems.has("matter") && protocols.includes("Matter")) {
      results.push(feature("ecosystem", "Ecosystem", "conditional", ecosystemMandatory,
        "Matter is listed but Apple Home is not: you need an Apple Matter controller and confirmed device-type support.",
        `Product: Matter · You: Apple Home${ecosystemMandatory ? " (required)" : " (preference)"}`));
    } else if (wanted === "home-assistant" && protocols.includes("Matter")) {
      results.push(feature("ecosystem", "Ecosystem", "conditional", ecosystemMandatory,
        "Home Assistant is not listed, but Matter is recorded. Treat this as conditional until the exact device type is confirmed in Home Assistant.",
        `Product: Matter · You: Home Assistant${ecosystemMandatory ? " (required)" : " (preference)"}`));
    } else {
      results.push(feature("ecosystem", "Ecosystem", "unknown", ecosystemMandatory,
        ecosystems.size
          ? `${answers.ecosystem} is not listed for ${name} (listed: ${listed.join(", ")}). ${ecosystemMandatory ? "Because you marked it required, this stays Unknown until verified." : "Because you marked it as a preference, this does not override the hub/fit checks below."}`
          : `No ecosystem support is recorded for ${name}, so ${answers.ecosystem} support is Unknown. ${ecosystemMandatory ? "Because you marked it required, we cannot recommend it yet." : "Because you marked it as a preference, the hub/fit checks below still decide usability."}`,
        `You: ${answers.ecosystem}${ecosystemMandatory ? " (required)" : " (preference)"}`));
    }
  } else {
    results.push(feature("ecosystem", "Ecosystem", "unknown", true,
      "Tell us your ecosystem so we can check it — blank is Unknown, never assumed."));
  }

  // Hub / integration path.
  const hub = Array.isArray(answers.hub_protocols) ? answers.hub_protocols : [];
  const directProtocols = protocols.filter((p) => ["Wi-Fi", "Ethernet", "Cellular"].includes(p));
  const bluetoothDirect = protocols.includes("Bluetooth") && /\bbluetooth (?:control|mesh|connection)\b/.test(text);
  const requiredBrandHub = brandHubRequirement(profile, text);
  const sameBrandHub = answers.hub_brand === "Same brand as this product";
  if (!answers.integration_mode) {
    results.push(feature("protocols", "Hub protocol", "unknown", true,
      "Tell us how it must integrate so we can check connectivity."));
  } else if (answers.integration_mode === "No hub — app only") {
    if (directProtocols.length || bluetoothDirect) {
      results.push(feature("protocols", "Hub protocol", "compatible", true,
        `${name} connects directly (${[...directProtocols, ...(bluetoothDirect ? ["Bluetooth"] : [])].join(", ")}), so no hub is needed for app control.`,
        `Product: ${protocols.join(", ")} · You: No hub — app only`));
    } else if (protocols.length) {
      results.push(feature("protocols", "Hub protocol", "conditional", true,
        `${name} speaks ${protocols.join(", ")} and needs a compatible hub — it will not work app-only.`,
        `Product: ${protocols.join(", ")} · You: No hub — app only`));
    } else {
      results.push(feature("protocols", "Hub protocol", "unknown", true,
        `No protocols are recorded for ${name}, so hub need is Unknown.`,
        "You: No hub — app only"));
    }
  } else if (answers.integration_mode === "Brand hub / app acceptable") {
    const shared = protocols.filter((p) => hub.includes(p));
    if (shared.length) {
      results.push(feature("protocols", "Hub protocol", "compatible", true,
        `Shared protocol: ${shared.join(", ")}. The brand hub/app path is also acceptable to you.`,
        `Product: ${protocols.join(", ")} · You: ${hub.join(", ")}`));
    } else if (protocols.length && (/\bapp\b/.test(text) || requiredBrandHub)) {
      results.push(feature("protocols", "Hub protocol", "conditional", true,
        `${name} speaks ${protocols.join(", ")}${hub.length ? ` and will not join your ${hub.join(", ")} hub directly` : ""}; use its brand hub/app path, which you said is acceptable.`,
        `Product: ${protocols.join(", ")} · You: Brand hub / app acceptable`));
    } else if (directProtocols.length) {
      results.push(feature("protocols", "Hub protocol", "compatible", true,
        `${name} connects directly (${directProtocols.join(", ")}), so the brand app path works without joining your hub.`,
        `Product: ${protocols.join(", ")} · You: Brand hub / app acceptable`));
    } else if (protocols.length) {
      results.push(feature("protocols", "Hub protocol", "conditional", true,
        `${name} speaks ${protocols.join(", ")}. A brand hub/app path is acceptable to you, but confirm the exact hub model before buying.`,
        `Product: ${protocols.join(", ")} · You: Brand hub / app acceptable`));
    } else {
      results.push(feature("protocols", "Hub protocol", "unknown", true,
        `No protocols are recorded for ${name}, so we cannot check the brand hub/app path.`,
        "You: Brand hub / app acceptable"));
    }
  } else if (hub.length === 0) {
    results.push(feature("protocols", "Hub protocol", "unknown", true,
      "Tell us your hub protocols so we can check connectivity.",
      "You: Must join my hub"));
  } else if (protocols.length === 0) {
    results.push(feature("protocols", "Hub protocol", "unknown", true,
      `No protocols are recorded for ${name}, so we cannot check it against your hub.`,
      `You: ${hub.join(", ")}`));
  } else {
    const shared = protocols.filter((p) => hub.includes(p));
    if (!shared.length) {
      results.push(feature("protocols", "Hub protocol", "incompatible", true,
        `${name} speaks ${protocols.join(", ")}; your hub speaks ${hub.join(", ")}. No shared protocol, so they cannot talk directly.`,
        `Product: ${protocols.join(", ")} · You: ${hub.join(", ")}`));
    } else if (requiredBrandHub && !sameBrandHub) {
      results.push(feature("protocols", "Hub protocol", "conditional", true,
        `Shared protocol: ${shared.join(", ")}, but the recorded setup requires a compatible ${requiredBrandHub} hub for full use. A generic ${shared.join("/")} hub may expose only basic controls or fail to pair.`,
        `Product: ${protocols.join(", ")} · You: ${hub.join(", ")}${answers.hub_brand ? ` · ${answers.hub_brand}` : ""}`));
    } else {
      results.push(feature("protocols", "Hub protocol", "compatible", true,
        `Shared protocol: ${shared.join(", ")}.`,
        `Product: ${protocols.join(", ")} · You: ${hub.join(", ")}${answers.hub_brand ? ` · ${answers.hub_brand}` : ""}`));
    }
  }

  // Type-specific fit checks.
  for (const field of TYPE_FIELDS[profile.productTypeSlug] ?? []) {
    const answer = answers[field.key];
    if (answer === undefined || answer === "") {
      if (field.required) {
        results.push(feature(field.key, field.label, "unknown", true,
          `Answer "${field.label}" to complete this mandatory fit check.`));
      }
      continue;
    }
    if (field.key === "neutral_wire") {
      const noNeutral = /no neutral|without neutral|neutral not required|no-neutral|with or without (?:a )?neutral/.test(text);
      const needsNeutral = /neutral (?:wire )?(?:required|needed)|requires? (?:a )?neutral|must have (?:a )?neutral/.test(text) && !noNeutral;
      if (answer === "Yes") {
        results.push(feature(field.key, field.label, "compatible", true,
          "You have a neutral wire, so wiring is not a blocker either way.",
          "You: Neutral wire — Yes"));
      } else if (noNeutral) {
        results.push(feature(field.key, field.label, "compatible", true,
          `${name} is specified for no-neutral wiring, matching your switch box. Confirm the exact model/load before ordering.`,
          "You: Neutral wire — No"));
      } else if (needsNeutral) {
        results.push(feature(field.key, field.label, "incompatible", true,
          `${name} requires a neutral wire and your box has none.`,
          "You: Neutral wire — No"));
      } else {
        results.push(feature(field.key, field.label, "unknown", true,
          `Neutral-wire requirement is not recorded for ${name} — check the installation specs before buying.`,
          "You: Neutral wire — No"));
      }
      continue;
    }
    if (field.key === "install_confirmed") {
      results.push(answer.startsWith("Yes")
        ? feature(field.key, field.label, "compatible", false, "You have checked installation fit against the specifications.", `You: ${answer}`)
        : feature(field.key, field.label, "conditional", false, "Check wiring/panel fit against the specifications (electrician where required) before buying.", `You: ${answer}`));
      continue;
    }

    const keywords = KEYWORD_EVIDENCE[field.key]?.[answer] ?? [];
    const exactHit = keywords.some((keyword) => titleText.includes(keyword) || specs.includes(keyword));
    const proseHit = keywords.some((keyword) => text.includes(keyword));

    if (field.key === "power_available" && answer === "Battery only") {
      const battery = /\bbattery\b/.test(text);
      const mainsOnly = /constant power|mains only|wired only|not a battery|no battery|hardwired/.test(text);
      if (battery && !mainsOnly) {
        results.push(feature(field.key, field.label, "compatible", true,
          `Battery operation is recorded for ${name}, matching your battery-only spot.`,
          "You: Battery only"));
      } else if (mainsOnly || /\b(?:usb-c power|power adapter|transformer|poe)\b/.test(text)) {
        results.push(feature(field.key, field.label, "incompatible", true,
          `${name} needs constant wired/USB/PoE power; a battery-only spot will not run it as specified.`,
          "You: Battery only"));
      } else {
        results.push(feature(field.key, field.label, "unknown", true,
          `Battery operation is not evidenced for ${name} — Unknown.`,
          "You: Battery only"));
      }
      continue;
    }
    if (field.key === "power_available" && answer === "Mains / wired" && /\bbattery\b/.test(text) && !proseHit) {
      results.push(feature(field.key, field.label, "conditional", true,
        `${name} is battery powered; your mains supply does not remove battery changes unless a wired variant is specified.`,
        "You: Mains / wired"));
      continue;
    }
    if (field.key === "placement" && answer === "Indoor") {
      results.push(feature(field.key, field.label, proseHit ? "compatible" : "conditional", false,
        proseHit
          ? `Indoor use is recorded for ${name}.`
          : `${name} can be assessed for indoor use, but no explicit indoor rating is recorded — confirm temperature/humidity limits.`,
        "You: Indoor"));
      continue;
    }

    if (exactHit) {
      results.push(feature(field.key, field.label, "compatible", field.required,
        `The recorded specifications match your ${answer.toLowerCase()} answer for ${name}. Confirm the exact variant before ordering.`,
        `You: ${answer}`));
    } else if (proseHit) {
      results.push(feature(field.key, field.label, "conditional", field.required,
        `The profile mentions ${answer.toLowerCase()} for ${name}. That is evidence, not a guaranteed fit — confirm the exact variant/fit before ordering.`,
        `You: ${answer}`));
    } else {
      results.push(feature(field.key, field.label, "unknown", field.required,
        `${answer} fit is not evidenced in ${name}'s recorded specifications — Unknown, check the manufacturer specs.`,
        `You: ${answer}`));
    }
  }

  // Matter requirement.
  if (answers.matter_required === true) {
    if (protocols.includes("Matter") || ecosystems.has("matter")) {
      results.push(feature("matter_support", "Matter support", "compatible", true,
        `${name} lists Matter support.`, "You: Matter required — Yes"));
    } else if (/no matter|matter not supported|without matter|not a matter/.test(text)) {
      results.push(feature("matter_support", "Matter support", "incompatible", true,
        `${name} does not support Matter, and you require it.`, "You: Matter required — Yes"));
    } else {
      results.push(feature("matter_support", "Matter support", "unknown", true,
        `Matter support is not recorded for ${name} — Unknown, never assumed.`, "You: Matter required — Yes"));
    }
  }

  // Country / region.
  if (answers.country && answers.country !== "Other") {
    const code = COUNTRY_KEYS[answers.country];
    const countries = (profile.countriesAvailable ?? []).map((c) => String(c).toUpperCase());
    if (countries.includes(code)) {
      results.push(feature("country", "Country / region", "compatible", false,
        `${name} is recorded as available in ${answers.country}.`, `You: ${answers.country}`));
    } else if (countries.length) {
      results.push(feature("country", "Country / region", "conditional", false,
        `${name} is recorded for ${countries.join(", ")}, not ${answers.country} — check regional variant, voltage and radio rules.`,
        `You: ${answers.country}`));
    } else {
      results.push(feature("country", "Country / region", "unknown", false,
        `Country availability is not recorded for ${name} — check the exact regional model.`,
        `You: ${answers.country}`));
    }
  } else if (answers.country === "Other") {
    results.push(feature("country", "Country / region", "unknown", false,
      "Check the exact regional model, voltage and radio rules for your country.", "You: Other"));
  }

  let status = overallStatus(results);
  if (status !== "incompatible" && results.some((r) => r.isMandatory && r.status === "unknown")) {
    status = "unknown";
  }
  const failed = results.filter((r) => r.isMandatory && r.status === "incompatible");
  const mandatoryUnknown = results.filter((r) => r.isMandatory && r.status === "unknown");
  const summary =
    status === "incompatible" ? `${name} is not compatible with your setup: ${failed.map((r) => r.featureLabel).join(", ")}.`
    : status === "conditional" ? `${name} can work with your setup, with the limitations and checks below.`
    : status === "unknown" ? `We could not fully check ${name} — ${mandatoryUnknown.map((r) => r.featureLabel).join(", ")} still needs verified evidence.`
    : `${name} looks compatible with your setup.`;
  const recommendation =
    status === "compatible" ? "Recommended — every mandatory check we could verify passed."
    : status === "conditional" ? "Usable with the limitations below — resolve every Unknown before buying."
    : status === "incompatible" ? "Not recommended for your setup."
    : "We cannot recommend this yet — a mandatory check is Unknown.";

  return {
    overallStatus: status,
    summary,
    recommendation,
    featureResults: results,
    fitScore: computeFitScore(results),
    unknownQuestions: results.filter((r) => r.status === "unknown").map((r) => r.explanation),
    evaluatedRuleIds: results.map((r) => r.ruleId),
    answersUsed: answersUsed(profile, answers),
  };
}


/**
 * Display label for a feature requirement. The ecosystem row must
 * follow the user's must-work answer even if an older cached result
 * carries a stale mandatory flag.
 * @param {{featureKey:string,isMandatory:boolean}} feature
 * @param {Array<{key:string,value:string}>} [answersUsed]
 * @returns {"Mandatory"|"Preference"|"Optional"}
 */
export function featureRequirementLabel(feature, answersUsed = []) {
  if (feature.featureKey === "ecosystem") {
    const required = answersUsed.find((answer) => answer.key === "ecosystem_required");
    if (required?.value === "No") return "Preference";
    if (required?.value === "Yes") return "Mandatory";
  }
  return feature.isMandatory ? "Mandatory" : "Optional";
}
