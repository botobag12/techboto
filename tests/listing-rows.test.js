import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildBrandListingRows,
  buildProductListingRows,
} from "../src/lib/directory/listing-rows.js";
import {
  applyListingFilters,
  parseListingFilters,
} from "../src/lib/directory/listing-filters.js";

const productDirectory = {
  detailed: [
    {
      slug: "aqara-hub-m3",
      name: "Aqara Hub M3",
      brandSlug: "aqara",
      brandName: "Aqara",
      typeSlug: null,
      source: "catalogue",
      product: {
        id: "p1",
        slug: "aqara-hub-m3",
        name: "Aqara Hub M3",
        model: "HM-G01D",
        tagline: "Matter hub.",
        category_id: "c1",
        product_type_id: "t1",
        price_position: "similar",
        exact_price: 129,
        verification_status: "verified",
        brands: { name: "Aqara", slug: "aqara", internal_notes: "secret" },
        primary_media: {
          storage_path: "products/aqara-hub-m3/main.jpg",
          alt_text: "Aqara Hub M3",
          commercial_use_allowed: true,
          licence_evidence_url: "https://example.invalid/evidence",
        },
      },
      profile: {
        modelNumber: "HM-G01D",
        summary: "We recommend it.",
        seoTitle: "Aqara Hub M3 | TechBoto",
        verdict: { headline: "We recommend the Hub M3", body: "long" },
        featuredImage: { asset: { _ref: "image-x" } },
        featuredImageProvenance: { isAiGenerated: false },
        verificationStatus: "verified",
        protocols: ["Matter"],
        ecosystems: ["Apple Home"],
        countriesAvailable: ["GB", "US"],
        targetMarkets: ["UK"],
        internalNotes: "secret",
      },
    },
    {
      slug: "hive-thermostat",
      name: "Hive Thermostat",
      brandSlug: "hive",
      brandName: "",
      typeSlug: "smart-thermostat",
      source: "sanity",
      product: null,
      profile: {
        modelNumber: null,
        summary: "Heating control.",
        protocols: ["Zigbee"],
        ecosystems: ["Alexa"],
        countriesAvailable: ["GB"],
      },
    },
  ],
  basic: [
    {
      entityType: "product",
      slug: "level-lock-plus",
      name: "Level Lock+",
      brandName: "Level",
      brandSlug: "level",
      model: null,
      summary: "Smart lock.",
      productTypeSlug: "smart-lock",
      ecosystems: ["Apple Home"],
      countries: ["US"],
      href: "/products/basic/level-lock-plus",
      sources: [{ url: "https://example.invalid" }],
    },
  ],
};

test("product rows keep facets, card fields and brand options", () => {
  const { rows, brandOptions } = buildProductListingRows({
    brands: [{ slug: "aqara", name: "Aqara" }],
    directory: productDirectory,
    facetSpecs: new Map([
      ["p1", [{ key: "protocols", value_json: ["Matter", "Thread"] }]],
    ]),
    typeSlugById: new Map([["t1", "smart-hub"]]),
  });
  assert.equal(rows.length, 3);
  assert.deepEqual(brandOptions, [
    ["aqara", "Aqara"],
    ["hive", "hive"],
    ["level", "Level"],
  ]);
  const hub = rows.find((r) => r.slug === "aqara-hub-m3");
  assert.equal(hub.typeSlug, "smart-hub");
  assert.deepEqual(hub.protocols, ["Matter", "Thread"]);
  assert.equal(hub.pricePosition, "similar");
  assert.equal(hub.product.primary_media.storage_path, "products/aqara-hub-m3/main.jpg");
  assert.equal(hub.profile.verdict.headline, "We recommend the Hub M3");
  const basic = rows.find((r) => r.slug === "level-lock-plus");
  assert.equal(basic.kind, "basic");
  assert.equal(basic.listing.href, "/products/basic/level-lock-plus");
});

test("product rows are serialisable with no exact price or backend fields", () => {
  const { rows } = buildProductListingRows({
    brands: [],
    directory: productDirectory,
  });
  const json = JSON.stringify(rows);
  assert.equal(json.includes("exact_price"), false);
  assert.equal(json.includes("targetMarkets"), false);
  assert.equal(json.includes("internalNotes"), false);
  assert.equal(json.includes("licence_evidence_url"), false);
  assert.deepEqual(JSON.parse(json), rows);
});

test("product rows filter and paginate through shared listing filters", () => {
  const { rows, brandOptions } = buildProductListingRows({
    brands: [{ slug: "aqara", name: "Aqara" }],
    directory: productDirectory,
    facetSpecs: new Map([
      ["p1", [{ key: "protocols", value_json: ["Matter"] }]],
    ]),
    typeSlugById: new Map([["t1", "smart-hub"]]),
  });
  const options = {
    typeSlugs: ["smart-hub", "smart-thermostat", "smart-lock"],
    brandSlugs: brandOptions.map(([slug]) => slug),
  };
  const matter = applyListingFilters(
    rows,
    parseListingFilters({ protocol: "matter" }, options),
  );
  assert.deepEqual(matter.items.map((r) => r.slug), ["aqara-hub-m3"]);
  const page = applyListingFilters(
    rows,
    parseListingFilters({ perPage: "2", page: "9" }, options),
  );
  assert.equal(page.total, 3);
  assert.equal(page.page, 2);
  assert.equal(page.items.length, 1);
  const unknownBrand = parseListingFilters({ brand: "nope" }, options);
  assert.equal(unknownBrand.brand, "");
});

test("brand rows carry product counts and trimmed card fields", () => {
  const { rows } = buildBrandListingRows({
    directory: {
      detailed: [
        {
          id: "b1",
          slug: "aqara",
          name: "Aqara",
          description: "Smart home brand.",
          country_of_origin: "China",
          ecosystems: ["Apple Home"],
          countries: ["GB", "US"],
          logo_media: {
            storage_path: "brands/aqara/logo.png",
            media_type: "logo",
            commercial_use_allowed: true,
          },
          sanityLogo: null,
          history: "long history",
        },
      ],
      basic: [
        {
          entityType: "brand",
          slug: "level",
          name: "Level",
          summary: "Locks.",
          ecosystems: [],
          countries: ["US"],
          href: "/brands/basic/level",
        },
      ],
    },
    productDirectory,
  });
  const aqara = rows.find((r) => r.slug === "aqara");
  assert.equal(aqara.productCount, 1);
  assert.equal(aqara.brand.logo_media.storage_path, "brands/aqara/logo.png");
  assert.equal(JSON.stringify(rows).includes("long history"), false);
  const level = rows.find((r) => r.slug === "level");
  assert.equal(level.productCount, 1);
  assert.equal(level.listing.href, "/brands/basic/level");
  const sorted = applyListingFilters(
    rows,
    parseListingFilters({ sort: "products-desc" }),
  );
  assert.equal(sorted.total, 2);
});
