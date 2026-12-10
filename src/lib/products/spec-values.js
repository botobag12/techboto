/**
 * Format a stored specification value for display.
 *
 * Pure functions — no database access — so they are unit-tested here
 * in the repo (tests/spec-values.test.js) instead of only through a
 * live product page. The rules mirror the storage contract in
 * DATABASE_SCHEMA.md §2.6 / §8: exactly one value column is populated,
 * matching the definition's data_type.
 *
 * `value_display` is an explicit display override (e.g. "24.2 MP" vs
 * stored 24.2) and wins whenever it is set. A missing value returns
 * null, which SpecTable renders as "Not specified" — never guessed. An
 * empty list is a real answer ("none of these"), so it renders as
 * "None", not "Not specified".
 * @param {import("./queries").SpecificationDefinition} definition
 * @param {import("./queries").ProductSpecification|null|undefined} row
 * @returns {string|null}
 */
export function formatSpecValue(definition, row) {
  if (!row) return null;
  if (row.value_display !== null && row.value_display !== undefined && row.value_display !== "") {
    return row.value_display;
  }
  switch (definition.data_type) {
    case "text":
    case "enum":
    case "date":
      return row.value_text ?? null;
    case "number":
      return row.value_number === null || row.value_number === undefined
        ? null
        : String(row.value_number);
    case "boolean":
      return row.value_boolean === null || row.value_boolean === undefined
        ? null
        : row.value_boolean
          ? "Yes"
          : "No";
    case "list": {
      if (!Array.isArray(row.value_json)) return null;
      if (row.value_json.length === 0) return "None";
      return row.value_json.map((element) => String(element)).join(", ");
    }
    default:
      return null;
  }
}

/**
 * Format every specification for one product into the
 * `{ definitionKey: displayString | null }` map SpecTable expects.
 * Definitions with no stored row map to null ("Not specified").
 * @param {import("./queries").SpecificationDefinition[]} definitions
 * @param {import("./queries").ProductSpecification[]} rows
 * @returns {{[key: string]: string|null}}
 */
export function formatSpecValues(definitions, rows) {
  const byDefinitionId = new Map(rows.map((row) => [row.spec_definition_id, row]));
  const values = {};
  for (const definition of definitions) {
    values[definition.key] = formatSpecValue(definition, byDefinitionId.get(definition.id));
  }
  return values;
}
