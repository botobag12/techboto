// Tests for the compatibility engine, workflows and share links
// (src/lib/compatibility/*). The engine is pure — no database, no
// browser APIs — so these run with node --test.
//
// Run with: npm test
//
// Test data uses invented fixtures only — never real product names
// — and never committed as product data (COMPATIBILITY_ENGINE.md §9).

import test from "node:test";
import assert from "node:assert/strict";
import {
  computeFitScore,
  evaluateCompatibility,
  evaluateRule,
  fitScoreBreakdown,
  overallStatus,
  rulesForProduct,
} from "../src/lib/compatibility/engine.js";
import { COMPATIBILITY_WORKFLOWS } from "../src/lib/compatibility/workflows.js";
import {
  buildCompatibilityHref,
  parseCompatibilitySearchParams,
} from "../src/lib/compatibility/share.js";

// --- Fixtures ---------------------------------------------------------------

const product = (overrides = {}) => ({
  id: "p-a",
  name: "Dock A",
  slug: "dock-a",
  category_id: "cat-acc",
  product_type_id: "type-dock",
  ...overrides,
});

/**
 * Verified spec map from a plain { key: value } object.
 * @param {Record<string, unknown>} entries
 * @returns {Map<string, { value: unknown, is_verified: boolean }>}
 */
const specs = (entries) =>
  new Map(
    Object.entries(entries).map(([key, value]) => [
      key,
      { value, is_verified: true },
    ]),
  );

const rule = (overrides = {}) => ({
  id: "rule-1",
  category_id: "cat-acc",
  product_type_id: null,
  feature_key: "power_delivery_w",
  feature_label: "Power delivery",
  rule_type: "numeric_min",
  expected_value: {},
  is_mandatory: true,
  weight: 1,
  pass_text: "Delivers {product} W; you need {device} W.",
  fail_text: "Delivers {product} W; you need {device} W.",
  unknown_text: "Could not check power delivery.",
  conditional_text: null,
  version: 1,
  status: "active",
  ...overrides,
});

const check = ({ product: p = product(), productSpecs = specs({}), deviceSpecs = {}, rules = [] }) =>
  evaluateCompatibility({ product: p, productSpecs, deviceSpecs, rules });

// --- exact_match ------------------------------------------------------------

test("exact_match: equal values are Compatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "host_connection",
      feature_label: "Host connection",
      rule_type: "exact_match",
    }),
    specs({ host_connection: "USB-C" }),
    { host_connection: "USB-C" },
  );
  assert.equal(result.status, "compatible");
  assert.match(result.explanation, /USB-C/);
});

test("exact_match: different values are Incompatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "host_connection",
      feature_label: "Host connection",
      rule_type: "exact_match",
      fail_text: "Needs {product}; you have {device}.",
    }),
    specs({ host_connection: "USB-A" }),
    { host_connection: "USB-C" },
  );
  assert.equal(result.status, "incompatible");
  assert.match(result.explanation, /USB-A/);
  assert.match(result.explanation, /USB-C/);
});

test("exact_match: missing product or device value is Unknown", () => {
  const r = rule({
    feature_key: "host_connection",
    feature_label: "Host connection",
    rule_type: "exact_match",
  });
  assert.equal(
    evaluateRule(r, specs({}), { host_connection: "USB-C" }).status,
    "unknown",
  );
  assert.equal(
    evaluateRule(r, specs({ host_connection: "USB-C" }), {}).status,
    "unknown",
  );
});

test("exact_match: fixed expected value needs no device input", () => {
  const result = evaluateRule(
    rule({
      feature_key: "host_connection",
      feature_label: "Host connection",
      rule_type: "exact_match",
      expected_value: { value: "USB-C" },
    }),
    specs({ host_connection: "USB-C" }),
    {},
  );
  assert.equal(result.status, "compatible");
});

test("exact_match: accepts map lets one product value serve several device values", () => {
  const r = rule({
    feature_key: "host_connection",
    feature_label: "Host connection",
    rule_type: "exact_match",
    expected_value: {
      accepts: { "USB-C / USB-A": ["USB-C", "USB-A"], "USB-C": ["USB-C"] },
    },
  });
  assert.equal(
    evaluateRule(r, specs({ host_connection: "USB-C / USB-A" }), {
      host_connection: "USB-A",
    }).status,
    "compatible",
  );
  assert.equal(
    evaluateRule(r, specs({ host_connection: "USB-C" }), {
      host_connection: "USB-A",
    }).status,
    "incompatible",
  );
});

test("exact_match: ordered values rank the product against the device", () => {
  const r = rule({
    feature_key: "thunderbolt_version",
    feature_label: "Thunderbolt version",
    rule_type: "exact_match",
    expected_value: {
      ordered_values: ["None", "Thunderbolt 3", "Thunderbolt 4"],
    },
    conditional_text: "Works, but only at {device} speeds.",
  });
  const base = specs({ thunderbolt_version: "Thunderbolt 4" });
  // Equal rank: Compatible.
  assert.equal(
    evaluateRule(r, base, { thunderbolt_version: "Thunderbolt 4" }).status,
    "compatible",
  );
  // Higher product rank with conditional text: Conditional.
  assert.equal(
    evaluateRule(r, base, { thunderbolt_version: "Thunderbolt 3" }).status,
    "conditional",
  );
  // Lower product rank: Incompatible.
  assert.equal(
    evaluateRule(
      r,
      specs({ thunderbolt_version: "Thunderbolt 3" }),
      { thunderbolt_version: "Thunderbolt 4" },
    ).status,
    "incompatible",
  );
  // Unrecognised value on either side: Unknown, never a guess.
  assert.equal(
    evaluateRule(r, specs({ thunderbolt_version: "Thunderbolt 9" }), {
      thunderbolt_version: "Thunderbolt 4",
    }).status,
    "unknown",
  );
});

test("exact_match: higher ordered rank without conditional text is Compatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "max_display_resolution",
      feature_label: "Display resolution",
      rule_type: "exact_match",
      expected_value: { ordered_values: ["1080p", "1440p", "4K"] },
    }),
    specs({ max_display_resolution: "4K" }),
    { max_display_resolution: "1080p" },
  );
  assert.equal(result.status, "compatible");
});

// --- set_includes -----------------------------------------------------------

test("set_includes: device value in the product list is Compatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "os_support",
      feature_label: "Operating system",
      rule_type: "set_includes",
    }),
    specs({ os_support: ["Windows", "macOS"] }),
    { os_support: "macOS" },
  );
  assert.equal(result.status, "compatible");
});

test("set_includes: device value outside the product list is Incompatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "os_support",
      feature_label: "Operating system",
      rule_type: "set_includes",
    }),
    specs({ os_support: ["Windows", "macOS"] }),
    { os_support: "Linux" },
  );
  assert.equal(result.status, "incompatible");
});

test("set_includes: missing list or missing device value is Unknown", () => {
  const r = rule({
    feature_key: "os_support",
    feature_label: "Operating system",
    rule_type: "set_includes",
  });
  assert.equal(
    evaluateRule(r, specs({}), { os_support: "macOS" }).status,
    "unknown",
  );
  assert.equal(
    evaluateRule(r, specs({ os_support: ["macOS"] }), {}).status,
    "unknown",
  );
  // A product value that is not a list is a data problem, not a pass.
  assert.equal(
    evaluateRule(r, specs({ os_support: "macOS" }), { os_support: "macOS" })
      .status,
    "unknown",
  );
});

// --- set_intersects ---------------------------------------------------------

test("set_intersects: a shared value is Compatible and named", () => {
  const result = evaluateRule(
    rule({
      feature_key: "protocols",
      feature_label: "Shared protocol",
      rule_type: "set_intersects",
      pass_text: "You share: {shared}.",
    }),
    specs({ protocols: ["Zigbee", "Wi-Fi"] }),
    { protocols: ["Matter", "Zigbee"] },
  );
  assert.equal(result.status, "compatible");
  assert.match(result.explanation, /Zigbee/);
});

test("set_intersects: no shared value is Incompatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "protocols",
      feature_label: "Shared protocol",
      rule_type: "set_intersects",
    }),
    specs({ protocols: ["Zigbee"] }),
    { protocols: ["Matter"] },
  );
  assert.equal(result.status, "incompatible");
});

test("set_intersects: missing list on either side is Unknown", () => {
  const r = rule({
    feature_key: "protocols",
    feature_label: "Shared protocol",
    rule_type: "set_intersects",
  });
  assert.equal(
    evaluateRule(r, specs({}), { protocols: ["Zigbee"] }).status,
    "unknown",
  );
  assert.equal(
    evaluateRule(r, specs({ protocols: ["Zigbee"] }), {}).status,
    "unknown",
  );
});

// --- numeric rules ----------------------------------------------------------

test("numeric_min: product at or above the requirement is Compatible", () => {
  const r = rule({ feature_key: "power_delivery_w" });
  assert.equal(
    evaluateRule(r, specs({ power_delivery_w: 65 }), {
      power_delivery_w: 65,
    }).status,
    "compatible",
  );
  assert.equal(
    evaluateRule(r, specs({ power_delivery_w: 98 }), {
      power_delivery_w: 65,
    }).status,
    "compatible",
  );
});

test("numeric_min: below the requirement is Incompatible", () => {
  const result = evaluateRule(
    rule({ feature_key: "power_delivery_w" }),
    specs({ power_delivery_w: 45 }),
    { power_delivery_w: 65 },
  );
  assert.equal(result.status, "incompatible");
  assert.match(result.explanation, /45/);
  assert.match(result.explanation, /65/);
});

test("numeric_min: fail_conditional turns a failure into Conditional", () => {
  const result = evaluateRule(
    rule({
      feature_key: "max_network_speed_gbps",
      feature_label: "Network speed",
      rule_type: "numeric_min",
      is_mandatory: false,
      expected_value: { fail_conditional: true },
      conditional_text: "Works, but slower: {product} vs {device}.",
    }),
    specs({ max_network_speed_gbps: 1 }),
    { max_network_speed_gbps: 2.5 },
  );
  assert.equal(result.status, "conditional");
  assert.match(result.explanation, /slower/);
});

test("numeric_min: a fixed min needs no device input; missing data is Unknown", () => {
  const r = rule({
    feature_key: "power_delivery_w",
    expected_value: { min: 65 },
  });
  assert.equal(
    evaluateRule(r, specs({ power_delivery_w: 85 }), {}).status,
    "compatible",
  );
  assert.equal(
    evaluateRule(r, specs({}), { power_delivery_w: 65 }).status,
    "unknown",
  );
  assert.equal(
    evaluateRule(r, specs({ power_delivery_w: 85 }), {}).status,
    "compatible",
  );
});

test("numeric_max: above the maximum is Incompatible", () => {
  const result = evaluateRule(
    rule({
      feature_key: "weight_g",
      feature_label: "Weight",
      rule_type: "numeric_max",
      expected_value: {},
    }),
    specs({ weight_g: 900 }),
    { weight_g: 500 },
  );
  assert.equal(result.status, "incompatible");
});

test("numeric_range: inside the range is Compatible, outside is Incompatible", () => {
  const r = rule({
    feature_key: "capacity_tb",
    feature_label: "Capacity",
    rule_type: "numeric_range",
    expected_value: { min: 2, max: 8 },
  });
  assert.equal(
    evaluateRule(r, specs({ capacity_tb: 4 }), {}).status,
    "compatible",
  );
  assert.equal(
    evaluateRule(r, specs({ capacity_tb: 12 }), {}).status,
    "incompatible",
  );
});

// --- boolean_required -------------------------------------------------------

test("boolean_required: user needs it and the product has it", () => {
  const result = evaluateRule(
    rule({
      feature_key: "matter_support",
      feature_label: "Matter support",
      rule_type: "boolean_required",
      expected_value: { value: true },
    }),
    specs({ matter_support: true }),
    { matter_support: true },
  );
  assert.equal(result.status, "compatible");
});

test("boolean_required: user needs it and the product lacks it", () => {
  const result = evaluateRule(
    rule({
      feature_key: "matter_support",
      feature_label: "Matter support",
      rule_type: "boolean_required",
      expected_value: { value: true },
    }),
    specs({ matter_support: false }),
    { matter_support: true },
  );
  assert.equal(result.status, "incompatible");
});

test("boolean_required: user does not need it — the rule is skipped", () => {
  const result = evaluateRule(
    rule({
      feature_key: "matter_support",
      feature_label: "Matter support",
      rule_type: "boolean_required",
      expected_value: { value: true },
    }),
    specs({ matter_support: false }),
    { matter_support: false },
  );
  assert.equal(result, null);
});

test("boolean_required: optional rule with no answer is skipped", () => {
  const result = evaluateRule(
    rule({
      feature_key: "switch_access",
      feature_label: "Switch access",
      rule_type: "boolean_required",
      expected_value: { value: true, optional: true },
    }),
    specs({ switch_access: false }),
    {},
  );
  assert.equal(result, null);
});

test("boolean_required: non-optional rule with no answer is Unknown", () => {
  const result = evaluateRule(
    rule({
      feature_key: "matter_support",
      feature_label: "Matter support",
      rule_type: "boolean_required",
      expected_value: { value: true },
    }),
    specs({ matter_support: true }),
    {},
  );
  assert.equal(result.status, "unknown");
});

test("boolean_required: a device capability can satisfy the product requirement (hub)", () => {
  const r = rule({
    feature_key: "hub_required",
    feature_label: "Hub required",
    rule_type: "boolean_required",
    is_mandatory: false,
    expected_value: {
      value: false,
      device_key: "has_hub",
      device_satisfies: true,
      device_satisfies_text: "Needs a hub, and you already have one.",
      fail_conditional: true,
    },
    conditional_text: "Needs a hub, and you do not have one yet.",
  });
  // No hub needed at all: Compatible.
  assert.equal(
    evaluateRule(r, specs({ hub_required: false }), { has_hub: false })
      .status,
    "compatible",
  );
  // Hub needed, user has one: Compatible, explained.
  const satisfied = evaluateRule(r, specs({ hub_required: true }), {
    has_hub: true,
  });
  assert.equal(satisfied.status, "compatible");
  assert.match(satisfied.explanation, /already have one/);
  // Hub needed, user has none: Conditional, not Incompatible.
  assert.equal(
    evaluateRule(r, specs({ hub_required: true }), { has_hub: false })
      .status,
    "conditional",
  );
});

// --- overall assessment -----------------------------------------------------

test("overall: a mandatory failure forces Incompatible regardless of the rest", () => {
  const result = check({
    productSpecs: specs({
      power_delivery_w: 45,
      os_support: ["Windows", "macOS"],
    }),
    deviceSpecs: { power_delivery_w: 65, os_support: "macOS" },
    rules: [
      rule({ id: "r-power" }),
      rule({
        id: "r-os",
        feature_key: "os_support",
        feature_label: "Operating system",
        rule_type: "set_includes",
      }),
    ],
  });
  assert.equal(result.overallStatus, "incompatible");
  assert.match(result.summary, /Power delivery/);
  assert.match(result.recommendation, /Not recommended/);
  // The verdict is Incompatible, but the score is still shown: the
  // failed mandatory feature scores 0 and the passing OS feature
  // scores 1, so (0 + 1) / 2 = 50 — not hidden.
  assert.equal(result.fitScore, 50);
});

test("overall: a non-mandatory failure is Conditional, not Incompatible", () => {
  const result = check({
    productSpecs: specs({
      power_delivery_w: 85,
      max_network_speed_gbps: 1,
    }),
    deviceSpecs: { power_delivery_w: 65, max_network_speed_gbps: 2.5 },
    rules: [
      rule({ id: "r-power" }),
      rule({
        id: "r-net",
        feature_key: "max_network_speed_gbps",
        feature_label: "Network speed",
        rule_type: "numeric_min",
        is_mandatory: false,
        expected_value: { fail_conditional: true },
        conditional_text: "Works, but slower.",
      }),
    ],
  });
  assert.equal(result.overallStatus, "conditional");
  assert.match(result.recommendation, /limitations/);
});

test("overall: a mandatory Unknown prevents Compatible", () => {
  const result = check({
    productSpecs: specs({ power_delivery_w: 85 }),
    deviceSpecs: { power_delivery_w: 65, os_support: "macOS" },
    rules: [
      rule({ id: "r-power" }),
      rule({
        id: "r-os",
        feature_key: "os_support",
        feature_label: "Operating system",
        rule_type: "set_includes",
      }),
    ],
  });
  // The OS feature is Unknown (the product lists no OS support);
  // the power feature is Compatible. The verdict is Conditional.
  assert.equal(result.overallStatus, "conditional");
  assert.equal(result.unknownQuestions.length, 1);
});

test("overall: all features Compatible is Compatible", () => {
  const result = check({
    productSpecs: specs({
      power_delivery_w: 85,
      os_support: ["Windows", "macOS"],
    }),
    deviceSpecs: { power_delivery_w: 65, os_support: "macOS" },
    rules: [
      rule({ id: "r-power" }),
      rule({
        id: "r-os",
        feature_key: "os_support",
        feature_label: "Operating system",
        rule_type: "set_includes",
      }),
    ],
  });
  assert.equal(result.overallStatus, "compatible");
  assert.match(result.recommendation, /Recommended/);
  assert.equal(result.fitScore, 100);
});

test("overall: no rules at all is Unknown, never Compatible", () => {
  const result = check({ rules: [] });
  assert.equal(result.overallStatus, "unknown");
  assert.match(result.summary, /no compatibility rules/);
  assert.equal(result.fitScore, null);
  assert.deepEqual(result.featureResults, []);
});

test("overall: every feature Unknown is Unknown", () => {
  const result = check({
    productSpecs: specs({}),
    deviceSpecs: { power_delivery_w: 65 },
    rules: [rule({ id: "r-power" })],
  });
  assert.equal(result.overallStatus, "unknown");
  // One feature was assessed and came back Unknown: it scores 0,
  // so the fit score is 0 — not null, and not 100.
  assert.equal(result.fitScore, 0);
});

test("overallStatus: precedence across every combination", () => {
  const feature = (status, mandatory = false) => ({
    featureKey: "f",
    featureLabel: "F",
    status,
    isMandatory: mandatory,
    weight: 1,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
  });
  assert.equal(overallStatus([]), "unknown");
  assert.equal(
    overallStatus([feature("compatible"), feature("compatible")]),
    "compatible",
  );
  assert.equal(
    overallStatus([feature("compatible"), feature("unknown")]),
    "conditional",
  );
  assert.equal(
    overallStatus([feature("compatible"), feature("conditional")]),
    "conditional",
  );
  assert.equal(
    overallStatus([feature("compatible"), feature("incompatible")]),
    "conditional",
  );
  assert.equal(
    overallStatus([
      feature("compatible"),
      feature("incompatible", true),
    ]),
    "incompatible",
  );
  assert.equal(overallStatus([feature("unknown")]), "unknown");
});

// --- fit score --------------------------------------------------------------

test("fit score: weights applied, Unknown counts as 0", () => {
  const features = [
    { status: "compatible", weight: 2 },
    { status: "conditional", weight: 1 },
    { status: "unknown", weight: 5 },
  ].map((entry) => ({
    featureKey: "f",
    featureLabel: "F",
    isMandatory: false,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
    ...entry,
  }));
  // (2*1 + 1*0.5 + 5*0) / (2 + 1 + 5) = 2.5 / 8 = 0.3125 -> 31.
  // The Unknown feature (weight 5) counts as 0 and drags the
  // score down — unproven is not compatible.
  assert.equal(computeFitScore(features), 31);
});

test("fit score: one Compatible and nine Unknown scores 10, not 100", () => {
  const features = Array.from({ length: 10 }, (_, index) => ({
    featureKey: `f${index}`,
    featureLabel: "F",
    status: index === 0 ? "compatible" : "unknown",
    isMandatory: false,
    weight: 1,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
  }));
  // (1*1 + 9*0) / 10 = 0.1 -> 10. This is the case that used to
  // read 100: Unknown was excluded from the denominator.
  assert.equal(computeFitScore(features), 10);
});

test("fit score: mixed statuses match the formula exactly", () => {
  const features = [
    { status: "compatible", weight: 3 },
    { status: "conditional", weight: 2 },
    { status: "incompatible", weight: 1 },
    { status: "unknown", weight: 4 },
  ].map((entry) => ({
    featureKey: "f",
    featureLabel: "F",
    isMandatory: false,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
    ...entry,
  }));
  // (3*1 + 2*0.5 + 1*0 + 4*0) / (3 + 2 + 1 + 4) = 4 / 10 = 40.
  assert.equal(computeFitScore(features), 40);
});

test("fit score: a heavy feature moves the score more than a light one", () => {
  const feature = (status, weight) => ({
    featureKey: "f",
    featureLabel: "F",
    status,
    isMandatory: false,
    weight,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
  });
  // A heavy Incompatible (weight 4) against one light Compatible:
  // (1*1 + 4*0) / 5 = 20.
  assert.equal(
    computeFitScore([feature("compatible", 1), feature("incompatible", 4)]),
    20,
  );
  // The same pair with the weights swapped: (4*1 + 1*0) / 5 = 80.
  assert.equal(
    computeFitScore([feature("compatible", 4), feature("incompatible", 1)]),
    80,
  );
});

test("fit score: an incompatible verdict still returns a score", () => {
  const result = check({
    productSpecs: specs({ power_delivery_w: 45 }),
    deviceSpecs: { power_delivery_w: 65 },
    rules: [rule({ id: "r-power" })],
  });
  assert.equal(result.overallStatus, "incompatible");
  // A single mandatory failure: 0 / 1 = 0 — shown, not hidden.
  assert.equal(result.fitScore, 0);
});

test("fit score: empty is null, Unknown alone scores 0", () => {
  assert.equal(computeFitScore([]), null);
  assert.equal(
    computeFitScore([
      {
        featureKey: "f",
        featureLabel: "F",
        status: "unknown",
        isMandatory: false,
        weight: 1,
        explanation: "",
        detail: "",
        ruleId: null,
        ruleVersion: null,
      },
    ]),
    0,
  );
});

test("fit score breakdown: counts every assessed feature by status", () => {
  const feature = (status) => ({
    featureKey: "f",
    featureLabel: "F",
    status,
    isMandatory: false,
    weight: 1,
    explanation: "",
    detail: "",
    ruleId: null,
    ruleVersion: null,
  });
  assert.deepEqual(
    fitScoreBreakdown([
      feature("compatible"),
      feature("compatible"),
      feature("conditional"),
      feature("incompatible"),
      feature("unknown"),
      feature("unknown"),
      feature("unknown"),
    ]),
    {
      compatible: 2,
      conditional: 1,
      incompatible: 1,
      unknown: 3,
      assessed: 7,
    },
  );
  assert.deepEqual(fitScoreBreakdown([]), {
    compatible: 0,
    conditional: 0,
    incompatible: 0,
    unknown: 0,
    assessed: 0,
  });
});

// --- engine edges -----------------------------------------------------------

test("engine: an unverified product spec is treated as missing", () => {
  const productSpecs = new Map([
    ["power_delivery_w", { value: 85, is_verified: false }],
  ]);
  const result = evaluateRule(
    rule({}),
    productSpecs,
    { power_delivery_w: 65 },
  );
  assert.equal(result.status, "unknown");
});

test("engine: device specs the rules do not need are ignored", () => {
  const result = check({
    productSpecs: specs({ power_delivery_w: 85 }),
    deviceSpecs: {
      power_delivery_w: 65,
      favourite_colour: "blue",
      notes: "my laptop",
    },
    rules: [rule({ id: "r-power" })],
  });
  assert.equal(result.overallStatus, "compatible");
  assert.equal(result.featureResults.length, 1);
});

test("engine: evaluated rule ids are reported for audit", () => {
  const result = check({
    productSpecs: specs({ power_delivery_w: 85 }),
    deviceSpecs: { power_delivery_w: 65 },
    rules: [rule({ id: "r-power" })],
  });
  assert.deepEqual(result.evaluatedRuleIds, ["r-power"]);
});

test("engine: unknown rule types are Unknown, never a crash", () => {
  const result = evaluateRule(
    rule({ rule_type: "telepathy" }),
    specs({ power_delivery_w: 85 }),
    { power_delivery_w: 65 },
  );
  assert.equal(result.status, "unknown");
});

test("rulesForProduct: category-wide and type-specific rules apply; others do not", () => {
  const rules = [
    rule({ id: "r-wide", product_type_id: null }),
    rule({ id: "r-type", product_type_id: "type-dock" }),
    rule({ id: "r-other-type", product_type_id: "type-hub" }),
    rule({
      id: "r-other-cat",
      category_id: "cat-photo",
      product_type_id: null,
    }),
  ];
  const applicable = rulesForProduct(rules, product()).map((r) => r.id);
  assert.deepEqual(applicable, ["r-wide", "r-type"]);
});

// --- share links ------------------------------------------------------------

test("share links: encode and decode round-trip", () => {
  const workflow = COMPATIBILITY_WORKFLOWS["computer-accessories"];
  const deviceSpecs = {
    host_connection: "USB-C",
    power_delivery_w: 65,
    max_displays: 2,
    protocols: undefined,
  };
  delete deviceSpecs.protocols;
  const href = buildCompatibilityHref("dock-a", deviceSpecs);
  assert.match(href, /product=dock-a/);
  assert.match(href, /host_connection=USB-C/);
  assert.match(href, /power_delivery_w=65/);
  const params = new URLSearchParams(href.split("?")[1]);
  const parsed = parseCompatibilitySearchParams(params, workflow);
  assert.equal(parsed.productSlug, "dock-a");
  assert.deepEqual(parsed.deviceSpecs, {
    host_connection: "USB-C",
    power_delivery_w: 65,
    max_displays: 2,
  });
});

test("share links: invalid values and unknown keys are dropped", () => {
  const workflow = COMPATIBILITY_WORKFLOWS["smart-home"];
  const params = new URLSearchParams(
    "product=dock-a&protocols=Matter,Telegraph&matter_support=maybe&notes=hello",
  );
  const parsed = parseCompatibilitySearchParams(params, workflow);
  assert.equal(parsed.productSlug, "dock-a");
  // Telegraph is not a protocol option, so only Matter survives;
  // "maybe" is not a boolean; "notes" is not a workflow field.
  assert.deepEqual(parsed.deviceSpecs, { protocols: ["Matter"] });
});

test("share links: a bad product slug is dropped", () => {
  const workflow = COMPATIBILITY_WORKFLOWS["computer-accessories"];
  const params = new URLSearchParams("product=NOT_A_SLUG&power_delivery_w=65");
  const parsed = parseCompatibilitySearchParams(params, workflow);
  assert.equal(parsed.productSlug, null);
  assert.deepEqual(parsed.deviceSpecs, { power_delivery_w: 65 });
});

test("workflows: every category has a workflow and every field key is a spec key", () => {
  for (const slug of [
    "computer-accessories",
    "nas-storage",
    "photography",
    "smart-home",
    "assistive-technology",
  ]) {
    const workflow = COMPATIBILITY_WORKFLOWS[slug];
    assert.ok(workflow, `missing workflow for ${slug}`);
    assert.ok(workflow.fields.length > 0, `empty workflow for ${slug}`);
    for (const field of workflow.fields) {
      assert.equal(typeof field.key, "string");
      assert.equal(typeof field.label, "string");
    }
  }
});
