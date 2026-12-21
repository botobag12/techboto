import { test } from "node:test";
import assert from "node:assert/strict";
import {
  activeFilterCount,
  applyListingFilters,
  buildListingHref,
  facetsFromSpecs,
  matchesListingFilters,
  parseListingFilters,
} from "../src/lib/directory/listing-filters.js";

const rows = [
  {
    name: "Aqara Hub M3", slug: "aqara-hub-m3", tier: "detailed",
    brandSlug: "aqara", brandName: "Aqara", typeSlug: "smart-hub",
    protocols: ["Matter", "Thread", "Zigbee"], ecosystems: ["Apple Home", "Alexa"],
    pricePosition: "similar", countries: [], searchText: "Aqara Hub M3 matter hub",
    sortName: "Aqara Hub M3", productCount: 0,
  },
  {
    name: "Hive Thermostat", slug: "hive-thermostat", tier: "basic",
    brandSlug: "hive", brandName: "Hive", typeSlug: "smart-thermostat",
    protocols: [], ecosystems: ["Alexa", "Google Home"],
    pricePosition: null, countries: ["GB"], searchText: "Hive Thermostat heating",
    sortName: "Hive Thermostat", productCount: 0,
  },
  {
    name: "Level Lock+", slug: "level-lock-plus", tier: "basic",
    brandSlug: "level", brandName: "Level", typeSlug: "smart-lock",
    protocols: ["Matter", "Thread"], ecosystems: ["Apple Home"],
    pricePosition: null, countries: ["US"], searchText: "Level Lock+ smart lock",
    sortName: "Level Lock+", productCount: 0,
  },
];

test("parse drops unknown filter values and clamps page size", () => {
  const f = parseListingFilters(
    { protocol: "matter", ecosystem: "bogus", price: "cheaper", page: "2", perPage: "500" },
    { typeSlugs: ["smart-hub"] },
  );
  assert.equal(f.protocol, "matter");
  assert.equal(f.ecosystem, "");
  assert.equal(f.price, "cheaper");
  assert.equal(f.page, 2);
  assert.equal(f.perPage, 48);
  assert.equal(parseListingFilters({ type: "nope" }, { typeSlugs: ["smart-hub"] }).type, "");
});

test("protocol filter matches verified facets only, unknown excluded", () => {
  const f = parseListingFilters({ protocol: "matter" });
  const result = applyListingFilters(rows, f);
  assert.deepEqual(result.items.map((r) => r.slug), ["aqara-hub-m3", "level-lock-plus"]);
});

test("ecosystem, tier, availability and price filters combine", () => {
  assert.equal(applyListingFilters(rows, parseListingFilters({ ecosystem: "apple-home" })).total, 2);
  assert.equal(applyListingFilters(rows, parseListingFilters({ tier: "basic" })).total, 2);
  assert.equal(applyListingFilters(rows, parseListingFilters({ availability: "uk" })).total, 1);
  assert.equal(applyListingFilters(rows, parseListingFilters({ availability: "us" })).total, 1);
  assert.equal(applyListingFilters(rows, parseListingFilters({ availability: "international" })).total, 0);
  assert.equal(applyListingFilters(rows, parseListingFilters({ price: "similar" })).total, 1);
  assert.equal(
    applyListingFilters(rows, parseListingFilters({ ecosystem: "alexa", tier: "basic" })).total,
    1,
  );
});

test("search matches every word across name brand and summary", () => {
  const f = parseListingFilters({ q: "hive heating" });
  assert.equal(applyListingFilters(rows, f).total, 1);
  assert.equal(matchesListingFilters(rows[0], parseListingFilters({ q: "aqara lock" })), false);
});

test("sort and pagination clamp page to range", () => {
  const f = parseListingFilters({ sort: "name-desc", page: "9", perPage: "2" });
  const result = applyListingFilters(rows, f);
  assert.equal(result.total, 3);
  assert.equal(result.totalPages, 2);
  assert.equal(result.page, 2);
  assert.equal(result.items.length, 1);
});

test("shareable href omits defaults and clears filters", () => {
  const f = parseListingFilters({ protocol: "zigbee", page: "2" });
  assert.equal(buildListingHref("/products", f), "/products?protocol=zigbee&page=2");
  assert.equal(buildListingHref("/products", f, { protocol: "", page: 1 }), "/products");
  assert.equal(activeFilterCount(f), 1);
});

test("facetsFromSpecs reads protocols, matter flag and platforms", () => {
  const facets = facetsFromSpecs([
    { key: "protocols", value_json: ["Zigbee", "Wi-Fi"] },
    { key: "matter_support", value_boolean: true },
    { key: "voice_assistants", value_text: "Alexa, Google Assistant" },
    { key: "smart_home_platforms", value_json: ["Apple Home"] },
    { key: "hub_required", value_boolean: true },
  ]);
  assert.deepEqual(facets.protocols, ["Zigbee", "Wi-Fi", "Matter"]);
  assert.deepEqual(facets.ecosystems, ["Alexa", "Google Assistant", "Apple Home"]);
});
