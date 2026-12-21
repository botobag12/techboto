import test from "node:test";
import assert from "node:assert/strict";
import {
  fetchDiscoveryJson,
  openProductsFactsUrl,
  parseHomeAssistantManifest,
  parseMatterDclRecord,
  parseOpenProductsFacts,
  parseZigbee2MqttDevice,
  parseWikidataSearch,
  wikidataSearchUrl,
} from "../src/lib/directory/adapters.js";

const NOW = new Date("2026-12-21T00:00:00Z");

test("wikidata adapter: search URL and parse to staging candidate", () => {
  const url = new URL(wikidataSearchUrl("Aqara", 5));
  assert.equal(url.hostname, "www.wikidata.org");
  assert.equal(url.searchParams.get("action"), "wbsearchentities");

  const [result] = parseWikidataSearch(
    { search: [{ id: "Q1", label: "Example Brand", description: "Maker" }] },
    NOW,
  );
  assert.equal(result.candidate.entityType, "brand");
  assert.equal(result.candidate.tier, "staging");
  assert.deepEqual(result.candidate.externalIds, [
    { system: "wikidata", value: "Q1" },
  ]);
  assert.equal(result.candidate.sources[0].official, false);
});

test("open products facts: barcode identity hint only", () => {
  assert.match(openProductsFactsUrl("12345678"), /\/api\/v2\/product\/12345678\.json$/);
  assert.throws(() => openProductsFactsUrl("abc"), /invalid barcode/);
  const [result] = parseOpenProductsFacts(
    {
      product: {
        product_name: "Example Plug",
        brands: "Example, Other",
        code: "12345678",
        countries_tags: ["en:gb"],
      },
    },
    NOW,
  );
  assert.equal(result.candidate.brandName, "Example");
  assert.deepEqual(result.candidate.countries, ["GB"]);
  assert.equal(result.candidate.indexable, false);
});

test("home assistant manifest: brand hint, no logo import", () => {
  const [result] = parseHomeAssistantManifest(
    {
      domain: "example",
      name: "Example",
      documentation: "https://www.home-assistant.io/integrations/example",
    },
    NOW,
  );
  assert.deepEqual(result.candidate.ecosystems, ["home-assistant"]);
  assert.equal(JSON.stringify(result.candidate).includes("logo"), false);
});

test("matter dcl: certification provenance, not a verdict", () => {
  const [result] = parseMatterDclRecord(
    {
      vendorName: "Example",
      productName: "Example Lock",
      partNumber: "EX-L1",
      vendorId: 1,
      productId: 2,
      certificateId: "CSA-EXAMPLE",
      sourceUrl: "https://example.com/cert",
    },
    NOW,
  );
  assert.equal(result.candidate.sources[0].official, true);
  assert.deepEqual(result.candidate.ecosystems, ["matter"]);
  assert.equal("compatibility" in result.candidate, false);
});

test("fetch guard: disabled source and non-allowlisted host fail closed", async () => {
  await assert.rejects(
    fetchDiscoveryJson({
      sourceId: "wikidata",
      url: wikidataSearchUrl("x"),
      enabledRaw: "",
      fetchImpl: async () => ({ ok: true, json: async () => ({}) }),
    }),
    /not enabled/,
  );
  await assert.rejects(
    fetchDiscoveryJson({
      sourceId: "wikidata",
      url: "https://evil.example.com/data.json",
      enabledRaw: "wikidata",
      fetchImpl: async () => ({ ok: true, json: async () => ({}) }),
    }),
    /not allowlisted/,
  );
});

test("fetch guard: 429 is a hard stop with provider_rate_limit_stop", async () => {
  await assert.rejects(
    fetchDiscoveryJson({
      sourceId: "wikidata",
      url: wikidataSearchUrl("x"),
      enabledRaw: "wikidata",
      fetchImpl: async () => ({
        ok: false,
        status: 429,
        headers: { get: () => "60" },
        json: async () => ({}),
      }),
    }),
    (error) => error.code === "provider_rate_limit_stop" && error.retryAfter === "60",
  );
});

test("zigbee2mqtt adapter: identity hint only, staging tier", () => {
  const [result] = parseZigbee2MqttDevice(
    { vendor: "Aqara", model: "RTCGQ11LM", description: "Mi motion sensor", zigbeeModel: "lumi.sensor_motion.aq2" },
    NOW,
  );
  assert.equal(result.candidate.brandName, "Aqara");
  assert.equal(result.candidate.tier, "staging");
  assert.equal(result.candidate.sources[0].official, false);
  assert.deepEqual(result.candidate.externalIds, [
    { system: "zigbee-model", value: "lumi.sensor_motion.aq2" },
  ]);
});
