// Tests for the pure compatibility-result animation helpers
// (src/lib/compatibility/result-animation.js). The helpers are
// pure — no React, no DOM — so the numbers behind the count-up
// and the row stagger can be checked exactly here. The component
// that uses them (CompatibilityResult) is JSX and cannot be
// imported by the plain `node --test` runner.
//
// Run with: npm test

import test from "node:test";
import assert from "node:assert/strict";
import {
  countUpValue,
  easeOutCubic,
  featureRowDelay,
  prefersReducedMotion,
} from "../src/lib/compatibility/result-animation.js";

test("count-up: starts at 0 and lands exactly on the target", () => {
  assert.equal(countUpValue(0, 600, 82), 0);
  assert.equal(countUpValue(600, 600, 82), 82);
  // Past the end it stays on the target, never beyond it.
  assert.equal(countUpValue(900, 600, 82), 82);
  // Before the start it is 0, and a zero target is always 0.
  assert.equal(countUpValue(-50, 600, 82), 0);
  assert.equal(countUpValue(300, 600, 0), 0);
  // A zero-length count-up jumps straight to the target.
  assert.equal(countUpValue(0, 0, 82), 82);
});

test("count-up: eases out — most of the way there by halfway", () => {
  // easeOutCubic(0.5) = 1 - 0.5^3 = 0.875, so at 300ms of 600ms
  // an 80-point score already reads 70.
  assert.equal(countUpValue(300, 600, 80), 70);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  // Easing never overshoots or goes backwards.
  assert.ok(easeOutCubic(0.25) > 0.25);
  assert.ok(easeOutCubic(0.25) < easeOutCubic(0.75));
});

test("row stagger: 50ms apart, capped at 400ms", () => {
  assert.equal(featureRowDelay(0), 0);
  assert.equal(featureRowDelay(1), 50);
  assert.equal(featureRowDelay(3), 150);
  assert.equal(featureRowDelay(8), 400);
  assert.equal(featureRowDelay(20), 400);
});

test("reduced motion: false outside a browser", () => {
  // In node there is no window, so the helper reports no
  // preference — animation only ever enhances, never gates.
  assert.equal(prefersReducedMotion(), false);
});
