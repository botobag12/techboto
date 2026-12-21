import test from "node:test";
import assert from "node:assert/strict";
import brandProfile from "../src/sanity/schemas/brandProfile.js";
import productProfile from "../src/sanity/schemas/productProfile.js";
import smartHomeCategory from "../src/sanity/schemas/smartHomeCategory.js";
import {
  LISTING_TIERS,
  TARGET_MARKETS,
  VERDICT_STANCES,
  VERIFICATION_STATUSES,
  WORKFLOW_STATUSES,
  validateSlugList,
  validateStringList,
  validateTargetMarkets,
} from "../src/sanity/schemas/directoryFields.js";

const TYPES = [brandProfile, productProfile, smartHomeCategory];

/**
 * Field map for one document type, asserting no duplicate names.
 * @param {object} type
 * @returns {Map<string, object>}
 */
function fieldsByName(type) {
  const names = type.fields.map((field) => field.name);
  assert.equal(new Set(names).size, names.length, `${type.name} duplicate fields`);
  return new Map(type.fields.map((field) => [field.name, field]));
}

/**
 * Record which Sanity validation rules a field declares, via a
 * chainable mock rule builder. Used to prove backward
 * compatibility: no field added after the first detailed profiles
 * may be required, or existing published documents would become
 * invalid in Studio.
 * @param {object} field
 * @returns {string[]}
 */
function declaredRules(field) {
  if (typeof field.validation !== "function") return [];
  const calls = [];
  const rule = new Proxy(
    {},
    {
      get: (_target, prop) => () => {
        calls.push(String(prop));
        return rule;
      },
    },
  );
  field.validation(rule);
  return calls;
}

const LEGACY_REQUIRED = {
  brandProfile: ["title", "slug", "summary", "sources", "lastVerifiedAt"],
  productProfile: [
    "title",
    "slug",
    "brandSlug",
    "productTypeSlug",
    "summary",
    "sources",
    "lastVerifiedAt",
  ],
  smartHomeCategory: ["title", "slug", "summary", "sources", "lastVerifiedAt"],
};

test("schemas: deep editorial fields on brand, product and category", () => {
  const shared = [
    "title", "slug", "summary", "body", "ecosystems", "aliases",
    "verdict", "strengths", "considerations", "faqs",
    "supportAndWarranty", "featuredImage", "featuredImageProvenance",
    "relatedBrandSlugs", "relatedProductSlugs", "relatedCategorySlugs",
    "relatedGuideSlugs", "seoTitle", "seoDescription",
    "verificationStatus", "lastVerifiedAt", "sources",
    "workflowStatus", "listingTier", "targetMarkets", "internalNotes",
  ];
  for (const type of TYPES) {
    const fields = fieldsByName(type);
    for (const name of shared) {
      assert.ok(fields.has(name), `${type.name} missing ${name}`);
    }
    // Every field group must be declared on the type.
    const groupNames = new Set(type.groups.map((group) => group.name));
    for (const field of type.fields) {
      if (field.group) {
        assert.ok(groupNames.has(field.group), `${type.name}.${field.name} group`);
      }
    }
    // Nested editorial blocks carry their structured subfields.
    assert.deepEqual(
      fields.get("verdict").fields.map((f) => f.name),
      ["stance", "headline", "summary", "recommendation", "bestFor", "notFor"],
    );
    assert.deepEqual(
      fields.get("faqs").of[0].fields.map((f) => f.name),
      ["question", "answer"],
    );
    assert.deepEqual(
      fields.get("featuredImage").fields.map((f) => f.name),
      ["alt", "caption"],
    );
    const provenance = fields
      .get("featuredImageProvenance")
      .fields.map((f) => f.name);
    for (const name of [
      "sourceName", "sourceUrl", "licence", "attributionRequired",
      "attributionText", "commercialUseAllowed", "licenceEvidenceUrl",
      "permissionReference", "isAiGenerated", "licenceVerifiedAt",
    ]) {
      assert.ok(provenance.includes(name), `${type.name} provenance ${name}`);
    }
  }
});

test("schemas: structured identity and support/warranty per type", () => {
  const brand = fieldsByName(brandProfile);
  for (const name of [
    "legalName", "parentCompanyName", "parentBrandSlug", "brandType",
    "foundationYear", "headquarters", "headquartersCountry",
    "countryOfOrigin", "countriesServed", "officialWebsiteUrl",
    "supportUrl", "productTypeSlugs", "history", "logo", "logoProvenance",
  ]) {
    assert.ok(brand.has(name), `brandProfile missing ${name}`);
  }
  assert.deepEqual(brand.get("logo").fields.map((f) => f.name), ["alt", "caption"]);
  assert.ok(
    brand.get("supportAndWarranty").fields.some((f) => f.name === "warrantyYears"),
  );

  const product = fieldsByName(productProfile);
  for (const name of [
    "brandSlug", "productTypeSlug", "modelNumber",
    "manufacturerPartNumber", "gtin", "productLine", "generation",
    "releaseYear", "countriesAvailable", "regionalVariants",
    "protocols", "compatibilityNotes", "setupRequirements",
    "alternativeProductSlugs",
  ]) {
    assert.ok(product.has(name), `productProfile missing ${name}`);
  }
  assert.ok(
    product.get("supportAndWarranty").fields.some((f) => f.name === "warrantyYears"),
  );
  // Product photos stay in Supabase media: no Sanity product photo
  // or logo field that could override structured media provenance.
  assert.equal(product.has("logo"), false);

  const category = fieldsByName(smartHomeCategory);
  for (const name of [
    "parentSlug", "sortOrder", "productTypeSlugs", "iconName", "buyingChecks",
  ]) {
    assert.ok(category.has(name), `smartHomeCategory missing ${name}`);
  }
  const categorySupport = category.get("supportAndWarranty").fields.map((f) => f.name);
  assert.ok(categorySupport.includes("warrantyChecks"));
  assert.equal(categorySupport.includes("warrantyYears"), false);
});

test("schemas: backward compatible — only legacy fields are required", () => {
  for (const type of TYPES) {
    const required = type.fields
      .filter((field) => declaredRules(field).includes("required"))
      .map((field) => field.name)
      .sort();
    assert.deepEqual(required, [...LEGACY_REQUIRED[type.name]].sort(), type.name);
  }
});

test("schemas: workflow, tier, targeting and verification vocabularies", () => {
  assert.deepEqual(
    TARGET_MARKETS.map((m) => m.value),
    ["uk", "us", "international"],
  );
  assert.deepEqual(LISTING_TIERS.map((t) => t.value), ["detailed", "basic"]);
  assert.deepEqual(
    VERIFICATION_STATUSES.map((s) => s.value),
    ["unverified", "pending", "verified", "disputed"],
  );
  assert.ok(WORKFLOW_STATUSES.some((s) => s.value === "owner-review"));
  assert.ok(VERDICT_STANCES.some((s) => s.value === "insufficient-evidence"));

  for (const type of TYPES) {
    const fields = fieldsByName(type);
    assert.deepEqual(fields.get("targetMarkets").initialValue, ["international"]);
    assert.equal(fields.get("listingTier").initialValue, "detailed");
    assert.equal(fields.get("verificationStatus").initialValue, "unverified");
    // Backend-only fields say so where the editor sees them.
    for (const name of ["workflowStatus", "targetMarkets", "internalNotes"]) {
      assert.match(fields.get(name).title, /backend only/i, `${type.name}.${name}`);
    }
    assert.match(fields.get("targetMarkets").description, /never rendered/i);
    assert.match(fields.get("verdict").description, /never a compatibility verdict/i);
  }
});

test("schema validators: target markets, slug lists, string lists", () => {
  assert.equal(validateTargetMarkets(["international"]), true);
  assert.equal(validateTargetMarkets(["uk", "us"]), true);
  assert.equal(validateTargetMarkets([]), true);
  assert.match(validateTargetMarkets(["international", "uk"]), /on its own/);
  assert.match(validateTargetMarkets(["uk", "uk"]), /repeat/);
  assert.match(validateTargetMarkets(["eu"]), /uk, us or international/);

  assert.equal(validateSlugList(["smart-lock", "doorbell"]), true);
  assert.equal(validateSlugList([]), true);
  assert.match(validateSlugList(["Smart Lock"]), /slug/);
  assert.match(validateSlugList(["a", "a"]), /repeat/);

  const validate = validateStringList({ maxItems: 2, maxLength: 5 });
  assert.equal(validate(["short"]), true);
  assert.match(validate(["a", "b", "c"]), /at most 2/);
  assert.match(validate(["too long"]), /at most 5/);
  assert.match(validate([" "]), /non-empty/);
});
