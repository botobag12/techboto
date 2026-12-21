import assert from "node:assert/strict";
import test from "node:test";

import {
  brandCoverage,
  completenessStatus,
  rankExpansionQueue,
  waveCapacity,
} from "../src/lib/directory/completeness.js";

test("unknown denominator never invents a percentage", () => {
  const coverage = brandCoverage({ publishedModels: 2, draftModels: 0 });
  assert.equal(coverage.publishedPct, null);
  assert.equal(coverage.remaining, null);
  assert.equal(coverage.status, "not-audited");
});

test("two flagships of a large catalogue reads flagships-only", () => {
  const coverage = brandCoverage({
    expectedCurrentModels: 80,
    publishedModels: 2,
    draftModels: 0,
  });
  assert.equal(coverage.publishedPct, 2.5);
  assert.equal(coverage.remaining, 78);
  assert.equal(coverage.status, "flagships-only");
});

test("status thresholds", () => {
  assert.equal(completenessStatus(96, 96), "complete-current");
  assert.equal(completenessStatus(80, 80), "substantially-complete");
  assert.equal(completenessStatus(40, 40), "partial");
  assert.equal(completenessStatus(null, 0), "not-audited");
});

test("expansion queue ranks biggest absolute gap first", () => {
  const queue = rankExpansionQueue([
    { slug: "small", expectedCurrentModels: 10, publishedModels: 8 },
    { slug: "huge", expectedCurrentModels: 200, publishedModels: 2 },
    { slug: "unaudited", publishedModels: 0 },
  ]);
  assert.equal(queue[0].slug, "huge");
  assert.equal(queue[1].slug, "small");
  assert.equal(queue[2].coverage.status, "not-audited");
});

test("wave capacity separates detailed from basic throughput", () => {
  assert.deepEqual(waveCapacity({ researcherDays: 5 }), {
    detailed: 20,
    basic: 125,
  });
});
