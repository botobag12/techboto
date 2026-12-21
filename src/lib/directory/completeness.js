/**
 * Catalogue completeness maths (internal operations only).
 *
 * "Every brand and product" is tracked per brand against the
 * brand's own official catalogue denominator
 * (brand_catalogue_coverage.expected_current_models, migration
 * 0021). These helpers never render publicly: no listing totals in
 * UI, API or marketing copy.
 */

export const COMPLETENESS_STATUSES = [
  "not-audited",
  "flagships-only",
  "partial",
  "substantially-complete",
  "complete-current",
  "legacy-only",
];

/**
 * Coverage of one brand. Unknown denominator stays unknown —
 * never invent a percentage.
 * @param {{expectedCurrentModels?: number|null, publishedModels?: number, draftModels?: number}} input
 */
export function brandCoverage(input = {}) {
  const expected = input.expectedCurrentModels ?? null;
  const published = input.publishedModels ?? 0;
  const draft = input.draftModels ?? 0;
  if (expected === null || expected === 0) {
    return {
      expected,
      published,
      draft,
      publishedPct: null,
      knownPct: null,
      remaining: null,
      status: "not-audited",
    };
  }
  const publishedPct = Math.round((1000 * published) / expected) / 10;
  const knownPct = Math.round((1000 * (published + draft)) / expected) / 10;
  return {
    expected,
    published,
    draft,
    publishedPct,
    knownPct,
    remaining: Math.max(expected - published - draft, 0),
    status: completenessStatus(publishedPct, published),
  };
}

/** Map published coverage to the audit status vocabulary. */
export function completenessStatus(publishedPct, publishedModels = 0) {
  if (publishedPct === null || publishedPct === undefined) return "not-audited";
  if (publishedPct >= 95) return "complete-current";
  if (publishedPct >= 75) return "substantially-complete";
  if (publishedPct >= 25) return "partial";
  if (publishedModels > 0) return "flagships-only";
  return "partial";
}

/**
 * Rank brands for the next expansion wave: biggest absolute gap
 * first, unaudited brands flagged for audit before seeding.
 * @param {Array<{slug:string, expectedCurrentModels?:number|null, publishedModels?:number, draftModels?:number, priority?:number}>} brands
 */
export function rankExpansionQueue(brands = []) {
  return brands
    .map((brand) => ({ ...brand, coverage: brandCoverage(brand) }))
    .sort((a, b) => {
      const aGap = a.coverage.remaining ?? -1;
      const bGap = b.coverage.remaining ?? -1;
      if (bGap !== aGap) return bGap - aGap;
      return (b.priority ?? 0) - (a.priority ?? 0);
    });
}

/**
 * Wave sizing: how many detailed products a wave can finish given
 * per-product research/verification effort. Detailed = official
 * specs + image/logo provenance + Sanity profile + publish gate;
 * basic listings are cheaper but never indexable.
 */
export function waveCapacity({ researcherDays = 0, detailedPerDay = 4, basicPerDay = 25 } = {}) {
  return {
    detailed: Math.floor(researcherDays * detailedPerDay),
    basic: Math.floor(researcherDays * basicPerDay),
  };
}
