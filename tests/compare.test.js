// Tests for the comparison engine, scoring, URL encoding and tray
// helpers (src/lib/compare/*). All pure functions — no database, no
// browser APIs — so they run with node --test.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  checkComparable,
  classifySpecDifference,
  compareProducts,
} from "../src/lib/compare/engine.js";
import { scoreComparison, selectComparisonWinner } from "../src/lib/compare/scoring.js";
import {
  comparePageHref,
  decodeCompareSlug,
  encodeCompareSlug,
} from "../src/lib/compare/slug.js";
import {
  addTrayItem,
  loadTrayItems,
  removeTrayItem,
  serialiseTrayItems,
  trayItemFromProduct,
} from "../src/lib/compare/tray.js";

// --- Fixtures ---------------------------------------------------------------

const catPhoto = { id: "cat-photo", name: "Photography", slug: "photography" };
const catAcc = {
  id: "cat-acc",
  name: "Computer accessories",
  slug: "computer-accessories",
};
const typeCamera = {
  id: "type-cam",
  category_id: "cat-photo",
  name: "Mirrorless camera",
  slug: "mirrorless-camera",
  segment: null,
};
const typeCameraEntry = { ...typeCamera, id: "type-cam-entry", segment: "Entry-level" };
const typeCameraPro = { ...typeCamera, id: "type-cam-pro", segment: "Professional" };
const typeDock = {
  id: "type-dock",
  category_id: "cat-acc",
  name: "USB-C dock",
  slug: "usb-c-dock",
  segment: null,
};

const product = (overrides) => ({
  id: "p-a",
  category_id: "cat-photo",
  product_type_id: "type-cam",
  brand_id: "b-a",
  name: "Camera A",
  model: "A1",
  slug: "camera-a",
  status: "published",
  verification_status: "verified",
  price_position: "cheaper",
  brands: { name: "Brand A", slug: "brand-a" },
  primary_media: null,
  ...overrides,
});

const camA = product({});
const camB = product({
  id: "p-b",
  name: "Camera B",
  model: "B2",
  slug: "camera-b",
  price_position: "more_expensive",
  brands: { name: "Brand B", slug: "brand-b" },
});
const dock = product({
  id: "p-d",
  category_id: "cat-acc",
  product_type_id: "type-dock",
  name: "Dock X",
  model: "D1",
  slug: "dock-x",
  brands: { name: "Brand D", slug: "brand-d" },
});

const def = (overrides) => ({
  id: "d-x",
  product_type_id: "type-cam",
  key: "test_spec",
  label: "Test spec",
  area: "Imaging",
  data_type: "number",
  unit: null,
  enum_values: null,
  list_element_type: null,
  is_comparable: true,
  is_key_spec: false,
  higher_is_better: null,
  difference_threshold_pct: null,
  display_order: 0,
  ...overrides,
});

const row = (specDefinitionId, values) => ({
  id: `row-${specDefinitionId}`,
  product_id: "p-a",
  spec_definition_id: specDefinitionId,
  value_text: null,
  value_number: null,
  value_boolean: null,
  value_json: null,
  value_display: null,
  is_verified: true,
  ...values,
});

const typesMap = new Map([
  ["type-cam", typeCamera],
  ["type-cam-entry", typeCameraEntry],
  ["type-cam-pro", typeCameraPro],
  ["type-dock", typeDock],
]);
const categoriesMap = new Map([
  ["cat-photo", catPhoto],
  ["cat-acc", catAcc],
]);

// --- URL encoding -----------------------------------------------------------

test("encodeCompareSlug sorts slugs and joins with +", () => {
  assert.equal(
    encodeCompareSlug(["sony-a7-iv", "canon-eos-r6-mark-ii"]),
    "canon-eos-r6-mark-ii+sony-a7-iv",
  );
  assert.equal(encodeCompareSlug(["b", "a"]), "a+b");
});

test("encodeCompareSlug refuses fewer than 2, more than 4, duplicates and bad slugs", () => {
  assert.equal(encodeCompareSlug(["only-one"]), null);
  assert.equal(encodeCompareSlug(["a", "b", "c", "d", "e"]), null);
  assert.equal(encodeCompareSlug(["a", "a"]), null);
  assert.equal(encodeCompareSlug(["a", "Bad_Slug"]), null);
  assert.equal(encodeCompareSlug(["a", "has space"]), null);
  assert.equal(encodeCompareSlug("not-an-array"), null);
});

test("decodeCompareSlug round-trips and rejects malformed slugs", () => {
  assert.deepEqual(decodeCompareSlug("canon-eos-r6-mark-ii+sony-a7-iv"), [
    "canon-eos-r6-mark-ii",
    "sony-a7-iv",
  ]);
  assert.equal(decodeCompareSlug("only-one"), null);
  assert.equal(decodeCompareSlug("a+b+c+d+e"), null);
  assert.equal(decodeCompareSlug("a++b"), null);
  assert.equal(decodeCompareSlug("a+Bad_Slug"), null);
  assert.equal(decodeCompareSlug(""), null);
  assert.equal(decodeCompareSlug(null), null);
});

test("comparePageHref builds the compare URL or null", () => {
  assert.equal(comparePageHref(["camera-b", "camera-a"]), "/compare/camera-a+camera-b");
  assert.equal(comparePageHref(["camera-a"]), null);
});

// --- Same-class rule --------------------------------------------------------

test("checkComparable passes for two products of the same type", () => {
  assert.deepEqual(checkComparable([camA, camB], typesMap, categoriesMap), {
    comparable: true,
    reason: null,
  });
});

test("checkComparable refuses different categories with an explanation", () => {
  const result = checkComparable([camA, dock], typesMap, categoriesMap);
  assert.equal(result.comparable, false);
  assert.match(result.reason, /Photography/);
  assert.match(result.reason, /Computer accessories/);
  assert.match(result.reason, /same category/);
});

test("checkComparable refuses different product types with an explanation", () => {
  const otherCam = product({
    id: "p-c",
    product_type_id: "type-dock",
    category_id: "cat-photo",
    name: "Camera C",
    slug: "camera-c",
  });
  const result = checkComparable([camA, otherCam], typesMap, categoriesMap);
  assert.equal(result.comparable, false);
  assert.match(result.reason, /Mirrorless camera/);
  assert.match(result.reason, /USB-C dock/);
});

test("two products of the same type are comparable even when the type has a segment", () => {
  const entry = product({ id: "p-e", product_type_id: "type-cam-entry", name: "Camera E", slug: "camera-e" });
  const entryTwo = product({ id: "p-f", product_type_id: "type-cam-entry", name: "Camera F", slug: "camera-f" });
  assert.deepEqual(checkComparable([entry, entryTwo], typesMap, categoriesMap), {
    comparable: true,
    reason: null,
  });
});

test("checkComparable needs at least two products", () => {
  assert.equal(checkComparable([camA], typesMap, categoriesMap).comparable, false);
  assert.equal(checkComparable([], typesMap, categoriesMap).comparable, false);
});

// --- Difference classification ----------------------------------------------

test("equal numbers are the same with no leader", () => {
  const definition = def({ data_type: "number", higher_is_better: true });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 24.2 }) },
    { productId: "p-b", row: row("d-x", { value_number: 24.2 }) },
  ]);
  assert.equal(result.status, "same");
  assert.equal(result.margin, 0);
  assert.equal(result.marginPct, 0);
  assert.deepEqual(result.leaderProductIds, []);
});

test("numbers above the threshold differ, with margin and leader", () => {
  const definition = def({
    data_type: "number",
    higher_is_better: true,
    difference_threshold_pct: 5,
  });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 24.2 }) },
    { productId: "p-b", row: row("d-x", { value_number: 45.7 }) },
  ]);
  assert.equal(result.status, "different");
  assert.equal(result.margin, 21.5);
  assert.equal(result.marginPct, 88.84);
  assert.deepEqual(result.leaderProductIds, ["p-b"]);
});

test("numbers below the threshold are similar and name no leader", () => {
  const definition = def({
    data_type: "number",
    higher_is_better: true,
    difference_threshold_pct: 5,
  });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 24.2 }) },
    { productId: "p-b", row: row("d-x", { value_number: 25.0 }) },
  ]);
  assert.equal(result.status, "similar");
  assert.equal(result.marginPct, 3.31);
  assert.deepEqual(result.leaderProductIds, []);
});

test("lower-is-better numbers lead with the smaller value", () => {
  const definition = def({ data_type: "number", higher_is_better: false });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 500 }) },
    { productId: "p-b", row: row("d-x", { value_number: 400 }) },
  ]);
  assert.equal(result.status, "different");
  assert.deepEqual(result.leaderProductIds, ["p-b"]);
});

test("numbers from a zero base differ but have no percentage margin", () => {
  const definition = def({ data_type: "number", higher_is_better: true });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 0 }) },
    { productId: "p-b", row: row("d-x", { value_number: 5 }) },
  ]);
  assert.equal(result.status, "different");
  assert.equal(result.margin, 5);
  assert.equal(result.marginPct, null);
});

test("numbers with no direction have no leader", () => {
  const definition = def({ data_type: "number", higher_is_better: null });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 10 }) },
    { productId: "p-b", row: row("d-x", { value_number: 20 }) },
  ]);
  assert.equal(result.status, "different");
  assert.deepEqual(result.leaderProductIds, []);
});

test("a missing value is missing, never equal or better", () => {
  const definition = def({ data_type: "number", higher_is_better: true });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_number: 24.2 }) },
    { productId: "p-b", row: null },
  ]);
  assert.equal(result.status, "missing");
  assert.equal(result.values[0].display, "24.2");
  assert.equal(result.values[0].present, true);
  assert.equal(result.values[1].display, null);
  assert.equal(result.values[1].present, false);
  assert.deepEqual(result.leaderProductIds, []);
});

test("booleans differ, and the better value leads when a direction is set", () => {
  const definition = def({ data_type: "boolean", higher_is_better: true });
  const different = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_boolean: false }) },
    { productId: "p-b", row: row("d-x", { value_boolean: true }) },
  ]);
  assert.equal(different.status, "different");
  assert.deepEqual(different.leaderProductIds, ["p-b"]);
  const same = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_boolean: true }) },
    { productId: "p-b", row: row("d-x", { value_boolean: true }) },
  ]);
  assert.equal(same.status, "same");
  assert.deepEqual(same.leaderProductIds, []);
});

test("enum and text values differ or match, with no leader", () => {
  const definition = def({ data_type: "enum", enum_values: ["RF", "E"] });
  const different = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_text: "RF" }) },
    { productId: "p-b", row: row("d-x", { value_text: "E" }) },
  ]);
  assert.equal(different.status, "different");
  assert.equal(different.margin, null);
  assert.deepEqual(different.leaderProductIds, []);
});

test("lists compare as sets: order does not matter, unshared items count", () => {
  const definition = def({ data_type: "list", list_element_type: "text" });
  const same = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_json: ["RAID 0", "RAID 1"] }) },
    { productId: "p-b", row: row("d-x", { value_json: ["RAID 1", "RAID 0"] }) },
  ]);
  assert.equal(same.status, "same");
  const different = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_json: ["RAID 0", "RAID 1"] }) },
    { productId: "p-b", row: row("d-x", { value_json: ["RAID 0", "RAID 5", "RAID 6"] }) },
  ]);
  assert.equal(different.status, "different");
  assert.equal(different.margin, 3);
});

test("a non-comparable definition is shown, not classified", () => {
  const definition = def({ data_type: "text", is_comparable: false });
  const result = classifySpecDifference(definition, [
    { productId: "p-a", row: row("d-x", { value_text: "Digic X" }) },
    { productId: "p-b", row: row("d-x", { value_text: "Bionz XR" }) },
  ]);
  assert.equal(result.status, "not-compared");
  assert.equal(result.values[0].display, "Digic X");
  assert.deepEqual(result.leaderProductIds, []);
});

// --- Full comparison ----------------------------------------------------------

const cameraDefs = [
  def({
    id: "d-res",
    key: "sensor_resolution_mp",
    label: "Sensor resolution",
    area: "Imaging",
    data_type: "number",
    unit: "MP",
    is_key_spec: true,
    higher_is_better: true,
    difference_threshold_pct: 5,
  }),
  def({
    id: "d-weight",
    key: "weight_g",
    label: "Weight",
    area: "Design",
    data_type: "number",
    unit: "g",
    higher_is_better: false,
  }),
  def({
    id: "d-ibis",
    key: "has_ibis",
    label: "In-body stabilisation",
    area: "Imaging",
    data_type: "boolean",
    higher_is_better: true,
  }),
  def({
    id: "d-mount",
    key: "lens_mount",
    label: "Lens mount",
    area: "Imaging",
    data_type: "enum",
    enum_values: ["RF", "E"],
    is_key_spec: true,
  }),
  def({
    id: "d-cpu",
    key: "cpu_model",
    label: "CPU model",
    area: "Hardware",
    data_type: "text",
    is_comparable: false,
  }),
];

const cameraSpecs = new Map([
  [
    "p-a",
    [
      row("d-res", { value_number: 24.2 }),
      row("d-weight", { value_number: 500 }),
      row("d-ibis", { value_boolean: true }),
      row("d-mount", { value_text: "RF" }),
      row("d-cpu", { value_text: "Digic X" }),
    ],
  ],
  [
    "p-b",
    [
      row("d-res", { value_number: 45.7 }),
      row("d-weight", { value_number: 400 }),
      row("d-ibis", { value_boolean: false }),
      row("d-mount", { value_text: "E" }),
      row("d-cpu", { value_text: "Bionz XR" }),
    ],
  ],
]);

test("compareProducts classifies every spec and picks the biggest differences", () => {
  const result = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: cameraSpecs,
  });
  assert.equal(result.comparable, true);
  assert.equal(result.rows.length, 5);
  assert.deepEqual(
    result.rows.map((item) => item.status),
    ["different", "different", "different", "different", "not-compared"],
  );
  // Key specs first; within a group the largest relative margin
  // wins. Categorical differences count as a full (100%) difference
  // for ordering, so the lens mount outranks the 89% resolution gap.
  assert.deepEqual(
    result.biggestDifferences.map((item) => item.definition.key),
    ["lens_mount", "sensor_resolution_mp", "has_ibis", "weight_g"],
  );
  assert.equal(result.areas.length, 3);
  const imaging = result.areas.find((area) => area.area === "Imaging");
  // Resolution leads for Camera B, stabilisation for Camera A — one
  // win each, so the area is tied and has no single leader.
  assert.deepEqual(imaging.wins, { "p-a": 1, "p-b": 1 });
  assert.equal(imaging.leaderProductIds, null);
  const design = result.areas.find((area) => area.area === "Design");
  assert.deepEqual(design.leaderProductIds, ["p-b"]);
});

test("compareProducts refuses a cross-type comparison with a reason", () => {
  const result = compareProducts({
    products: [camA, dock],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: cameraSpecs,
  });
  assert.equal(result.comparable, false);
  assert.match(result.reason, /same category/);
  assert.deepEqual(result.rows, []);
});

test("an area with tied wins has no single leader", () => {
  // Camera A leads resolution, Camera B leads stabilisation: one
  // win each in Imaging, so nobody leads the area. Weight is equal,
  // so Design has no leader either.
  const tiedSpecs = new Map([
    [
      "p-a",
      [
        row("d-res", { value_number: 45.7 }),
        row("d-weight", { value_number: 500 }),
        row("d-ibis", { value_boolean: false }),
        row("d-mount", { value_text: "RF" }),
        row("d-cpu", { value_text: "Digic X" }),
      ],
    ],
    [
      "p-b",
      [
        row("d-res", { value_number: 24.2 }),
        row("d-weight", { value_number: 500 }),
        row("d-ibis", { value_boolean: true }),
        row("d-mount", { value_text: "E" }),
        row("d-cpu", { value_text: "Bionz XR" }),
      ],
    ],
  ]);
  const result = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: tiedSpecs,
  });
  const imaging = result.areas.find((area) => area.area === "Imaging");
  assert.deepEqual(imaging.wins, { "p-a": 1, "p-b": 1 });
  assert.equal(imaging.leaderProductIds, null);
  const design = result.areas.find((area) => area.area === "Design");
  assert.deepEqual(design.wins, { "p-a": 0, "p-b": 0 });
  assert.equal(design.leaderProductIds, null);
});

// --- Scoring ------------------------------------------------------------------

test("scoreComparison weights key specs double and names the leader", () => {
  const comparison = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: cameraSpecs,
  });
  const score = scoreComparison(comparison);
  // Camera B leads sensor resolution (key, 2 pts) and weight (1 pt):
  // 3 points. Camera A leads stabilisation (1 pt).
  assert.deepEqual(score.points, { "p-a": 1, "p-b": 3 });
  assert.deepEqual(score.wins, { "p-a": 1, "p-b": 2 });
  assert.equal(score.maxPoints, 4);
  assert.equal(score.countedSpecs, 3);
  assert.deepEqual(score.leaders, ["p-b"]);
  assert.match(score.summary, /Camera B leads/);
  assert.match(score.summary, /key specifications count double/);
  const resolution = score.breakdown.find((entry) => entry.key === "sensor_resolution_mp");
  assert.equal(resolution.weight, 2);
  assert.deepEqual(resolution.leaderProductIds, ["p-b"]);
});

test("scoreComparison reports a tie and no leader when nothing differs", () => {
  const sameSpecs = new Map([
    ["p-a", cameraSpecs.get("p-a")],
    [
      "p-b",
      cameraSpecs.get("p-a").map((item) => ({ ...item, product_id: "p-b" })),
    ],
  ]);
  const comparison = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: sameSpecs,
  });
  const score = scoreComparison(comparison);
  assert.deepEqual(score.points, { "p-a": 0, "p-b": 0 });
  assert.deepEqual(score.leaders, []);
  assert.match(score.summary, /No product leads/);
});

// --- Tray helpers ---------------------------------------------------------------

test("trayItemFromProduct snapshots the fields the tray renders", () => {
  const item = trayItemFromProduct(camA);
  assert.deepEqual(item, {
    id: "p-a",
    slug: "camera-a",
    name: "Camera A",
    model: "A1",
    brandName: "Brand A",
    imageSrc: null,
    imageAlt: null,
  });
});

test("loadTrayItems round-trips, and discards garbage, bad slugs and oversize trays", () => {
  const items = [trayItemFromProduct(camA), trayItemFromProduct(camB)];
  assert.deepEqual(loadTrayItems(serialiseTrayItems(items)), items);
  assert.deepEqual(loadTrayItems("not json"), []);
  assert.deepEqual(loadTrayItems(""), []);
  assert.deepEqual(loadTrayItems(null), []);
  assert.deepEqual(
    loadTrayItems(JSON.stringify([{ ...items[0], slug: "Bad_Slug" }])),
    [],
  );
  const five = Array.from({ length: 5 }, (_, i) => ({
    ...items[0],
    id: `p-${i}`,
    slug: `camera-${i}`,
  }));
  assert.deepEqual(loadTrayItems(JSON.stringify(five)), []);
});

test("addTrayItem adds, de-duplicates and refuses a full tray", () => {
  const itemA = trayItemFromProduct(camA);
  const itemB = trayItemFromProduct(camB);
  const added = addTrayItem([], itemA);
  assert.equal(added.added, true);
  assert.equal(added.reason, null);
  assert.deepEqual(added.items, [itemA]);
  const duplicate = addTrayItem([itemA], itemA);
  assert.equal(duplicate.added, false);
  assert.equal(duplicate.reason, "already-added");
  const full = [itemA, itemB, { ...itemA, id: "p-c", slug: "camera-c" }, { ...itemA, id: "p-d", slug: "camera-d" }];
  const refused = addTrayItem(full, { ...itemA, id: "p-e", slug: "camera-e" });
  assert.equal(refused.added, false);
  assert.equal(refused.reason, "full");
  assert.deepEqual(refused.items, full);
});

test("removeTrayItem removes by slug", () => {
  const items = [trayItemFromProduct(camA), trayItemFromProduct(camB)];
  assert.deepEqual(removeTrayItem(items, "camera-a"), [trayItemFromProduct(camB)]);
  assert.deepEqual(removeTrayItem(items, "camera-z"), items);
});

// --- Final recommendation (winner selection) ----------------------------------

test("selectComparisonWinner picks the product that leads the most areas outright", () => {
  // The camera fixture: Imaging is tied (one win each), Design is led
  // by Camera B, Hardware has no leader. One area with a leader, won
  // by Camera B.
  const comparison = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: cameraDefs,
    specsByProduct: cameraSpecs,
  });
  const winner = selectComparisonWinner(comparison);
  assert.deepEqual(winner.winnerIds, ["p-b"]);
  assert.deepEqual(winner.areaWins, { "p-a": 0, "p-b": 1 });
  assert.deepEqual(winner.areasLed, { "p-a": [], "p-b": ["Design"] });
  assert.equal(winner.areasWithLeader, 1);
  assert.equal(winner.totalAreas, 3);
});

test("selectComparisonWinner declares a two-way tie honestly", () => {
  const tieDefs = [
    def({
      id: "d-res",
      key: "sensor_resolution_mp",
      label: "Sensor resolution",
      area: "Imaging",
      data_type: "number",
      unit: "MP",
      is_key_spec: true,
      higher_is_better: true,
    }),
    def({
      id: "d-weight",
      key: "weight_g",
      label: "Weight",
      area: "Design",
      data_type: "number",
      unit: "g",
      higher_is_better: false,
    }),
  ];
  const tieSpecs = new Map([
    [
      "p-a",
      [
        row("d-res", { value_number: 24.2 }),
        row("d-weight", { value_number: 400 }),
      ],
    ],
    [
      "p-b",
      [
        row("d-res", { value_number: 45.7 }),
        row("d-weight", { value_number: 500 }),
      ],
    ],
  ]);
  const comparison = compareProducts({
    products: [camA, camB],
    productTypes: typesMap,
    categories: categoriesMap,
    definitions: tieDefs,
    specsByProduct: tieSpecs,
  });
  // Camera B leads Imaging, Camera A leads Design — one area each.
  const winner = selectComparisonWinner(comparison);
  assert.deepEqual(winner.winnerIds, ["p-a", "p-b"]);
  assert.deepEqual(winner.areaWins, { "p-a": 1, "p-b": 1 });
  assert.equal(winner.areasWithLeader, 2);
});

test("selectComparisonWinner returns no winner when no area has a leader", () => {
  const winner = selectComparisonWinner({
    products: [camA, camB],
    areas: [
      { area: "Imaging", leaderProductIds: null, wins: { "p-a": 1, "p-b": 1 } },
      { area: "Design", leaderProductIds: null, wins: { "p-a": 0, "p-b": 0 } },
    ],
  });
  assert.deepEqual(winner.winnerIds, []);
  assert.deepEqual(winner.areaWins, { "p-a": 0, "p-b": 0 });
  assert.equal(winner.areasWithLeader, 0);
  assert.equal(winner.totalAreas, 2);
});

test("selectComparisonWinner works for three and four products", () => {
  const camC = product({ id: "p-c", name: "Camera C", slug: "camera-c" });
  const three = selectComparisonWinner({
    products: [camA, camB, camC],
    areas: [
      { area: "Imaging", leaderProductIds: ["p-a"] },
      { area: "Design", leaderProductIds: ["p-a"] },
      { area: "Power", leaderProductIds: ["p-b"] },
      { area: "Build", leaderProductIds: null },
    ],
  });
  assert.deepEqual(three.winnerIds, ["p-a"]);
  assert.deepEqual(three.areaWins, { "p-a": 2, "p-b": 1, "p-c": 0 });
  assert.deepEqual(three.areasLed["p-a"], ["Imaging", "Design"]);

  const camD = product({ id: "p-d", name: "Camera D", slug: "camera-d" });
  const fourTied = selectComparisonWinner({
    products: [camA, camB, camC, camD],
    areas: [
      { area: "Imaging", leaderProductIds: ["p-a"] },
      { area: "Design", leaderProductIds: ["p-b"] },
      { area: "Power", leaderProductIds: null },
    ],
  });
  assert.deepEqual(fourTied.winnerIds, ["p-a", "p-b"]);
  assert.equal(fourTied.areasWithLeader, 2);
  assert.equal(fourTied.totalAreas, 3);
});
