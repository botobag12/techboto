// Tests for the device-profile mapping
// (src/lib/compatibility/device-profiles.js). Pure functions — no
// database, no browser APIs — so these run with node --test.
//
// Run with: npm test
//
// Fixtures are invented laptops only, never real product names.

import test from "node:test";
import assert from "node:assert/strict";
import {
  profileSpecsToDeviceSpecs,
  profileSummary,
  profilesForCategory,
} from "../src/lib/compatibility/device-profiles.js";
import { fetchPublicDeviceProfiles } from "../src/lib/compatibility/device-profile-queries.js";
import { COMPATIBILITY_WORKFLOWS } from "../src/lib/compatibility/workflows.js";
import { FakeSupabase } from "./fake-supabase.js";

const accessoriesWorkflow = COMPATIBILITY_WORKFLOWS["computer-accessories"];
const nasWorkflow = COMPATIBILITY_WORKFLOWS["nas-storage"];

const profile = (overrides = {}) => ({
  id: "profile-1",
  name: "Test Laptop 14 (2025)",
  category_id: "cat-acc",
  specs: {
    host_connection: "Thunderbolt 4",
    thunderbolt_version: "Thunderbolt 4",
    power_delivery_w: 65,
    max_displays: 2,
    max_display_resolution: "4K",
    os_support: "Windows",
    ethernet_speed: "None",
  },
  ...overrides,
});

test("profile specs map to device specs for the workflow", () => {
  assert.deepEqual(profileSpecsToDeviceSpecs(profile(), accessoriesWorkflow), {
    host_connection: "Thunderbolt 4",
    thunderbolt_version: "Thunderbolt 4",
    power_delivery_w: 65,
    max_displays: 2,
    max_display_resolution: "4K",
    os_support: "Windows",
    ethernet_speed: "None",
  });
});

test("a profile missing a spec leaves that feature out, never guessed", () => {
  const sparse = profile({
    specs: {
      host_connection: "Thunderbolt 4",
      power_delivery_w: 65,
      os_support: "macOS",
    },
  });
  assert.deepEqual(
    profileSpecsToDeviceSpecs(sparse, accessoriesWorkflow),
    {
      host_connection: "Thunderbolt 4",
      power_delivery_w: 65,
      os_support: "macOS",
    },
  );
});

test("a value the workflow does not allow is dropped", () => {
  const bad = profile({
    specs: {
      host_connection: "Thunderbolt 5",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 65,
      max_displays: 2,
      max_display_resolution: "4K",
      os_support: "Windows",
    },
  });
  const mapped = profileSpecsToDeviceSpecs(bad, accessoriesWorkflow);
  assert.equal(mapped.host_connection, undefined);
  assert.equal(mapped.thunderbolt_version, "Thunderbolt 4");
});

test("a number outside the workflow range is dropped", () => {
  const over = profile({
    specs: { power_delivery_w: 500, os_support: "Windows" },
  });
  const mapped = profileSpecsToDeviceSpecs(over, accessoriesWorkflow);
  assert.equal(mapped.power_delivery_w, undefined);
  assert.equal(mapped.os_support, "Windows");
});

test("spec keys the workflow does not ask for are dropped", () => {
  const extra = profile({
    specs: {
      host_connection: "USB-C",
      os_support: "Linux",
      drive_interface: "NVMe",
      favourite_colour: "blue",
    },
  });
  assert.deepEqual(
    profileSpecsToDeviceSpecs(extra, accessoriesWorkflow),
    { host_connection: "USB-C", os_support: "Linux" },
  );
});

test("a profile for another category maps nothing for this workflow", () => {
  assert.deepEqual(
    profileSpecsToDeviceSpecs(profile(), nasWorkflow),
    {},
  );
});

test("no profile or no workflow maps to no specs", () => {
  assert.deepEqual(profileSpecsToDeviceSpecs(null, accessoriesWorkflow), {});
  assert.deepEqual(profileSpecsToDeviceSpecs(profile(), null), {});
});

test("profile summary lists the recorded key specs only", () => {
  assert.equal(
    profileSummary(profile()),
    "Thunderbolt 4 · 65 W · Windows · 2 displays · 4K",
  );
  const sparse = profile({
    specs: { host_connection: "USB-C", os_support: "macOS" },
  });
  assert.equal(profileSummary(sparse), "USB-C · macOS");
  assert.equal(profileSummary(profile({ specs: {} })), "");
  assert.equal(profileSummary(null), "");
});

test("profiles are filtered to the product category", () => {
  const profiles = [
    profile({ id: "a", category_id: "cat-acc" }),
    profile({ id: "b", category_id: "cat-nas" }),
    profile({ id: "c", category_id: "cat-acc" }),
  ];
  assert.deepEqual(
    profilesForCategory(profiles, "cat-acc").map((item) => item.id),
    ["a", "c"],
  );
  assert.deepEqual(profilesForCategory(profiles, "cat-photo"), []);
  assert.deepEqual(profilesForCategory(null, "cat-acc"), []);
});

test("a category slug matches nothing — callers must pass the category id", () => {
  // Regression: the product page once passed the category slug
  // ("computer-accessories") where this filter expects the
  // category_id UUID, so the picker silently showed no laptops.
  const profiles = [profile({ id: "a", category_id: "cat-acc" })];
  assert.deepEqual(profilesForCategory(profiles, "computer-accessories"), []);
});

// --- fetchPublicDeviceProfiles ---------------------------------------------

const ADMIN_ID = "11111111-1111-4111-8111-111111111111";
const VISITOR_ID = "22222222-2222-4222-8222-222222222222";

/**
 * A fake Supabase seeded with one admin account, one visitor
 * account, two admin-owned profiles and one visitor-owned
 * profile.
 * @returns {FakeSupabase}
 */
function seededFake() {
  return new FakeSupabase({
    user_accounts: [
      { id: ADMIN_ID, display_name: "Owner", role: "admin" },
      { id: VISITOR_ID, display_name: "Visitor", role: "user" },
    ],
    device_profiles: [
      {
        id: "profile-b",
        user_id: ADMIN_ID,
        name: "Beta Laptop",
        category_id: "cat-acc",
        specs: { host_connection: "USB-C", os_support: "Windows" },
      },
      {
        id: "profile-a",
        user_id: ADMIN_ID,
        name: "Alpha Laptop",
        category_id: "cat-acc",
        specs: { host_connection: "Thunderbolt 4", os_support: "macOS" },
      },
      {
        id: "profile-visitor",
        user_id: VISITOR_ID,
        name: "Visitor Laptop",
        category_id: "cat-acc",
        specs: { host_connection: "USB-C", os_support: "Linux" },
      },
    ],
  });
}

test("only admin-owned profiles are returned, in name order", async () => {
  const found = await fetchPublicDeviceProfiles(seededFake());
  assert.deepEqual(
    found.map((item) => item.name),
    ["Alpha Laptop", "Beta Laptop"],
  );
});

test("the owner's auth id never leaves the server", async () => {
  const found = await fetchPublicDeviceProfiles(seededFake());
  for (const item of found) {
    assert.equal(item.user_id, undefined);
    assert.equal("user_id" in item, false);
  }
});

test("no admin account means no public profiles", async () => {
  const fake = new FakeSupabase({
    user_accounts: [{ id: VISITOR_ID, display_name: "Visitor", role: "user" }],
    device_profiles: [
      {
        id: "profile-visitor",
        user_id: VISITOR_ID,
        name: "Visitor Laptop",
        category_id: "cat-acc",
        specs: {},
      },
    ],
  });
  assert.deepEqual(await fetchPublicDeviceProfiles(fake), []);
});
