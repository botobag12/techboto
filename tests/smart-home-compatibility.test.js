import test from "node:test";
import assert from "node:assert/strict";
import {
  SMART_HOME_PRODUCT_TYPES,
  evaluateSmartHomeCompatibility,
  getSmartHomeWorkflow,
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
  assert.equal(evaluateSmartHomeCompatibility({ ...base, specifications: [{ label: "Wiring", value: "No neutral required" }] }, answers).overallStatus, "conditional");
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
