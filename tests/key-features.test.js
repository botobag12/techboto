import { test } from "node:test";
import assert from "node:assert/strict";
import { getKeyFeatures } from "../src/lib/products/key-features.js";

const def = (overrides) => ({
  key: "host",
  label: "Host connection",
  unit: null,
  is_key_spec: false,
  ...overrides,
});

test("only key specifications with a recorded value are features", () => {
  const definitions = [
    def({ key: "host", label: "Host connection", is_key_spec: true }),
    def({ key: "power", label: "Power delivery", unit: "W", is_key_spec: true }),
    def({ key: "weight", label: "Weight", unit: "g", is_key_spec: false }),
  ];
  const features = getKeyFeatures(definitions, {
    host: "Thunderbolt 4",
    power: "100",
    weight: "450",
  });
  assert.deepEqual(features, [
    { key: "host", label: "Host connection", value: "Thunderbolt 4" },
    { key: "power", label: "Power delivery (W)", value: "100" },
  ]);
});

test("a key specification with no value is left out, never invented", () => {
  const definitions = [
    def({ key: "host", is_key_spec: true }),
    def({ key: "power", label: "Power delivery", unit: "W", is_key_spec: true }),
  ];
  assert.deepEqual(
    getKeyFeatures(definitions, { host: null, power: "" }),
    [],
  );
  assert.deepEqual(getKeyFeatures(definitions, {}), []);
});

test("no key specifications means no features", () => {
  assert.deepEqual(
    getKeyFeatures([def({ key: "host" }), def({ key: "power" })], {
      host: "USB-C",
      power: "65",
    }),
    [],
  );
});

test("features keep definition order", () => {
  const definitions = [
    def({ key: "b", label: "Second", is_key_spec: true }),
    def({ key: "a", label: "First", is_key_spec: true }),
  ];
  assert.deepEqual(
    getKeyFeatures(definitions, { a: "1", b: "2" }).map((f) => f.key),
    ["b", "a"],
  );
});
