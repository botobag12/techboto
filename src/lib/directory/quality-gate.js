/**
 * Quality gate for directory candidates.
 *
 * The gate only ever *recommends* what a human may consider next:
 * reject, quarantine, basic-listing candidate, or detailed-research
 * candidate. It has no publish path — `autoPublish` is hard-false in
 * config and every decision carries `requiresHumanApproval: true`.
 * Basic listings stay noindex/out-of-sitemap; only a detailed,
 * verified profile may become indexable (see join.js).
 */
import { QUALITY_GATE, getDiscoverySource } from "./config.js";
import { isValidSlug } from "./normalize.js";

function sourceAgeDays(sources, now) {
  const dates = (sources ?? [])
    .map((s) => Date.parse(s.accessedAt ?? ""))
    .filter((t) => Number.isFinite(t));
  if (!dates.length) return null;
  return Math.floor((now - Math.max(...dates)) / 86_400_000);
}

/**
 * Score a normalised candidate and decide its next human step.
 * @param {object} candidate normalised candidate (normalize.js)
 * @param {object} [options]
 * @param {string[]} [options.problems] normalisation problems
 * @param {boolean} [options.duplicate] identity already in catalogue
 * @param {Date} [options.now]
 */
export function assessCandidate(candidate, options = {}) {
  const now = (options.now ?? new Date()).getTime();
  const blockers = [];
  const warnings = [];
  let score = 0;

  if (!candidate) {
    return {
      decision: "reject",
      score: 0,
      blockers: ["no-candidate"],
      warnings,
      requiresHumanApproval: true,
      autoPublish: false,
      indexable: false,
    };
  }

  const source = getDiscoverySource(candidate.sourceId);
  if (!source) blockers.push("unknown-source");
  if (options.duplicate) blockers.push("duplicate-identity");
  for (const problem of options.problems ?? []) {
    if (problem === "unmapped-product-type") warnings.push(problem);
    else if (problem !== "implausible-foundation-year") blockers.push(problem);
    else warnings.push(problem);
  }

  if (candidate.name) score += 20;
  else blockers.push("missing-name");
  if (isValidSlug(candidate.slug)) score += 10;
  else blockers.push("invalid-slug");

  if (candidate.entityType === "product") {
    if (candidate.brandName) score += 15;
    else blockers.push("missing-brand");
    if (candidate.model) score += 15;
    else warnings.push("missing-model");
    if (candidate.productTypeSlug) score += 10;
    else warnings.push("missing-product-type");
    if (candidate.ecosystems?.length) score += 5;
  } else {
    if (candidate.officialWebsiteUrl) score += 15;
    else warnings.push("missing-official-website");
    if (candidate.headquarters) score += 5;
    if (candidate.foundationYear) score += 5;
    if (candidate.countries?.length) score += 5;
  }

  const sources = candidate.sources ?? [];
  if (sources.length) score += 10;
  else blockers.push("missing-provenance");
  if (sources.some((s) => s.official)) score += 10;
  else warnings.push("no-official-source");
  if ((candidate.externalIds ?? []).length) score += 5;

  const age = sourceAgeDays(sources, now);
  if (age !== null && age > QUALITY_GATE.maxSourceAgeDays) {
    warnings.push("stale-source");
    score -= 10;
  }
  if (source?.republish === "manual-verification-only") {
    blockers.push("source-is-manual-reference-only");
  }

  score = Math.max(0, Math.min(100, score));

  let decision;
  if (blockers.length) {
    decision = blockers.includes("duplicate-identity") ? "reject" : "quarantine";
  } else if (
    score >= QUALITY_GATE.detailedMinScore &&
    sources.some((s) => s.official)
  ) {
    decision = "detailed-candidate";
  } else if (score >= QUALITY_GATE.basicMinScore) {
    decision = "basic-candidate";
  } else {
    decision = "quarantine";
    warnings.push("below-basic-threshold");
  }

  return {
    decision,
    score,
    blockers: [...new Set(blockers)],
    warnings: [...new Set(warnings)],
    requiresHumanApproval: true,
    autoPublish: false,
    // Even a perfect candidate is not indexable from staging.
    indexable: false,
    nextStep:
      decision === "detailed-candidate"
        ? "Human research against official sources, then Sanity draft + Supabase draft."
        : decision === "basic-candidate"
          ? "Human may approve a noindex basic listing with source label."
          : decision === "reject"
            ? "Do not list; keep provenance for de-duplication."
            : "Hold in staging until blockers/warnings are resolved.",
  };
}
