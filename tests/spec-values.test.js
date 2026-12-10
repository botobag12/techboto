// Tests for the specification display formatter
// (src/lib/products/spec-values.js). These are pure functions over the
// stored typed values, so they are tested without a database.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import { formatSpecValue, formatSpecValues } from "../src/lib/products/spec-values.js";

const def = (dataType, extra = {}) => ({
  key: "test_spec",
  data_type: dataType,
  ...extra,
});

const row = (values) => ({
  value_text: null,
  value_number: null,
  value_boolean: null,
  value_json: null,
  value_display: null,
  ...values,
});

test("text, enum and date values pass through value_text", () => {
  assert.equal(formatSpecValue(def("text"), row({ value_text: "Black" })), "Black");
  assert.equal(
    formatSpecValue(def("enum"), row({ value_text: "Full-frame" })),
    "Full-frame",
  );
  assert.equal(
    formatSpecValue(def("date"), row({ value_text: "2026-03-01" })),
    "2026-03-01",
  );
});

test("number values render as plain strings", () => {
  assert.equal(formatSpecValue(def("number"), row({ value_number: 24.2 })), "24.2");
  assert.equal(formatSpecValue(def("number"), row({ value_number: 4 })), "4");
});

test("boolean values render as Yes / No", () => {
  assert.equal(formatSpecValue(def("boolean"), row({ value_boolean: true })), "Yes");
  assert.equal(formatSpecValue(def("boolean"), row({ value_boolean: false })), "No");
});

test("list values join with commas; an empty list is None, not Not specified", () => {
  assert.equal(
    formatSpecValue(def("list"), row({ value_json: ["RAID 0", "RAID 1"] })),
    "RAID 0, RAID 1",
  );
  assert.equal(
    formatSpecValue(def("list"), row({ value_json: [1, 2, 4] })),
    "1, 2, 4",
  );
  assert.equal(formatSpecValue(def("list"), row({ value_json: [] })), "None");
});

test("value_display overrides the stored value", () => {
  assert.equal(
    formatSpecValue(def("number"), row({ value_number: 24.2, value_display: "24.2 MP" })),
    "24.2 MP",
  );
});

test("missing values return null so the page shows Not specified", () => {
  assert.equal(formatSpecValue(def("text"), null), null);
  assert.equal(formatSpecValue(def("text"), undefined), null);
  assert.equal(formatSpecValue(def("number"), row({})), null);
  assert.equal(formatSpecValue(def("boolean"), row({})), null);
  assert.equal(formatSpecValue(def("list"), row({})), null);
});

test("formatSpecValues maps every definition, missing rows to null", () => {
  const definitions = [
    { id: "d1", key: "sensor_resolution", data_type: "number" },
    { id: "d2", key: "has_ibis", data_type: "boolean" },
    { id: "d3", key: "lens_mount", data_type: "enum" },
  ];
  const rows = [
    { spec_definition_id: "d1", value_number: 24.2, value_display: null },
    { spec_definition_id: "d2", value_boolean: true, value_display: null },
  ];
  assert.deepEqual(formatSpecValues(definitions, rows), {
    sensor_resolution: "24.2",
    has_ibis: "Yes",
    lens_mount: null,
  });
});
