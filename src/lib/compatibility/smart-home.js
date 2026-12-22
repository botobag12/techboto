/**
 * Smart-home compatibility rules for Sanity detailed profiles.
 *
 * Deterministic and versioned in code because the 1,534 detailed
 * products live in Sanity (structured protocols / ecosystems /
 * countries + researched specifications), not in the Supabase
 * catalogue the legacy rule table covers. Rules are per product
 * type: a window sensor is only asked about ecosystem, hub
 * protocol and placement — never door fit, heating or wiring.
 *
 * Hard rules: missing evidence is Unknown, never Compatible; a
 * mandatory failure is Incompatible; absence from a recorded list
 * is "not listed" (Unknown) for ecosystems, because profiles may
 * simply not record an integration — but a recorded protocol list
 * with no shared protocol is a real failure, since connectivity is
 * the product's explicit specification.
 */
import { computeFitScore, overallStatus } from "./engine.js";

export const SMART_HOME_RULES_VERSION = 1;

const ECOSYSTEM_FIELD = {
  key: "ecosystem",
  label: "Ecosystem you use",
  type: "select",
  options: ["Alexa", "Apple Home", "Google Home", "SmartThings", "Home Assistant", "Brand app only"],
  required: true,
  help: "The platform you want this product to appear in.",
};
const HUB_FIELD = {
  key: "hub_protocols",
  label: "Hub protocols in your home",
  type: "multiselect",
  options: ["Matter", "Thread", "Zigbee", "Z-Wave", "Wi-Fi", "Bluetooth", "KNX"],
  required: true,
  help: "Tick what your hub speaks, or No hub if you only use apps.",
};
const INTEGRATION_FIELD = {
  key: "integration_mode",
  label: "How must it integrate?",
  type: "select",
  options: ["Must join my hub", "Brand hub / app acceptable", "No hub — app only"],
  required: true,
};
const COUNTRY_FIELD = {
  key: "country",
  label: "Your country",
  type: "select",
  options: ["United Kingdom", "United States", "Other"],
  required: false,
  help: "Regional variants, voltage and radio rules differ by country.",
};
const MATTER_FIELD = {
  key: "matter_required",
  label: "Do you need Matter support?",
  type: "boolean",
  required: false,
  help: "Yes only if Matter is a requirement — otherwise skipped.",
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
    intro: "Only the questions this kind of product needs — ecosystem, hub protocol, and its specific fit checks.",
    fields: [ECOSYSTEM_FIELD, INTEGRATION_FIELD, HUB_FIELD, ...(TYPE_FIELDS[type] ?? []), MATTER_FIELD, COUNTRY_FIELD],
  };
}

const ECOSYSTEM_KEYS = {
  Alexa: "alexa", "Apple Home": "apple-home", "Google Home": "google-home",
  SmartThings: "smartthings", "Home Assistant": "home-assistant",
};
const COUNTRY_KEYS = { "United Kingdom": "GB", "United States": "US" };

export function normalizeProtocol(value) {
  const v = String(value ?? "").toLowerCase();
  if (v.includes("matter")) return "Matter";
  if (v.includes("thread")) return "Thread";
  if (v.includes("zigbee")) return "Zigbee";
  if (v.includes("z-wave") || v.includes("zwave")) return "Z-Wave";
  if (v.includes("wi-fi") || v.includes("wifi") || v.includes("802.11")) return "Wi-Fi";
  if (v.includes("bluetooth")) return "Bluetooth";
  if (v.includes("knx")) return "KNX";
  if (v.includes("ethernet") || v.includes("poe")) return "Ethernet";
  return null;
}

function evidenceText(profile) {
  const specs = (profile.specifications ?? []).map((s) => `${s.label ?? ""}: ${s.value ?? ""}`);
  return [profile.summary, profile.compatibilityNotes, ...(profile.setupRequirements ?? []), ...specs]
    .filter(Boolean).join(" \n ").toLowerCase();
}

const KEYWORD_EVIDENCE = {
  door_type: {
    Deadbolt: ["deadbolt"], "Euro cylinder": ["euro cylinder", "euro-profile", "cylinder"],
    Mortise: ["mortise"], "Lever handle": ["lever"], "Rim lock": ["rim lock", "rim cylinder"],
  },
  heating_system: {
    "Gas boiler": ["boiler", "opentherm", "combi"], HVAC: ["hvac", "24v", "c-wire", "furnace"],
    "Heat pump": ["heat pump"], "Electric underfloor": ["underfloor", "floor heating"],
    "Radiators / TRV": ["radiator", "trv", "thermostatic radiator"],
  },
  power_available: {
    "Mains / wired": ["wired", "mains", "hardwired", "usb-c power", "power adapter", "transformer"],
    "Battery only": ["battery"], PoE: ["poe", "power over ethernet"], Solar: ["solar"],
  },
  storage_preference: {
    Cloud: ["cloud"], "Local (microSD / NVR / hub)": ["microsd", "micro sd", "nvr", "local storage", "hub storage", "homebase"],
  },
  fitting: {
    E27: ["e27"], E14: ["e14"], B22: ["b22"], GU10: ["gu10"],
    "Light strip": ["light strip", "strip light", "led strip"], "Ceiling / panel": ["ceiling", "panel"],
  },
  placement: { Indoor: ["indoor"], Outdoor: ["outdoor", "ip65", "ip66", "ip67", "weatherproof", "weather resistant"] },
  monitoring: {
    "Self-monitoring": ["self-monitoring", "self monitoring", "app alerts"],
    "Professional monitoring": ["professional monitoring", "monitored plan", "monitoring plan"],
  },
  load_type: {
    "Lamp / small appliance": ["a)", "w)", "load", "rating"],
    "Heater / kettle / high load": ["16a", "15a", "13a", "3680", "1800w", "3000w", "max load", "maximum load"],
    "Motor / pump": ["motor", "pump", "inductive"],
  },
};

function feature(key, label, status, mandatory, explanation, detail = "") {
  return { featureKey: key, featureLabel: label, status, isMandatory: mandatory, weight: mandatory ? 2 : 1, explanation, detail, ruleId: `smart-home-v${SMART_HOME_RULES_VERSION}-${key}`, ruleVersion: SMART_HOME_RULES_VERSION };
}

/**
 * Evaluate one Sanity productProfile against user answers.
 * @param {object} profile Sanity productProfile (protocols, ecosystems, countriesAvailable, specifications…)
 * @param {Record<string, unknown>} answers Sanitised workflow answers.
 */
export function evaluateSmartHomeCompatibility(profile, answers = {}) {
  const results = [];
  const protocols = [...new Set((profile.protocols ?? []).map(normalizeProtocol).filter(Boolean))];
  const ecosystems = (profile.ecosystems ?? []).map((e) => String(e).toLowerCase());
  const text = evidenceText(profile);
  const name = profile.title ?? "This product";

  // Ecosystem
  if (answers.ecosystem === "Brand app only") {
    const direct = protocols.some((p) => ["Wi-Fi", "Bluetooth", "Ethernet"].includes(p)) || /\bapp\b/.test(text);
    results.push(direct
      ? feature("ecosystem", "Ecosystem", "compatible", true, "Brand-app control is evidenced for this product.")
      : feature("ecosystem", "Ecosystem", "unknown", true, "Brand-app control is not evidenced in the recorded specs — Unknown."));
  } else if (answers.ecosystem) {
    const wanted = ECOSYSTEM_KEYS[answers.ecosystem];
    if (wanted === "apple-home" && !ecosystems.includes(wanted) && ecosystems.includes("matter") && protocols.includes("Matter")) {
      results.push(feature("ecosystem", "Ecosystem", "conditional", true, "Matter is listed but Apple Home is not: you need an Apple Matter controller and confirmed device-type support."));
    } else if (ecosystems.includes(wanted)) {
      results.push(feature("ecosystem", "Ecosystem", "compatible", true, `${name} lists ${answers.ecosystem} support.`, `Product: ${ecosystems.join(", ")} · You: ${answers.ecosystem}`));
    } else {
      results.push(feature("ecosystem", "Ecosystem", "unknown", true,
        ecosystems.length
          ? `${answers.ecosystem} is not listed for ${name} (listed: ${ecosystems.join(", ")}). Not listed means unverified, not compatible — check the manufacturer's compatibility list.`
          : `No ecosystem support is recorded for ${name}, so ${answers.ecosystem} support is Unknown.`));
    }
  } else {
    results.push(feature("ecosystem", "Ecosystem", "unknown", true, "Tell us your ecosystem so we can check it — blank is Unknown, never assumed."));
  }

  // Hub protocol
  const hub = Array.isArray(answers.hub_protocols) ? answers.hub_protocols : [];
  if (!answers.integration_mode) {
    results.push(feature("protocols", "Hub protocol", "unknown", true, "Tell us how it must integrate so we can check connectivity."));
  } else if (answers.integration_mode === "No hub — app only") {
    if (protocols.some((p) => ["Wi-Fi", "Bluetooth", "Ethernet"].includes(p))) {
      results.push(feature("protocols", "Hub protocol", "compatible", true, `${name} connects directly (${protocols.join(", ")}), so no hub is needed for app control.`));
    } else if (protocols.length) {
      results.push(feature("protocols", "Hub protocol", "conditional", true, `${name} speaks ${protocols.join(", ")} and needs a compatible hub — it will not work app-only.`));
    } else {
      results.push(feature("protocols", "Hub protocol", "unknown", true, `No protocols are recorded for ${name}, so hub need is Unknown.`));
    }
  } else if (hub.length === 0) {
    results.push(feature("protocols", "Hub protocol", "unknown", true, "Tell us your hub protocols so we can check connectivity."));
  } else if (protocols.length === 0) {
    results.push(feature("protocols", "Hub protocol", "unknown", true, `No protocols are recorded for ${name}, so we cannot check it against your hub.`));
  } else {
    const shared = protocols.filter((p) => hub.includes(p));
    if (shared.length) {
      results.push(feature("protocols", "Hub protocol", "compatible", true, `Shared protocol: ${shared.join(", ")}.`, `Product: ${protocols.join(", ")} · You: ${hub.join(", ")}`));
    } else if (answers.integration_mode === "Brand hub / app acceptable") {
      results.push(feature("protocols", "Hub protocol", "conditional", true, `${name} speaks ${protocols.join(", ")} and will not join your hub directly; it needs its brand hub/app path.`));
    } else {
      results.push(feature("protocols", "Hub protocol", "incompatible", true, `${name} speaks ${protocols.join(", ")}; your hub speaks ${hub.join(", ")}. No shared protocol, so they cannot talk directly.`));
    }
  }

  // Type-specific evidence checks
  for (const field of TYPE_FIELDS[profile.productTypeSlug] ?? []) {
    const answer = answers[field.key];
    if (answer === undefined || answer === "") {
      if (field.required) results.push(feature(field.key, field.label, "unknown", true, `Answer "${field.label}" to complete this mandatory fit check.`));
      continue;
    }
    if (field.key === "neutral_wire") {
      const noNeutral = /no neutral|without neutral|neutral not required|no-neutral/.test(text);
      const needsNeutral = /neutral (wire )?(required|needed)|requires? (a )?neutral/.test(text);
      if (answer === "Yes") results.push(feature(field.key, field.label, "compatible", true, "You have a neutral wire, so wiring is not a blocker either way."));
      else if (noNeutral) results.push(feature(field.key, field.label, "conditional", true, `${name} is specified for no-neutral wiring — confirm exact model/load before ordering.`));
      else if (needsNeutral) results.push(feature(field.key, field.label, "incompatible", true, `${name} requires a neutral wire and your box has none.`));
      else results.push(feature(field.key, field.label, "unknown", true, `Neutral-wire requirement is not recorded for ${name} — check the installation specs before buying.`));
      continue;
    }
    if (field.key === "install_confirmed") {
      results.push(answer.startsWith("Yes")
        ? feature(field.key, field.label, "compatible", false, "You have checked installation fit against the specifications.")
        : feature(field.key, field.label, "conditional", false, "Check wiring/panel fit against the specifications (electrician where required) before buying."));
      continue;
    }
    const keywords = KEYWORD_EVIDENCE[field.key]?.[answer] ?? [];
    const hit = keywords.some((k) => text.includes(k));
    results.push(hit
      ? feature(field.key, field.label, "conditional", field.required, `Specifications mention ${answer.toLowerCase()} for ${name}. Confirm the exact variant/fit before ordering — a mention is evidence, not a guaranteed fit.`)
      : feature(field.key, field.label, "unknown", field.required, `${answer} fit is not evidenced in ${name}'s recorded specifications — Unknown, check the manufacturer specs.`));
  }

  // Matter (optional)
  if (answers.matter_required === true) {
    if (protocols.includes("Matter") || ecosystems.includes("matter")) {
      results.push(feature("matter_support", "Matter support", "compatible", true, `${name} lists Matter support.`));
    } else if (/no matter|matter not supported|without matter/.test(text)) {
      results.push(feature("matter_support", "Matter support", "incompatible", true, `${name} does not support Matter, and you require it.`));
    } else {
      results.push(feature("matter_support", "Matter support", "unknown", true, `Matter support is not recorded for ${name} — Unknown, never assumed.`));
    }
  }

  // Country (optional)
  if (answers.country && answers.country !== "Other") {
    const code = COUNTRY_KEYS[answers.country];
    const countries = profile.countriesAvailable ?? [];
    if (countries.includes(code)) results.push(feature("country", "Country / region", "compatible", false, `${name} is recorded as available in ${answers.country}.`));
    else if (countries.length) results.push(feature("country", "Country / region", "conditional", false, `${name} is recorded for ${countries.join(", ")}, not ${answers.country} — check regional variant, voltage and radio rules.`));
    else results.push(feature("country", "Country / region", "unknown", false, `Country availability is not recorded for ${name} — check the exact regional model.`));
  } else if (answers.country === "Other") {
    results.push(feature("country", "Country / region", "unknown", false, "Check the exact regional model, voltage and radio rules for your country."));
  }

  let status = overallStatus(results);
  if (status !== "incompatible" && results.some((r) => r.isMandatory && r.status === "unknown")) status = "unknown";
  const failed = results.filter((r) => r.isMandatory && r.status === "incompatible");
  const summary =
    status === "incompatible" ? `${name} is not compatible with your setup: ${failed.map((r) => r.featureLabel).join(", ")}.`
    : status === "conditional" ? `${name} can work with your setup, with the limitations and checks below.`
    : status === "unknown" ? `We could not fully check ${name} — required information is missing, so it stays Unknown.`
    : `${name} looks compatible with your setup.`;
  const recommendation =
    status === "compatible" ? "Recommended — every mandatory check we could verify passed."
    : status === "conditional" ? "Usable with the limitations below — resolve every Unknown before buying."
    : status === "incompatible" ? "Not recommended for your setup."
    : "We cannot recommend this yet — a mandatory check is Unknown.";
  return {
    overallStatus: status, summary, recommendation,
    featureResults: results,
    fitScore: computeFitScore(results),
    unknownQuestions: results.filter((r) => r.status === "unknown").map((r) => r.explanation),
    evaluatedRuleIds: results.map((r) => r.ruleId),
  };
}
