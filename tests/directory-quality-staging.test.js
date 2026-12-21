import test from "node:test";
import assert from "node:assert/strict";
import {
  QUALITY_GATE,
  enabledDiscoverySources,
  isAllowedDiscoveryHost,
} from "../src/lib/directory/config.js";
import {
  mergeCandidate,
  normalizeCandidate,
  slugify,
} from "../src/lib/directory/normalize.js";
import { assessCandidate } from "../src/lib/directory/quality-gate.js";
import {
  listingVisibility,
  transitionCandidate,
} from "../src/lib/directory/staging.js";

const officialProduct = {
  sourceId: "matter-dcl",
  entityType: "product",
  name: "Example Sensor",
  brandName: "Example",
  model: "EX-1",
  productTypeSlug: "smart-sensor",
  ecosystems: ["matter", "thread", "not-a-thing"],
  countries: ["gb", "US", "GB", "USA", ""],
  externalIds: [{ system: "matter-vid-pid", value: "123:456" }],
  sources: [
    {
      sourceId: "matter-dcl",
      url: "https://example.com/cert",
      title: "Certificate",
      accessedAt: "2026-12-01",
      official: true,
    },
  ],
};

test("discovery is off by default and manual sources cannot be enabled", () => {
  assert.deepEqual(enabledDiscoverySources(undefined), []);
  assert.deepEqual(enabledDiscoverySources(""), []);
  assert.deepEqual(
    enabledDiscoverySources("wikidata, zwave-catalogue, bogus"),
    ["wikidata"],
  );
  assert.equal(QUALITY_GATE.autoPublish, false);
  assert.equal(QUALITY_GATE.basicIndexable, false);
  assert.equal(isAllowedDiscoveryHost("query.wikidata.org"), true);
  assert.equal(isAllowedDiscoveryHost("evil.example.com"), false);
});

test("normalize: canonical candidate, vocabulary and countries cleaned", () => {
  const { candidate, problems } = normalizeCandidate(officialProduct);
  assert.deepEqual(problems, []);
  assert.equal(candidate.slug, "example-sensor");
  assert.deepEqual(candidate.ecosystems, ["matter", "thread"]);
  assert.deepEqual(candidate.countries, ["GB", "US"]);
  assert.equal(candidate.tier, "staging");
  assert.equal(candidate.indexable, false);
  assert.match(candidate.identityKey, /^product\|matter-vid-pid:123:456$/);
  assert.equal(slugify("Müller & Söhne"), "muller-and-sohne");
});

test("normalize: unsafe URLs and implausible years are dropped", () => {
  const { candidate, problems } = normalizeCandidate({
    sourceId: "wikidata",
    entityType: "brand",
    name: "Example",
    foundationYear: 1200,
    officialWebsiteUrl: "javascript:alert(1)",
    sources: [{ sourceId: "wikidata", url: "ftp://example.com/x" }],
  });
  assert.equal(candidate.officialWebsiteUrl, null);
  assert.equal(candidate.foundationYear, null);
  assert.equal(candidate.sources.length, 0);
  assert.ok(problems.includes("implausible-foundation-year"));
});

test("quality gate: strong official candidate still needs a human", () => {
  const { candidate, problems } = normalizeCandidate(officialProduct);
  const result = assessCandidate(candidate, {
    problems,
    now: new Date("2026-12-21"),
  });
  assert.equal(result.decision, "detailed-candidate");
  assert.equal(result.requiresHumanApproval, true);
  assert.equal(result.autoPublish, false);
  assert.equal(result.indexable, false);
});

test("quality gate: duplicates rejected, missing provenance quarantined", () => {
  const { candidate } = normalizeCandidate(officialProduct);
  assert.equal(
    assessCandidate(candidate, { duplicate: true }).decision,
    "reject",
  );
  const bare = normalizeCandidate({
    sourceId: "wikidata",
    entityType: "brand",
    name: "No Sources Ltd",
  }).candidate;
  const result = assessCandidate(bare);
  assert.equal(result.decision, "quarantine");
  assert.ok(result.blockers.includes("missing-provenance"));
});

test("staging: system actor can never reach a public state", () => {
  const candidate = { status: "basic-candidate" };
  const system = transitionCandidate(candidate, "basic-approved", {
    type: "system",
    id: "discovery-job",
  });
  assert.equal(system.ok, false);
  assert.equal(system.error, "human-actor-required");

  const noApproval = transitionCandidate(candidate, "basic-approved", {
    type: "human",
    id: "rahat",
  });
  assert.equal(noApproval.ok, false);
  assert.equal(noApproval.error, "approval-record-required");

  const approved = transitionCandidate(
    candidate,
    "basic-approved",
    { type: "human", id: "rahat" },
    { approvedBy: "rahat", approvedAt: "2026-12-21T00:00:00Z" },
  );
  assert.equal(approved.ok, true);
  assert.equal(approved.audit.from, "basic-candidate");

  // No skipping the draft/approval path into detailed-published.
  assert.equal(
    transitionCandidate({ status: "discovered" }, "detailed-published", {
      type: "human",
      id: "rahat",
    }).ok,
    false,
  );
});

test("visibility: basic is public but never indexable or in sitemap", () => {
  assert.deepEqual(listingVisibility("basic-approved"), {
    tier: "basic",
    public: true,
    indexable: false,
    inSitemap: false,
  });
  assert.equal(listingVisibility("discovered").public, false);
  assert.equal(listingVisibility("detailed-published").indexable, true);
});

test("merge: discovery fills blanks, never promotes or overwrites", () => {
  const existing = {
    ...normalizeCandidate(officialProduct).candidate,
    summary: "Human-written summary",
    status: "basic-approved",
    tier: "basic",
    indexable: false,
  };
  const incoming = normalizeCandidate({
    ...officialProduct,
    summary: "Discovered summary",
    headquarters: "Example City",
  }).candidate;
  const merged = mergeCandidate(existing, incoming);
  assert.equal(merged.summary, "Human-written summary");
  assert.equal(merged.status, "basic-approved");
  assert.equal(merged.indexable, false);
});
