/**
 * Compare for Sanity detailed profiles (all 1,534). Same product
 * type only. Missing specification = "Not specified", counts for
 * nobody. Our pick is deterministic: verdict stance first, then
 * recorded ecosystem/protocol/spec completeness — never invented
 * ratings, prices or testing.
 */
const STANCE_SCORE = {
  recommended: 4, "recommended-with-conditions": 3, neutral: 2,
  "insufficient-evidence": 1, "not-recommended": 0, disputed: 0,
};

export function compareSanityProfiles(profiles) {
  const types = [...new Set(profiles.map((p) => p.productTypeSlug))];
  if (types.length !== 1) {
    return { comparable: false, reason: "We only compare products of the same type — a sensor is never compared with a lock. Pick products from one type." };
  }
  const labels = [];
  const seen = new Set();
  const add = (label) => { if (!seen.has(label)) { seen.add(label); labels.push(label); } };
  add("Protocols"); add("Ecosystems"); add("Countries available"); add("Our verdict");
  for (const p of profiles) for (const s of p.specifications ?? []) if (s.label) add(s.label);
  const valueFor = (p, label) => {
    if (label === "Protocols") return p.protocols?.length ? p.protocols.join(", ") : null;
    if (label === "Ecosystems") return p.ecosystems?.length ? p.ecosystems.join(", ") : null;
    if (label === "Countries available") return p.countriesAvailable?.length ? p.countriesAvailable.join(", ") : null;
    if (label === "Our verdict") return p.verdict?.headline ?? p.verdict?.stance ?? null;
    const spec = (p.specifications ?? []).find((s) => s.label === label);
    return spec?.value ? String(spec.value) : null;
  };
  const rows = labels.map((label) => ({
    label,
    values: profiles.map((p) => valueFor(p, label)),
  })).filter((row) => row.values.some(Boolean));
  const scored = profiles.map((p) => ({
    profile: p,
    score: (STANCE_SCORE[p.verdict?.stance] ?? 2) * 100
      + (p.ecosystems?.length ?? 0) * 5 + (p.protocols?.length ?? 0) * 5
      + Math.min(p.specifications?.length ?? 0, 12),
  })).sort((a, b) => b.score - a.score);
  return { comparable: true, rows, pick: scored[0].profile, scores: scored };
}
