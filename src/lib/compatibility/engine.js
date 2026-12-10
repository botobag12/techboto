/**
 * Compatibility engine (Phase 6) — deterministic, rule-based, pure.
 *
 * The engine answers one question: will this product work with the
 * devices and setup the user already has? It evaluates rows from
 * `compatibility_rules` (the backend source of truth — versioned,
 * active versions only) against verified product specifications and
 * the device specifications the user entered. It has no side effects
 * and no database access of its own: the page loads the data and
 * passes it in, so the engine is unit-testable in isolation.
 *
 * Hard rules (COMPATIBILITY_ENGINE.md §1):
 * 1. No AI decides compatibility. Rules are data, evaluated here.
 * 2. Missing information is never compatibility: a feature whose
 *    product spec or device input is missing is Unknown, and the
 *    overall result can never be Compatible while a mandatory
 *    requirement is unverified.
 * 3. A mandatory failure is decisive: any mandatory feature
 *    Incompatible makes the overall result Incompatible.
 * 4. Every result is explained in plain language.
 * 5. A fit score is a weighted summary, never a probability.
 *
 * Rule semantics (DATABASE_SCHEMA.md §2.10, COMPATIBILITY_ENGINE.md
 * §4). Each rule tests one feature of a product against the user's
 * device. `feature_key` names the product spec; the device spec uses
 * the same key (device_profiles.specs uses the same keys as
 * specification_definitions), unless the rule's `expected_value`
 * names a different `device_key`. `expected_value` carries the
 * comparison parameters:
 *
 * - `exact_match`: product value equals the device value. Three
 *   modes, in order: `ordered_values` (an ordered enum — the product
 *   must rank at least as high as the device; a higher product rank
 *   is Conditional when the rule defines `conditional_text`, e.g.
 *   "works, but only at your computer's slower speed"); `accepts`
 *   (a map from product value to the device values it works with,
 *   e.g. a "USB-C / USB-A" host connection accepts either port);
 *   `value` (a fixed product requirement, no device input needed);
 *   otherwise a direct product-vs-device comparison.
 * - `set_includes`: the device's single value must be one of the
 *   product's list (e.g. the user's OS must be in the product's
 *   supported OS list). `expected_value.value` may pin the wanted
 *   value instead of taking it from the device.
 * - `set_intersects`: the product's list and the device's list must
 *   share at least one value (e.g. a shared smart-home protocol).
 * - `numeric_min` / `numeric_max`: the product's number must be at
 *   least / at most the device's number, or `expected_value.min` /
 *   `expected_value.max` when given. `fail_conditional: true`
 *   turns a failure into Conditional (e.g. "works, but slower")
 *   instead of Incompatible.
 * - `numeric_range`: the product's number must lie within
 *   `expected_value` `{ min, max }`.
 * - `boolean_required`: the product's boolean must equal
 *   `expected_value.value` (default true). When the device key is
 *   the feature key itself, the device value is the user's need:
 *   `false` means the user does not need the feature and the rule
 *   is skipped (not applicable); `true` means the product must
 *   have it. When `device_key` names a different capability (e.g.
 *   `has_hub` for the `hub_required` rule), `device_satisfies:
 *   true` means a device that has the capability satisfies the
 *   product's requirement, and `device_satisfies_text` explains
 *   that pass.
 *
 * `expected_value.optional: true` marks a rule that only applies
 * when the user provides the input (e.g. a RAID mode the user may
 * not require): with no device input the rule is skipped rather
 * than Unknown. A rule without `optional` whose device input is
 * missing evaluates to Unknown — the check cannot be completed.
 *
 * Overall assessment (COMPATIBILITY_ENGINE.md §5), applied in this
 * order:
 * 1. Any mandatory feature Incompatible → overall Incompatible.
 * 2. Any non-mandatory feature Incompatible → overall Conditional
 *    (the product still meets every mandatory requirement, but has
 *    a limitation the user should know about).
 * 3. Any feature Conditional, or any Unknown alongside a definite
 *    result → overall Conditional.
 * 4. Every evaluated feature Unknown (or no rules at all) → overall
 *    Unknown.
 * 5. All features Compatible → overall Compatible.
 */

/**
 * The four compatibility statuses (lowercase in stored data and in
 * the engine; the UI renders them capitalised).
 */
export const COMPATIBILITY_STATUSES = [
  "compatible",
  "conditional",
  "incompatible",
  "unknown",
];

/**
 * @typedef {object} CompatibilityRule
 * @property {string} id
 * @property {string} category_id
 * @property {string|null} product_type_id Null = applies to every
 *   product type in the category.
 * @property {string} feature_key
 * @property {string} feature_label
 * @property {"exact_match"|"set_includes"|"set_intersects"|"numeric_min"|"numeric_max"|"numeric_range"|"boolean_required"} rule_type
 * @property {object} expected_value Comparison parameters (see the
 *   header comment for the keys each rule type reads).
 * @property {boolean} is_mandatory
 * @property {number} weight Used only for the fit score.
 * @property {string|null} pass_text
 * @property {string|null} fail_text
 * @property {string|null} unknown_text
 * @property {string|null} conditional_text
 * @property {number} version
 * @property {string} status
 */

/**
 * @typedef {object} FeatureResult
 * @property {string} featureKey
 * @property {string} featureLabel
 * @property {"compatible"|"conditional"|"incompatible"|"unknown"} status
 * @property {boolean} isMandatory
 * @property {number} weight
 * @property {string} explanation Plain-language explanation.
 * @property {string} detail Short "Product: … · You: …" summary.
 * @property {string|null} ruleId The rule version evaluated.
 * @property {number|null} ruleVersion
 */

/**
 * @typedef {object} CompatibilityResult
 * @property {"compatible"|"conditional"|"incompatible"|"unknown"} overallStatus
 * @property {string} summary One-sentence summary of the verdict.
 * @property {string} recommendation What the user should do with
 *   the verdict ("Recommended", "Usable with limitations", "Not
 *   recommended", "Cannot recommend yet").
 * @property {FeatureResult[]} featureResults One per evaluated
 *   rule, in the order the rules were given.
 * @property {number|null} fitScore Weighted 0–100 score, or null
 *   only when nothing was assessed. Shown whenever at least one
 *   feature was assessed, including when the overall status is
 *   Incompatible — a failed feature scores 0 and pulls the score
 *   down honestly. Never a probability.
 * @property {string[]} unknownQuestions "What to check before
 *   buying" — one item per Unknown feature.
 * @property {string[]} evaluatedRuleIds The rule version ids
 *   evaluated, for audit and for saving a check.
 */

/**
 * A value is missing when it is undefined, null, or an empty
 * string. A stored `false` or `0` is a real value, not a missing
 * one — this matters for booleans and for "0 displays".
 * @param {unknown} value
 * @returns {boolean}
 */
function isMissing(value) {
  return value === undefined || value === null || value === "";
}

/**
 * Short display form of a raw spec value for the detail string.
 * @param {unknown} value
 * @returns {string|null}
 */
function formatValue(value) {
  if (isMissing(value)) return null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.map(String).join(", ");
  return String(value);
}

/**
 * Replace {product}, {device} and {shared} placeholders in a rule
 * explanation with the formatted values. Missing values leave an
 * empty string rather than a dangling placeholder.
 * @param {string|null|undefined} text
 * @param {object} values
 * @param {unknown} [values.product]
 * @param {unknown} [values.device]
 * @param {unknown[]} [values.shared]
 * @returns {string}
 */
function substitute(text, { product, device, shared } = {}) {
  if (!text) return "";
  return text
    .replaceAll("{product}", formatValue(product) ?? "")
    .replaceAll("{device}", formatValue(device) ?? "")
    .replaceAll(
      "{shared}",
      Array.isArray(shared) ? shared.map(String).join(", ") : "",
    );
}

/**
 * Whether the rule needs a device value to evaluate. A rule with a
 * fixed requirement in `expected_value` (a pinned `value`, `min`
 * or `max`) does not need one; every other rule compares against
 * what the user entered.
 * @param {CompatibilityRule} rule
 * @returns {boolean}
 */
function needsDeviceValue(rule) {
  const expected = rule.expected_value ?? {};
  switch (rule.rule_type) {
    case "exact_match":
      return expected.value === undefined;
    case "set_includes":
      return expected.value === undefined;
    case "set_intersects":
      return true;
    case "numeric_min":
      return typeof expected.min !== "number";
    case "numeric_max":
      return typeof expected.max !== "number";
    case "numeric_range":
      return false;
    case "boolean_required":
      return true;
    default:
      return true;
  }
}

/**
 * Evaluate one rule against a product's verified specs and the
 * device specs the user entered. Returns null when the rule does
 * not apply (the user does not need the feature, or the rule is
 * optional and no input was given) — a skipped rule produces no
 * feature result and does not count towards the fit score.
 * @param {CompatibilityRule} rule
 * @param {Map<string, { value: unknown, is_verified: boolean }>} productSpecs
 *   Verified product specs keyed by spec key. A row whose
 *   `is_verified` is false is treated as missing.
 * @param {Record<string, unknown>} deviceSpecs Device specs keyed
 *   by spec key, as entered by the user.
 * @returns {FeatureResult|null}
 */
export function evaluateRule(rule, productSpecs, deviceSpecs) {
  const expected = rule.expected_value ?? {};
  const entry = productSpecs.get(rule.feature_key);
  const productValue =
    entry && entry.is_verified !== false ? entry.value : undefined;
  const deviceKey = expected.device_key ?? rule.feature_key;
  const deviceValue = deviceSpecs[deviceKey];
  const hasProduct = !isMissing(productValue);
  const hasDevice = !isMissing(deviceValue);
  const weight =
    typeof rule.weight === "number" && rule.weight > 0 ? rule.weight : 1;

  const base = {
    featureKey: rule.feature_key,
    featureLabel: rule.feature_label,
    isMandatory: rule.is_mandatory === true,
    weight,
    ruleId: rule.id ?? null,
    ruleVersion: rule.version ?? null,
  };

  const detailParts = [];
  const productDisplay = formatValue(productValue);
  const deviceDisplay = formatValue(deviceValue);
  if (productDisplay !== null) detailParts.push(`Product: ${productDisplay}`);
  if (deviceDisplay !== null) detailParts.push(`You: ${deviceDisplay}`);
  const detail = detailParts.join(" · ");

  const values = { product: productValue, device: deviceValue };
  const unknown = (text) => ({
    ...base,
    status: "unknown",
    explanation:
      substitute(text ?? rule.unknown_text, values) ||
      `We could not check ${rule.feature_label}.`,
    detail,
  });
  const compatible = (text) => ({
    ...base,
    status: "compatible",
    explanation:
      substitute(text ?? rule.pass_text, values) ||
      `${rule.feature_label} is compatible.`,
    detail,
  });
  const conditional = (text) => ({
    ...base,
    status: "conditional",
    explanation:
      substitute(text ?? rule.conditional_text, values) ||
      `${rule.feature_label} works with a limitation.`,
    detail,
  });
  const incompatible = (text) => ({
    ...base,
    status: "incompatible",
    explanation:
      substitute(text ?? rule.fail_text, values) ||
      `${rule.feature_label} is not compatible.`,
    detail,
  });

  // An optional rule with no device input does not apply.
  if (!hasDevice && needsDeviceValue(rule) && expected.optional === true) {
    return null;
  }

  switch (rule.rule_type) {
    case "exact_match": {
      // Ordered enum: the product must rank at least as high as
      // the device. A higher product rank is Conditional when the
      // rule defines conditional_text ("works, but only at your
      // computer's slower speed").
      if (Array.isArray(expected.ordered_values)) {
        if (!hasProduct || !hasDevice) return unknown();
        const productRank = expected.ordered_values.indexOf(productValue);
        const deviceRank = expected.ordered_values.indexOf(deviceValue);
        if (productRank === -1 || deviceRank === -1) {
          return unknown(
            `Either the product's ${rule.feature_label.toLowerCase()} or ` +
              `yours is a value we do not recognise, so we cannot compare them.`,
          );
        }
        if (productRank < deviceRank) return incompatible();
        if (productRank > deviceRank && rule.conditional_text) {
          return conditional();
        }
        return compatible();
      }
      // Accepts map: product value -> device values it works with.
      if (expected.accepts && typeof expected.accepts === "object") {
        if (!hasProduct || !hasDevice) return unknown();
        const accepted = expected.accepts[productValue];
        if (!Array.isArray(accepted)) return unknown();
        return accepted.includes(deviceValue)
          ? compatible()
          : incompatible();
      }
      // Fixed value, or a direct product-vs-device comparison.
      const target =
        expected.value !== undefined ? expected.value : deviceValue;
      if (!hasProduct || isMissing(target)) return unknown();
      return productValue === target ? compatible() : incompatible();
    }

    case "set_includes": {
      const wanted =
        expected.value !== undefined ? expected.value : deviceValue;
      if (!hasProduct || isMissing(wanted)) return unknown();
      if (!Array.isArray(productValue)) return unknown();
      return productValue.map(String).includes(String(wanted))
        ? compatible()
        : incompatible();
    }

    case "set_intersects": {
      if (!hasProduct || !hasDevice) return unknown();
      if (!Array.isArray(productValue) || !Array.isArray(deviceValue)) {
        return unknown();
      }
      const shared = productValue.filter((item) =>
        deviceValue.map(String).includes(String(item)),
      );
      if (shared.length > 0) {
        return {
          ...compatible(),
          explanation: substitute(rule.pass_text, {
            ...values,
            shared,
          }),
        };
      }
      return incompatible();
    }

    case "numeric_min": {
      const threshold =
        typeof expected.min === "number" ? expected.min : deviceValue;
      if (
        !hasProduct ||
        typeof threshold !== "number" ||
        !Number.isFinite(threshold) ||
        typeof productValue !== "number" ||
        !Number.isFinite(productValue)
      ) {
        return unknown();
      }
      if (productValue >= threshold) return compatible();
      return expected.fail_conditional && rule.conditional_text
        ? conditional()
        : incompatible();
    }

    case "numeric_max": {
      const threshold =
        typeof expected.max === "number" ? expected.max : deviceValue;
      if (
        !hasProduct ||
        typeof threshold !== "number" ||
        !Number.isFinite(threshold) ||
        typeof productValue !== "number" ||
        !Number.isFinite(productValue)
      ) {
        return unknown();
      }
      if (productValue <= threshold) return compatible();
      return expected.fail_conditional && rule.conditional_text
        ? conditional()
        : incompatible();
    }

    case "numeric_range": {
      const { min, max } = expected;
      if (
        !hasProduct ||
        typeof min !== "number" ||
        typeof max !== "number" ||
        typeof productValue !== "number" ||
        !Number.isFinite(productValue)
      ) {
        return unknown();
      }
      if (productValue >= min && productValue <= max) return compatible();
      return expected.fail_conditional && rule.conditional_text
        ? conditional()
        : incompatible();
    }

    case "boolean_required": {
      const required = expected.value !== undefined ? expected.value : true;
      const sameKey = !expected.device_key;
      // The device value is the user's need when the key is the
      // feature itself: "No" means the feature is not needed and
      // the rule does not apply.
      if (sameKey && deviceValue === false) return null;
      if (!hasDevice) return unknown();
      if (!hasProduct) return unknown();
      if (productValue === required) return compatible();
      // The product does not meet the requirement. A device that
      // already has the capability named by device_key satisfies
      // it (e.g. the user already owns a hub).
      if (expected.device_satisfies && deviceValue === true) {
        return compatible(expected.device_satisfies_text);
      }
      if (expected.fail_conditional && rule.conditional_text) {
        return conditional();
      }
      return incompatible();
    }

    default:
      return unknown(
        `We do not know how to evaluate the ${rule.feature_label} rule.`,
      );
  }
}

/**
 * The overall status from the evaluated feature results, in the
 * precedence order of COMPATIBILITY_ENGINE.md §5.
 * @param {FeatureResult[]} featureResults
 * @returns {"compatible"|"conditional"|"incompatible"|"unknown"}
 */
export function overallStatus(featureResults) {
  if (featureResults.length === 0) return "unknown";
  if (
    featureResults.some(
      (result) => result.isMandatory && result.status === "incompatible",
    )
  ) {
    return "incompatible";
  }
  if (featureResults.some((result) => result.status === "incompatible")) {
    return "conditional";
  }
  if (featureResults.some((result) => result.status === "conditional")) {
    return "conditional";
  }
  if (
    featureResults.some((result) => result.status === "compatible") &&
    featureResults.some((result) => result.status === "unknown")
  ) {
    return "conditional";
  }
  if (featureResults.every((result) => result.status === "unknown")) {
    return "unknown";
  }
  return "compatible";
}

/**
 * Weighted fit score (COMPATIBILITY_ENGINE.md §6): Compatible = 1,
 * Conditional = 0.5, Incompatible = 0, Unknown = 0 — and Unknown
 * counts in the denominator. An unverified feature is not
 * compatible, so a check with one Compatible and nine Unknown
 * features scores 10, not 100. Skipped rules produce no feature
 * result and stay excluded: a feature the user does not need must
 * not penalise the score. Returns null only when nothing was
 * assessed (no feature results at all). A fit score is a weighted
 * summary, never a probability.
 * @param {FeatureResult[]} featureResults
 * @returns {number|null}
 */
export function computeFitScore(featureResults) {
  let weighted = 0;
  let total = 0;
  for (const result of featureResults) {
    const points =
      result.status === "compatible"
        ? 1
        : result.status === "conditional"
          ? 0.5
          : 0;
    weighted += result.weight * points;
    total += result.weight;
  }
  if (total === 0) return null;
  return Math.round((100 * weighted) / total);
}

/**
 * The counts behind a fit score, for the transparent breakdown
 * shown next to it in the result ("6 compatible · 1 conditional ·
 * 0 incompatible · 5 unknown, of 12 assessed"). `assessed` is the
 * number of feature results — every assessed feature, including
 * Unknown ones.
 * @param {FeatureResult[]} featureResults
 * @returns {{ compatible: number, conditional: number, incompatible: number, unknown: number, assessed: number }}
 */
export function fitScoreBreakdown(featureResults) {
  const breakdown = {
    compatible: 0,
    conditional: 0,
    incompatible: 0,
    unknown: 0,
    assessed: featureResults.length,
  };
  for (const result of featureResults) {
    if (result.status === "compatible") breakdown.compatible += 1;
    else if (result.status === "conditional") breakdown.conditional += 1;
    else if (result.status === "incompatible") breakdown.incompatible += 1;
    else breakdown.unknown += 1;
  }
  return breakdown;
}

/**
 * The active rules that apply to one product: rules for its
 * category, either for its product type or for the whole category
 * (product_type_id null).
 * @param {CompatibilityRule[]} rules All active rules.
 * @param {{ category_id: string, product_type_id: string }} product
 * @returns {CompatibilityRule[]}
 */
export function rulesForProduct(rules, product) {
  return (rules ?? []).filter(
    (rule) =>
      rule.category_id === product.category_id &&
      (rule.product_type_id === null ||
        rule.product_type_id === product.product_type_id),
  );
}

/**
 * Run a full compatibility check: evaluate every applicable rule,
 * then derive the overall verdict, the recommendation and the fit
 * score. Pure — no database access.
 * @param {object} input
 * @param {{ id: string, name: string, slug: string, category_id: string, product_type_id: string }} input.product
 * @param {Map<string, { value: unknown, is_verified: boolean }>} input.productSpecs
 * @param {Record<string, unknown>} input.deviceSpecs
 * @param {CompatibilityRule[]} input.rules Active rules (all
 *   categories — only the ones for this product are evaluated).
 * @returns {CompatibilityResult}
 */
export function evaluateCompatibility({
  product,
  productSpecs,
  deviceSpecs,
  rules,
}) {
  const applicable = rulesForProduct(rules ?? [], product);
  const featureResults = [];
  for (const rule of applicable) {
    const result = evaluateRule(rule, productSpecs, deviceSpecs);
    if (result !== null) featureResults.push(result);
  }

  const status = overallStatus(featureResults);
  const failedMandatory = featureResults.filter(
    (result) => result.isMandatory && result.status === "incompatible",
  );
  const unknownFeatures = featureResults.filter(
    (result) => result.status === "unknown",
  );

  let summary;
  let recommendation;
  if (applicable.length === 0) {
    summary =
      `We have no compatibility rules for this product type yet, so ` +
      `we cannot check ${product.name} against your machine.`;
    recommendation =
      "We cannot recommend this product yet — the checks above could not be completed.";
  } else if (status === "incompatible") {
    const names = failedMandatory.map((result) => result.featureLabel);
    summary =
      `${product.name} is not compatible with your machine: ` +
      `${names.join(", ")} ${names.length > 1 ? "are" : "is"} not compatible.`;
    recommendation = "Not recommended for your machine.";
  } else if (status === "conditional") {
    summary =
      `${product.name} can work with your machine, with the limitations below.`;
    recommendation =
      "Usable with the limitations below — read the feature results before buying.";
  } else if (status === "unknown") {
    summary =
      `We could not check ${product.name} against your machine — ` +
      `the information needed is missing.`;
    recommendation =
      "We cannot recommend this product yet — the checks above could not be completed.";
  } else {
    summary = `${product.name} looks compatible with your machine.`;
    recommendation =
      "Recommended — this product meets every requirement we could check.";
  }

  // The score is shown whenever anything was assessed, including
  // an Incompatible verdict: the failed feature scores 0 and
  // pulls the score down honestly. Null only when nothing was
  // assessed at all.
  const fitScore = computeFitScore(featureResults);

  return {
    overallStatus: status,
    summary,
    recommendation,
    featureResults,
    fitScore,
    unknownQuestions: unknownFeatures.map((result) => result.explanation),
    evaluatedRuleIds: featureResults
      .map((result) => result.ruleId)
      .filter((id) => id !== null),
  };
}
