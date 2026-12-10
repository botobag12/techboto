// Tests for the admin spec-definition library
// (src/lib/admin/specs.js) and its Zod schemas
// (src/lib/admin/validation.js).
//
// Mutations run against the in-memory fake client
// (tests/fake-supabase.js): the assertions are that the right rows
// are written, that usage checks refuse before any write, and
// that every successful mutation writes its application-level
// audit row with the actor. specification_definitions has no
// row-level audit trigger (DATABASE_SCHEMA.md §2.19), so the
// explicit app-level row is the only record of these changes.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  adminSpecDefinitionCreateSchema,
  adminSpecDefinitionUpdateSchema,
} from "../src/lib/admin/validation.js";
import {
  createAdminSpecDefinition,
  updateAdminSpecDefinition,
  deleteAdminSpecDefinition,
  countDefinitionUsage,
} from "../src/lib/admin/specs.js";
import { FakeSupabase } from "./fake-supabase.js";

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const TYPE_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const DEF_ENUM = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const DEF_LIST = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const DEF_UNUSED = "ffffffff-ffff-4fff-8fff-ffffffffffff";

/**
 * A seeded fake client: an enum definition and a list definition
 * that are both in use, and one unused definition.
 * @returns {FakeSupabase} The fake client with the fixtures loaded.
 */
function seed() {
  return new FakeSupabase({
    product_types: [
      { id: TYPE_ID, name: "Mirrorless camera", slug: "mirrorless-camera" },
    ],
    specification_definitions: [
      {
        id: DEF_ENUM, product_type_id: TYPE_ID, key: "sensor_size",
        label: "Sensor size", area: "Imaging", data_type: "enum",
        unit: null, enum_values: ["Full-frame", "APS-C"],
        list_element_type: null, is_comparable: true, is_key_spec: true,
        higher_is_better: null, difference_threshold_pct: null,
        display_order: 1, help_text: null,
      },
      {
        id: DEF_LIST, product_type_id: TYPE_ID, key: "ports",
        label: "Ports", area: "Connectivity", data_type: "list",
        unit: null, enum_values: null, list_element_type: "text",
        is_comparable: true, is_key_spec: false,
        higher_is_better: null, difference_threshold_pct: null,
        display_order: 2, help_text: null,
      },
      {
        id: DEF_UNUSED, product_type_id: TYPE_ID, key: "weight_g",
        label: "Weight", area: "General", data_type: "number",
        unit: "g", enum_values: null, list_element_type: null,
        is_comparable: true, is_key_spec: false,
        higher_is_better: false, difference_threshold_pct: null,
        display_order: 3, help_text: null,
      },
    ],
    product_specifications: [
      { id: "spec-1", product_id: "prod-1", spec_definition_id: DEF_ENUM, product_type_id: TYPE_ID, value_text: "Full-frame" },
      { id: "spec-2", product_id: "prod-1", spec_definition_id: DEF_LIST, product_type_id: TYPE_ID, value_list: ["USB-C"] },
    ],
    admin_audit_log: [],
  });
}

test("create schema: a list definition without an element type is rejected", () => {
  const parsed = adminSpecDefinitionCreateSchema.safeParse({
    product_type_id: TYPE_ID,
    key: "ports",
    label: "Ports",
    area: "Connectivity",
    data_type: "list",
    list_element_type: "",
  });
  assert.equal(parsed.success, false);
});

test("create schema: an enum with no allowed values is representable (the V24 state)", () => {
  const parsed = adminSpecDefinitionCreateSchema.safeParse({
    product_type_id: TYPE_ID,
    key: "sensor_size",
    label: "Sensor size",
    area: "Imaging",
    data_type: "enum",
    enum_values: "",
  });
  assert.equal(parsed.success, true);
  assert.deepEqual(parsed.data.enum_values, []);
});

test("create schema: enum values and list element type are null when they do not apply", () => {
  const parsed = adminSpecDefinitionCreateSchema.safeParse({
    product_type_id: TYPE_ID,
    key: "weight_g",
    label: "Weight",
    area: "General",
    data_type: "number",
    unit: "g",
    enum_values: "Full-frame",
    list_element_type: "text",
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.enum_values, null);
  assert.equal(parsed.data.list_element_type, null);
});

test("create schema: a bad machine key is rejected", () => {
  const parsed = adminSpecDefinitionCreateSchema.safeParse({
    product_type_id: TYPE_ID,
    key: "Sensor Size",
    label: "Sensor size",
    area: "Imaging",
    data_type: "text",
  });
  assert.equal(parsed.success, false);
});

test("create: a duplicate (product type, key) is refused", async () => {
  const fake = seed();
  const input = adminSpecDefinitionCreateSchema.parse({
    product_type_id: TYPE_ID,
    key: "sensor_size",
    label: "Sensor size",
    area: "Imaging",
    data_type: "enum",
    enum_values: "Full-frame, APS-C",
  });
  const result = await createAdminSpecDefinition(fake, ADMIN_ID, input);
  assert.equal(result.ok, false);
  assert.match(result.error, /already exists/);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("create: a new definition is stored and audit-logged", async () => {
  const fake = seed();
  const input = adminSpecDefinitionCreateSchema.parse({
    product_type_id: TYPE_ID,
    key: "has_gps",
    label: "GPS",
    area: "General",
    data_type: "boolean",
  });
  const result = await createAdminSpecDefinition(fake, ADMIN_ID, input);
  assert.equal(result.ok, true);
  assert.equal(result.definition.key, "has_gps");
  assert.equal(result.definition.data_type, "boolean");
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "insert");
  assert.equal(audit[0].table_name, "specification_definitions");
  assert.equal(audit[0].actor_id, ADMIN_ID);
  assert.equal(audit[0].record_id, result.definition.id);
});

test("usage: countDefinitionUsage counts stored values", async () => {
  const fake = seed();
  assert.equal(await countDefinitionUsage(fake, DEF_ENUM), 1);
  assert.equal(await countDefinitionUsage(fake, DEF_UNUSED), 0);
});

test("update: changing enum values while in use is refused", async () => {
  const fake = seed();
  const input = adminSpecDefinitionUpdateSchema.parse({
    label: "Sensor size",
    area: "Imaging",
    data_type: "enum",
    enum_values: "Full-frame, APS-C, Medium format",
  });
  const result = await updateAdminSpecDefinition(fake, ADMIN_ID, DEF_ENUM, input);
  assert.equal(result.ok, false);
  assert.match(result.error, /used by 1 stored/);
  const stored = fake.tables.specification_definitions.find(
    (row) => row.id === DEF_ENUM,
  );
  assert.deepEqual(stored.enum_values, ["Full-frame", "APS-C"]);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("update: changing the label while in use is allowed", async () => {
  const fake = seed();
  const input = adminSpecDefinitionUpdateSchema.parse({
    label: "Sensor format",
    area: "Imaging",
    data_type: "enum",
    enum_values: "Full-frame, APS-C",
  });
  const result = await updateAdminSpecDefinition(fake, ADMIN_ID, DEF_ENUM, input);
  assert.equal(result.ok, true);
  assert.equal(result.definition.label, "Sensor format");
  assert.deepEqual(result.definition.enum_values, ["Full-frame", "APS-C"]);
  assert.equal(fake.tables.admin_audit_log.length, 1);
  assert.equal(fake.tables.admin_audit_log[0].action, "update");
});

test("update: changing enum values while unused is allowed", async () => {
  const fake = seed();
  const input = adminSpecDefinitionUpdateSchema.parse({
    label: "Weight",
    area: "General",
    data_type: "number",
    unit: "g",
  });
  const result = await updateAdminSpecDefinition(
    fake,
    ADMIN_ID,
    DEF_UNUSED,
    input,
  );
  assert.equal(result.ok, true);
});

test("delete: a definition in use is refused", async () => {
  const fake = seed();
  const result = await deleteAdminSpecDefinition(fake, ADMIN_ID, DEF_LIST);
  assert.equal(result.ok, false);
  assert.match(result.error, /used by 1 stored/);
  assert.equal(fake.tables.specification_definitions.length, 3);
  assert.equal(fake.tables.admin_audit_log.length, 0);
});

test("delete: an unused definition is removed and audit-logged", async () => {
  const fake = seed();
  const result = await deleteAdminSpecDefinition(fake, ADMIN_ID, DEF_UNUSED);
  assert.equal(result.ok, true);
  assert.equal(fake.tables.specification_definitions.length, 2);
  const audit = fake.tables.admin_audit_log;
  assert.equal(audit.length, 1);
  assert.equal(audit[0].action, "delete");
  assert.equal(audit[0].previous_values.key, "weight_g");
});
