// Fixture tests for the spec-value validation contract
// (DATABASE_SCHEMA.md §8). Every fixture here is also a fixture in
// supabase/tests/triggers_validation.sql (V1–V24), submitted to the
// database trigger validate_product_specification(); a fixture must
// pass or fail identically in both layers. When a rule changes, both
// layers change in the same commit.
//
// Two fixtures are NOT in this file: V18 (unknown spec definition)
// and V19 (definition from another product type). Those are
// handler-level checks (fetch the definition, 400 when missing;
// verify the definition's product_type_id equals the product's) and
// are enforced in the database by the trigger's lookup and the
// composite foreign key — they are covered by the SQL script, not by
// the value schema, which assumes a valid, owned definition.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSpecValueSchema,
  isValidCalendarDate,
} from "../src/lib/utils/validation.js";

// Definitions mirror the live rows used by the SQL script: the
// mirrorless-camera definitions for the seeded types, and the three
// temporary definitions the SQL script creates for the types the
// seed data does not cover (text, date, list of numbers).
const definitions = {
  text: {
    key: "test_text_note",
    data_type: "text",
    enum_values: null,
    list_element_type: null,
  },
  number: {
    key: "sensor_resolution_mp",
    data_type: "number",
    enum_values: null,
    list_element_type: null,
  },
  boolean: {
    key: "has_ibis",
    data_type: "boolean",
    enum_values: null,
    list_element_type: null,
  },
  enum: {
    key: "sensor_size",
    data_type: "enum",
    enum_values: [
      "Full-frame",
      "APS-C",
      "Micro Four Thirds",
      "Medium format",
      "1-inch",
    ],
    list_element_type: null,
  },
  date: {
    key: "test_date_note",
    data_type: "date",
    enum_values: null,
    list_element_type: null,
  },
  listText: {
    key: "memory_card_slots",
    data_type: "list",
    enum_values: null,
    list_element_type: "text",
  },
  listNumber: {
    key: "test_number_list",
    data_type: "list",
    enum_values: null,
    list_element_type: "number",
  },
  enumNoValues: {
    key: "test_enum_no_values",
    data_type: "enum",
    // No allowed values. NULL is unrepresentable in the database (the
    // enum CHECK forbids it), so the fixture uses the empty array —
    // the state both layers must reject every value for.
    enum_values: [],
    list_element_type: null,
  },
};

// [fixture id, definition key, input, expected to pass]
// The ids match supabase/tests/triggers_validation.sql.
const fixtures = [
  ["V1", "text", { value_text: "TEST note" }, true],
  ["V2", "text", { value_number: 42 }, false],
  ["V3", "number", { value_number: 24.2 }, true],
  ["V4", "number", { value_text: "24.2" }, false],
  ["V5", "boolean", { value_boolean: true }, true],
  ["V6", "boolean", { value_text: "yes" }, false],
  ["V7", "enum", { value_text: "Full-frame" }, true],
  ["V8", "enum", { value_text: "Banana" }, false],
  ["V9", "enum", { value_number: 1 }, false],
  ["V10", "date", { value_text: "2026-01-15" }, true],
  ["V11", "date", { value_text: "15/01/2026" }, false],
  ["V12", "date", { value_text: "2026-02-30" }, false],
  ["V13", "listText", { value_json: ["SD", "CFexpress"] }, true],
  ["V14", "listText", { value_json: ["SD", 42] }, false],
  ["V15", "listText", { value_json: "not-an-array" }, false],
  ["V16", "listNumber", { value_json: [1, 2, 3] }, true],
  ["V17", "listNumber", { value_json: [1, "two"] }, false],
  ["V20", "text", { value_text: "TEST note", value_number: 42 }, false],
  ["V21", "number", {}, false],
  ["V24", "enumNoValues", { value_text: "Full-frame" }, false],
];

for (const [id, defKey, input, shouldPass] of fixtures) {
  test(`${id}: ${defKey} ${JSON.stringify(input)} -> ${shouldPass ? "pass" : "fail"}`, () => {
    const schema = buildSpecValueSchema(definitions[defKey]);
    const result = schema.safeParse(input);
    assert.equal(
      result.success,
      shouldPass,
      `${id} expected ${shouldPass ? "pass" : "fail"} but got ${result.success ? "pass" : "fail"}: ${JSON.stringify(result.error?.issues ?? result.data)}`,
    );
  });
}

// V22/V23 are updates, not inserts: the same schema governs them, so
// they are covered by the insert fixtures above (V4 for the invalid
// update, V3 for the valid one). These two tests pin the update path
// explicitly instead.
test("V22: UPDATE to an invalid value is rejected", () => {
  const schema = buildSpecValueSchema(definitions.number);
  const result = schema.safeParse({ value_text: "not a number" });
  assert.equal(result.success, false);
});

test("V23: UPDATE to another valid value is accepted", () => {
  const schema = buildSpecValueSchema(definitions.number);
  const result = schema.safeParse({ value_number: 33.0 });
  assert.equal(result.success, true);
});

// The date helper, pinned directly (the trigger's date branch has
// two separate checks: shape, then real-date).
test("isValidCalendarDate", () => {
  assert.equal(isValidCalendarDate("2026-01-15"), true);
  assert.equal(isValidCalendarDate("2026-02-30"), false);
  assert.equal(isValidCalendarDate("2024-02-29"), true);
  assert.equal(isValidCalendarDate("2026-02-29"), false);
  assert.equal(isValidCalendarDate("15/01/2026"), false);
  assert.equal(isValidCalendarDate("2026-13-01"), false);
});
