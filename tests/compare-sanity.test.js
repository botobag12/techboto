import test from "node:test";
import assert from "node:assert/strict";
import {
  canonicalFeatureKey,
  compareSanityProfiles,
  extractCompareFeatures,
} from "../src/lib/compare/sanity.js";
import { priceIndicatorFor, rankProductPrices } from "../src/lib/compare/pricing.js";
import { compareProducts } from "../src/lib/compare/engine.js";

const profile = (overrides) => ({
  title: "Product",
  slug: "product",
  brandSlug: "aqara",
  productTypeSlug: "smart-lock",
  protocols: [],
  ecosystems: [],
  countriesAvailable: [],
  specifications: [],
  setupRequirements: ["Aqara Home app"],
  compatibilityNotes: "",
  strengths: ["Recorded strength"],
  considerations: ["Recorded consideration"],
  verdict: { stance: "recommended-with-conditions", headline: "Our pick, with checks" },
  ...overrides,
});

test("specification label aliases canonicalise instead of manufacturing Not specified", () => {
  assert.equal(canonicalFeatureKey("Battery"), canonicalFeatureKey("Lock battery"));
  assert.equal(canonicalFeatureKey("Connectivity"), canonicalFeatureKey("Wireless protocols"));
  assert.equal(canonicalFeatureKey("Weather resistance"), canonicalFeatureKey("IP rating"));
  assert.equal(canonicalFeatureKey("Load rating"), canonicalFeatureKey("Maximum load"));
  assert.equal(canonicalFeatureKey("Ecosystem compatibility"), canonicalFeatureKey("Third-party compatibility"));
});

test("Aqara lock comparison uses available features, leaders, unspecified list and price row", () => {
  const u100 = profile({
    title: "Aqara Smart Lock U100", slug: "aqara-smart-lock-u100",
    protocols: ["Zigbee", "Bluetooth", "NFC", "Matter"],
    ecosystems: ["matter", "apple-home", "alexa", "google-home"],
    specifications: [
      { label: "Unlock methods", value: "Fingerprint, keypad codes, Apple Home Key, NFC, app, mechanical key" },
      { label: "Battery", value: "4 x AA; up to 8 months" },
      { label: "Door requirements", value: "60 or 70 mm backset; 35-55 mm door" },
      { label: "Protection rating", value: "IP65 (outer panel)" },
    ],
    compatibilityNotes: "An Aqara Zigbee hub is required for Matter. SmartThings support is Unknown.",
  });
  const u200 = profile({
    title: "Aqara Smart Lock U200", slug: "aqara-smart-lock-u200",
    protocols: ["Thread", "Bluetooth", "NFC", "Matter"],
    ecosystems: ["matter", "apple-home", "alexa", "google-home", "smartthings"],
    specifications: [
      { label: "Unlock methods", value: "Fingerprint, PIN codes, NFC, Apple Home Key, app, mechanical key" },
      { label: "Lock battery", value: "Rechargeable Li-ion or 4 x AA; up to 6 months" },
      { label: "Keypad rating", value: "IPX5" },
      { label: "Keypad power", value: "4 x AAA or wired input" },
    ],
  });
  const result = compareSanityProfiles([u100, u200]);
  assert.equal(result.comparable, true);
  const battery = result.rows.find((row) => row.key === "battery");
  assert.ok(battery.values.every(Boolean), "Battery and Lock battery compare as one feature");
  const weather = result.rows.find((row) => row.key === "weather-rating");
  assert.deepEqual(weather.leaderSlugs, ["aqara-smart-lock-u100"]);
  assert.ok(!result.rows.find((row) => row.key === "ecosystems").values[0].includes("SmartThings"));
  assert.equal(result.rows[0].label, "Price indicator");
  assert.deepEqual(result.rows[0].values, ["Not specified", "Not specified"]);
  assert.ok(result.summary.availableFeatures >= 12);
  assert.ok(result.summary.unspecifiedBySlug[1].labels.includes("Door fit"));
  assert.ok(result.keyDifferences.some((row) => row.key === "protocols"));
  assert.ok(result.pickReasons.length > 0);
});

test("catalogue enrichment fills structured specs and relative price indicator without exact prices", () => {
  const a = profile({ title: "Switch A", slug: "switch-a", productTypeSlug: "smart-switch", specifications: [{ label: "Wiring", value: "Neutral optional" }] });
  const b = profile({ title: "Switch B", slug: "switch-b", productTypeSlug: "smart-switch", specifications: [{ label: "Neutral wire", value: "Neutral required" }] });
  const ranking = rankProductPrices([
    { productId: "a", amount: 10, currency: "GBP" },
    { productId: "b", amount: 20, currency: "GBP" },
  ]);
  const enrichmentBySlug = new Map([
    ["switch-a", {
      catalogue: { slug: "switch-a", price_position: "cheaper", brands: { name: "Aqara", slug: "aqara" } },
      catalogueSpecs: [{ label: "Maximum load", value: "8 A" }],
      priceIndicator: priceIndicatorFor({ pricePosition: "cheaper", rankingEntry: ranking.entries[0], rankingStatus: ranking.status }),
    }],
    ["switch-b", {
      catalogue: { slug: "switch-b", price_position: "more_expensive", brands: { name: "Aqara", slug: "aqara" } },
      catalogueSpecs: [{ label: "Load rating", value: "16 A" }],
      priceIndicator: priceIndicatorFor({ pricePosition: "more_expensive", rankingEntry: ranking.entries[1], rankingStatus: ranking.status }),
    }],
  ]);
  const result = compareSanityProfiles([a, b], { enrichmentBySlug });
  assert.ok(result.rows.find((row) => row.key === "wiring").values.every(Boolean));
  assert.deepEqual(result.rows.find((row) => row.key === "maximum-load").leaderSlugs, ["switch-b"]);
  assert.match(result.priceIndicators[0].label, /Lower priced.*Cheapest here/);
  assert.deepEqual(result.rows[0].leaderSlugs, ["switch-a"]);
  assert.ok(!JSON.stringify(result.priceIndicators).match(/\b10\b|\b20\b|GBP/));
});

test("price indicator is honest when only a band, one record, or nothing is known", () => {
  assert.equal(priceIndicatorFor({ pricePosition: "similar" }).label, "Similarly priced to similar products");
  assert.equal(priceIndicatorFor({ pricePosition: "unavailable" }).label, "Not specified");
  assert.equal(priceIndicatorFor().label, "Not specified");
  const single = rankProductPrices([{ productId: "a", amount: 5, currency: "USD" }, { productId: "b", amount: null, currency: null }]);
  assert.equal(
    priceIndicatorFor({ rankingEntry: single.entries[0], rankingStatus: single.status }).label,
    "Price recorded · relative position not specified",
  );
});

test("representative camera, sensor, bulb and hub evidence produces leaders and partial rows", () => {
  const cameraA = profile({ title: "Camera A", slug: "camera-a", productTypeSlug: "security-camera", protocols: ["Wi-Fi"], specifications: [{ label: "Resolution", value: "4MP 2688 x 1520" }, { label: "Field of view", value: "133°" }, { label: "Weather rating", value: "IP65" }] });
  const cameraB = profile({ title: "Camera B", slug: "camera-b", productTypeSlug: "security-camera", protocols: ["Wi-Fi"], specifications: [{ label: "Video resolution", value: "2MP 1920 x 1080" }, { label: "FOV", value: "110 degrees" }, { label: "IP rating", value: "IP54" }] });
  const cameras = compareSanityProfiles([cameraA, cameraB]);
  assert.deepEqual(cameras.rows.find((r) => r.key === "resolution").leaderSlugs, ["camera-a"]);
  assert.deepEqual(cameras.rows.find((r) => r.key === "field-of-view").leaderSlugs, ["camera-a"]);

  const sparseSensor = profile({ title: "Sparse Sensor", slug: "sparse-sensor", productTypeSlug: "smart-sensor", protocols: ["Thread", "Matter"], specifications: null, setupRequirements: ["Thread border router", "CR123A battery (included)"] });
  const detailedSensor = profile({ title: "Detailed Sensor", slug: "detailed-sensor", productTypeSlug: "smart-sensor", protocols: ["Thread", "Matter"], specifications: [{ label: "Battery", value: "2 x CR2450; up to 2 years" }, { label: "Detection range", value: "Up to 7 m" }] });
  const sensors = compareSanityProfiles([sparseSensor, detailedSensor]);
  assert.ok(sensors.rows.find((r) => r.key === "battery").values[0].includes("CR123A"));
  assert.equal(sensors.rows.find((r) => r.key === "detection-range").status, "partial");
  assert.ok(sensors.summary.unspecifiedBySlug[0].labels.includes("Detection range"));

  const bulbA = profile({ title: "Bulb A", slug: "bulb-a", productTypeSlug: "smart-lighting", specifications: [{ label: "Fitting", value: "E27" }, { label: "Brightness", value: "1100 lm" }, { label: "Colour temperature", value: "2000-9000K" }] });
  const bulbB = profile({ title: "Bulb B", slug: "bulb-b", productTypeSlug: "smart-lighting", specifications: [{ label: "Base", value: "B22" }, { label: "Light output", value: "800 lumens" }, { label: "CCT", value: "2700-6500K" }] });
  const bulbs = compareSanityProfiles([bulbA, bulbB]);
  assert.ok(bulbs.rows.find((r) => r.key === "fitting").values.every(Boolean));
  assert.deepEqual(bulbs.rows.find((r) => r.key === "brightness").leaderSlugs, ["bulb-a"]);

  const hubA = profile({ title: "Hub A", slug: "hub-a", productTypeSlug: "smart-hub", protocols: ["Zigbee", "Thread", "Wi-Fi", "Matter"], specifications: null });
  const hubB = profile({ title: "Hub B", slug: "hub-b", productTypeSlug: "smart-hub", protocols: ["Zigbee", "Thread", "Wi-Fi", "Bluetooth", "Matter"], specifications: [{ label: "Supported devices", value: "Up to 20 Zigbee and 20 Thread devices" }] });
  const hubs = compareSanityProfiles([hubA, hubB]);
  assert.equal(hubs.rows.find((r) => r.key === "supported-devices").status, "partial");
  assert.ok(hubs.summary.availableFeatures >= 8, "editorial/setup evidence still compares when specs are sparse");
});

test("extracted features never invent a price or missing specification", () => {
  const features = extractCompareFeatures(profile({ specifications: [] }));
  assert.ok(!features.has("price-indicator"));
  assert.ok(!features.has("battery"));
});

test("catalogue engine highlights one-sided available features and summarises unspecified", () => {
  const products = [
    { id: "a", name: "A", category_id: "c", product_type_id: "t" },
    { id: "b", name: "B", category_id: "c", product_type_id: "t" },
  ];
  const definitions = [
    { id: "d1", key: "resolution", label: "Resolution", area: "Camera", data_type: "number", unit: "MP", is_comparable: true, is_key_spec: true, higher_is_better: true, display_order: 1 },
    { id: "d2", key: "storage", label: "Storage", area: "Camera", data_type: "text", is_comparable: true, is_key_spec: false, display_order: 2 },
    { id: "d3", key: "warranty", label: "Warranty", area: "Ownership", data_type: "text", is_comparable: true, is_key_spec: false, display_order: 3 },
  ];
  const specsByProduct = new Map([
    ["a", [
      { spec_definition_id: "d1", value_number: 4 },
      { spec_definition_id: "d2", value_text: "microSD" },
    ]],
    ["b", [{ spec_definition_id: "d1", value_number: 2 }]],
  ]);
  const result = compareProducts({
    products,
    productTypes: new Map([["t", { id: "t", name: "Camera" }]]),
    categories: new Map([["c", { id: "c", name: "Smart Home" }]]),
    definitions,
    specsByProduct,
  });
  assert.deepEqual(result.availableDifferences.map((r) => r.definition.key), ["resolution", "storage"]);
  assert.equal(result.summary.availableFeatures, 2);
  assert.equal(result.summary.partiallySpecified, 1);
  assert.equal(result.summary.unspecifiedFeatures, 1);
  assert.ok(result.summary.unspecifiedByProduct[1].labels.includes("Storage"));
  assert.equal(result.areas[0].rows.at(-1).definition.key, "storage");
});
