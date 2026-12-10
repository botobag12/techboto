/**
 * Key features for a product page — the "at a glance" summary.
 *
 * Pure function, no database access, so it is unit-tested here in
 * the repo (tests/key-features.test.js). A key feature is a
 * specification whose definition is flagged `is_key_spec` and that
 * has a recorded value for this product. Missing values are never
 * invented: a key specification with no value is left out, and when
 * nothing qualifies the caller omits the whole section — an absent
 * value is not a limitation and is never presented as one.
 * @param {import("./queries").SpecificationDefinition[]} definitions
 * @param {{[key: string]: string|null|undefined}} values Pre-formatted
 *   display strings from formatSpecValues(), keyed by definition key.
 * @returns {Array<{ key: string, label: string, value: string }>}
 *   The product's key features, in definition order.
 */
export function getKeyFeatures(definitions, values) {
  const features = [];
  for (const definition of definitions) {
    if (!definition.is_key_spec) continue;
    const value = values[definition.key];
    if (value === null || value === undefined || value === "") continue;
    const label = definition.unit
      ? `${definition.label} (${definition.unit})`
      : definition.label;
    features.push({ key: definition.key, label, value });
  }
  return features;
}
