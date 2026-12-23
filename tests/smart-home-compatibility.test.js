import test from "node:test";
import assert from "node:assert/strict";
import {
  SMART_HOME_PRODUCT_TYPES,
  evaluateSmartHomeCompatibility,
  featureRequirementLabel,
  getSmartHomeWorkflow,
  missingCompatibilityAnswers,
  normalizeProtocol,
} from "../src/lib/compatibility/smart-home.js";

const sensor = {
  title: "Window Sensor", productTypeSlug: "smart-sensor",
  protocols: ["Zigbee"], ecosystems: ["alexa"], countriesAvailable: ["GB"],
  specifications: [{ label: "Placement", value: "Indoor" }],
  setupRequirements: ["Compatible hub"], compatibilityNotes: "",
};

test("all 18 product types have a workflow with only relevant fields", () => {
  assert.equal(SMART_HOME_PRODUCT_TYPES.length, 18);
  for (const type of SMART_HOME_PRODUCT_TYPES) {
    const keys = getSmartHomeWorkflow(type).fields.map((f) => f.key);
    assert.ok(keys.includes("ecosystem") && keys.includes("hub_protocols"), type);
  }
  const sensorKeys = getSmartHomeWorkflow("smart-sensor").fields.map((f) => f.key);
  for (const irrelevant of ["door_type", "heating_system", "neutral_wire", "fitting", "power_available"]) {
    assert.ok(!sensorKeys.includes(irrelevant), `sensor must not ask ${irrelevant}`);
  }
  assert.ok(getSmartHomeWorkflow("smart-lock").fields.some((f) => f.key === "door_type"));
  assert.ok(getSmartHomeWorkflow("smart-thermostat").fields.some((f) => f.key === "heating_system"));
});

test("sensor with matching ecosystem and hub protocol is compatible", () => {
  const r = evaluateSmartHomeCompatibility(sensor, { ecosystem: "Alexa", integration_mode: "Must join my hub", hub_protocols: ["Zigbee"] });
  assert.equal(r.overallStatus, "compatible");
});

test("missing answers and missing evidence stay Unknown, never compatible", () => {
  assert.equal(evaluateSmartHomeCompatibility(sensor, {}).overallStatus, "unknown");
  const bare = { ...sensor, protocols: [], ecosystems: [] };
  const r = evaluateSmartHomeCompatibility(bare, { ecosystem: "Alexa", integration_mode: "Must join my hub", hub_protocols: ["Zigbee"] });
  assert.notEqual(r.overallStatus, "compatible");
  assert.ok(r.featureResults.every((f) => f.status === "unknown"));
});

test("no shared protocol is a mandatory failure", () => {
  const r = evaluateSmartHomeCompatibility(sensor, { ecosystem: "Alexa", integration_mode: "Must join my hub", hub_protocols: ["Z-Wave"] });
  assert.equal(r.overallStatus, "incompatible");
});

test("unlisted ecosystem is Unknown, not a false incompatible", () => {
  const r = evaluateSmartHomeCompatibility(sensor, { ecosystem: "Apple Home", hub_protocols: ["Zigbee"] });
  assert.equal(r.featureResults.find((f) => f.featureKey === "ecosystem").status, "unknown");
  assert.notEqual(r.overallStatus, "compatible");
});

test("hub-only product with no hub is conditional; Wi-Fi product needs no hub", () => {
  const r = evaluateSmartHomeCompatibility(sensor, { ecosystem: "Alexa", integration_mode: "Must join my hub", integration_mode: "No hub — app only", hub_protocols: [] });
  assert.equal(r.overallStatus, "conditional");
  const wifi = { ...sensor, protocols: ["Wi-Fi 2.4 GHz"] };
  assert.equal(evaluateSmartHomeCompatibility(wifi, { ecosystem: "Alexa", integration_mode: "Must join my hub", integration_mode: "No hub — app only", hub_protocols: [] }).overallStatus, "compatible");
});

test("neutral wire rules: required + none = incompatible, no-neutral spec = compatible, unrecorded = Unknown", () => {
  const base = { title: "Switch", productTypeSlug: "smart-switch", protocols: ["Wi-Fi"], ecosystems: ["alexa"] };
  const answers = { ecosystem: "Alexa", integration_mode: "Must join my hub", hub_protocols: ["Wi-Fi"], neutral_wire: "No" };
  assert.equal(evaluateSmartHomeCompatibility({ ...base, specifications: [{ label: "Wiring", value: "Neutral wire required" }] }, answers).overallStatus, "incompatible");
  assert.equal(evaluateSmartHomeCompatibility({ ...base, specifications: [{ label: "Wiring", value: "No neutral required" }] }, answers).overallStatus, "compatible");
  assert.equal(evaluateSmartHomeCompatibility({ ...base, specifications: [] }, answers).overallStatus, "unknown");
});

test("protocol normalisation", () => {
  assert.equal(normalizeProtocol("Wi-Fi 2.4 GHz"), "Wi-Fi");
  assert.equal(normalizeProtocol("Zigbee 3.0"), "Zigbee");
  assert.equal(normalizeProtocol("Z-Wave Plus"), "Z-Wave");
  assert.equal(normalizeProtocol("Ethernet / PoE"), "Ethernet");
  assert.equal(normalizeProtocol("345 MHz"), null);
});

import { compareSanityProfiles } from "../src/lib/compare/sanity.js";
test("compare: same type only, missing is Not specified, pick always named", () => {
  const a = { title: "A", slug: "a", productTypeSlug: "smart-sensor", protocols: ["Zigbee"], ecosystems: ["alexa"], verdict: { stance: "recommended" }, specifications: [{ label: "Battery", value: "CR2032" }] };
  const b = { title: "B", slug: "b", productTypeSlug: "smart-sensor", protocols: [], ecosystems: [], verdict: { stance: "neutral" }, specifications: [] };
  const r = compareSanityProfiles([a, b]);
  assert.equal(r.comparable, true);
  assert.equal(r.pick.slug, "a");
  assert.equal(r.rows.find((row) => row.label === "Battery").values[1], null);
  assert.equal(compareSanityProfiles([a, { ...b, productTypeSlug: "smart-lock" }]).comparable, false);
});


import { sanitiseDeviceSpecs } from "../src/lib/compatibility/workflows.js";
import {
  buildCompatibilityHref,
  parseCompatibilitySearchParams,
} from "../src/lib/compatibility/share.js";

const baseAnswers = {
  ecosystem: "Alexa",
  ecosystem_required: false,
  integration_mode: "Must join my hub",
  hub_protocols: ["Zigbee", "Wi-Fi", "Thread", "Matter"],
};

test("ecosystem preference does not force Unknown when hub and fit match", () => {
  const profile = {
    title: "Aqara-like Sensor", brandSlug: "aqara", productTypeSlug: "smart-sensor",
    protocols: ["Zigbee"], ecosystems: [], specifications: [],
  };
  const preference = evaluateSmartHomeCompatibility(profile, {
    ...baseAnswers, ecosystem: "Home Assistant", ecosystem_required: false,
  });
  assert.equal(preference.featureResults.find((f) => f.featureKey === "ecosystem").status, "unknown");
  assert.equal(preference.featureResults.find((f) => f.featureKey === "ecosystem").isMandatory, false);
  assert.equal(preference.overallStatus, "conditional");
  assert.ok(preference.answersUsed.some((a) => a.key === "ecosystem" && a.value === "Home Assistant"));

  const required = evaluateSmartHomeCompatibility(profile, {
    ...baseAnswers, ecosystem: "Home Assistant", ecosystem_required: true,
  });
  assert.equal(required.overallStatus, "unknown");
});

test("changing hub answer changes compatible to incompatible", () => {
  const profile = { ...sensor, ecosystems: ["alexa"] };
  assert.equal(evaluateSmartHomeCompatibility(profile, baseAnswers).overallStatus, "compatible");
  assert.equal(evaluateSmartHomeCompatibility(profile, {
    ...baseAnswers, hub_protocols: ["Z-Wave"],
  }).overallStatus, "incompatible");
});

test("brand hub acceptable and no-hub answers are usable without hub protocols", () => {
  const workflow = getSmartHomeWorkflow("smart-sensor");
  assert.deepEqual(missingCompatibilityAnswers(workflow, {
    ecosystem: "Alexa", ecosystem_required: false,
    integration_mode: "Brand hub / app acceptable",
  }), []);
  assert.deepEqual(missingCompatibilityAnswers(workflow, {
    ecosystem: "Alexa", ecosystem_required: false,
    integration_mode: "Must join my hub",
  }).map((f) => f.key), ["hub_protocols"]);

  const brandPath = evaluateSmartHomeCompatibility(sensor, {
    ecosystem: "Home Assistant", ecosystem_required: false,
    integration_mode: "Brand hub / app acceptable", hub_protocols: [],
    compatibilityNotes: undefined,
  });
  assert.equal(brandPath.overallStatus, "conditional");
});

test("evidence aliases are mapped from structured and explicit text fields", () => {
  const profile = {
    title: "Alias Sensor", brandSlug: "example", productTypeSlug: "smart-sensor",
    protocols: [], ecosystems: ["Amazon Alexa", "HomeKit"],
    compatibilityNotes: "Works with Google Home. Wireless protocol: Zigbee 3.0.",
    specifications: [{ label: "Radio", value: "Thread" }],
  };
  const result = evaluateSmartHomeCompatibility(profile, {
    ...baseAnswers, ecosystem: "Google Home", ecosystem_required: true,
  });
  assert.equal(result.overallStatus, "compatible");
  assert.equal(normalizeProtocol("AbodeRF 433MHz"), "AbodeRF");
  assert.equal(normalizeProtocol("DECT ULE"), "DECT ULE");
});

test("share links preserve new answers and sanitiser keeps them", () => {
  const workflow = getSmartHomeWorkflow("smart-lock");
  const answers = {
    ecosystem: "Apple Home", ecosystem_required: true,
    integration_mode: "Must join my hub", hub_protocols: ["Thread", "Ethernet"],
    hub_brand: "Apple TV / HomePod", door_type: "Deadbolt",
    matter_required: true, country: "United Kingdom",
  };
  const href = buildCompatibilityHref("example-lock", answers);
  const parsed = parseCompatibilitySearchParams(new URLSearchParams(href.split("?")[1]), workflow);
  assert.deepEqual(parsed.deviceSpecs, answers);
  assert.deepEqual(sanitiseDeviceSpecs(answers, workflow), answers);
});

test("representative evidence across all 18 types is not blanket Unknown", () => {
  const typeEvidence = {
    "smart-sensor": [{ placement: "Indoor" }, [{ label: "Placement", value: "Indoor" }]],
    "leak-detector": [{ placement: "Indoor" }, [{ label: "Placement", value: "Indoor" }]],
    "smart-lock": [{ door_type: "Deadbolt" }, [{ label: "Door", value: "Deadbolt" }]],
    "smart-thermostat": [{ heating_system: "Gas boiler" }, [{ label: "Heating", value: "Gas boiler / OpenTherm" }]],
    "security-camera": [{ power_available: "Mains / wired", storage_preference: "Local (microSD / NVR / hub)" }, [{ label: "Power", value: "Mains wired" }, { label: "Storage", value: "microSD local storage" }]],
    "video-doorbell": [{ power_available: "Battery only", storage_preference: "Cloud" }, [{ label: "Power", value: "Battery" }, { label: "Storage", value: "Cloud recording" }]],
    "smart-lighting": [{ fitting: "E27" }, [{ label: "Fitting", value: "E27" }]],
    "smart-bulb": [{ fitting: "GU10" }, [{ label: "Fitting", value: "GU10" }]],
    "smart-switch": [{ neutral_wire: "No" }, [{ label: "Wiring", value: "No neutral required" }]],
    "smart-dimmer": [{ neutral_wire: "Yes" }, [{ label: "Wiring", value: "Neutral wire required" }]],
    "smart-plug": [{ load_type: "Heater / kettle / high load" }, [{ label: "Max load", value: "16A 3680W" }]],
    "smart-hub": [{}, []],
    "smart-controller": [{}, []],
    "home-automation-device": [{ install_confirmed: "Yes — checked against the specs" }, []],
    "smart-appliance": [{}, []],
    "smart-security-accessory": [{}, []],
    "security-system": [{ monitoring: "Self-monitoring" }, [{ label: "Monitoring", value: "Self-monitoring app alerts" }]],
    "energy-monitor": [{ install_confirmed: "Yes — checked against the specs" }, []],
  };
  assert.deepEqual(Object.keys(typeEvidence).sort(), [...SMART_HOME_PRODUCT_TYPES].sort());
  for (const type of SMART_HOME_PRODUCT_TYPES) {
    const [extraAnswers, specifications] = typeEvidence[type];
    const result = evaluateSmartHomeCompatibility({
      title: `Example ${type}`, brandSlug: "example", productTypeSlug: type,
      protocols: ["Zigbee"], ecosystems: ["alexa"], countriesAvailable: ["GB"],
      specifications, setupRequirements: ["Example app"],
    }, { ...baseAnswers, ecosystem_required: true, country: "United Kingdom", ...extraAnswers });
    assert.notEqual(result.overallStatus, "unknown", `${type}: ${JSON.stringify(result.featureResults)}`);
    assert.ok(result.answersUsed.length >= 4, type);
  }
});

test("explicit fit mismatch and missing mandatory evidence remain honest", () => {
  const camera = {
    title: "Wired Camera", brandSlug: "example", productTypeSlug: "security-camera",
    protocols: ["Wi-Fi"], ecosystems: ["alexa"],
    specifications: [{ label: "Power", value: "Constant USB-C power; not a battery camera" }],
  };
  assert.equal(evaluateSmartHomeCompatibility(camera, {
    ...baseAnswers, power_available: "Battery only",
  }).overallStatus, "incompatible");

  const lock = {
    title: "Mystery Lock", brandSlug: "example", productTypeSlug: "smart-lock",
    protocols: ["Zigbee"], ecosystems: ["alexa"], specifications: [],
  };
  assert.equal(evaluateSmartHomeCompatibility(lock, {
    ...baseAnswers, door_type: "Mortise",
  }).overallStatus, "unknown");
});


test("ecosystem requirement label follows must-work answer", () => {
  const staleMandatory = { featureKey: "ecosystem", isMandatory: true };
  assert.equal(featureRequirementLabel(staleMandatory, [{ key: "ecosystem_required", value: "No" }]), "Preference");
  assert.equal(featureRequirementLabel({ featureKey: "ecosystem", isMandatory: false }, [{ key: "ecosystem_required", value: "Yes" }]), "Mandatory");
  assert.equal(featureRequirementLabel({ featureKey: "hub", isMandatory: false }, []), "Optional");
});
