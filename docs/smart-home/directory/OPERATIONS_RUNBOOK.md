# Directory operations runbook

## Before anything is switched on (owner gates)

1. Review/apply migrations in order: the two pending `0018_*`
   files first (owner's chosen order), then
   `0019_directory_discovery_staging.sql`. Verify RLS: anon can
   read only `basic-approved` basic listings; staging returns
   nothing to anon/authenticated.
2. Confirm Sanity Studio shows **Brand profile (detailed)** and
   **Product profile (detailed)** after the next deploy of this
   branch. Create one draft of each; do not publish until Rahat
   reviews.
3. Enable discovery one source at a time via
   `DIRECTORY_DISCOVERY_SOURCES` (start with `wikidata`) only
   after re-checking that source's terms. Matter DCL additionally
   needs CSA terms verified + `DIRECTORY_MATTER_DCL_ENDPOINT` set.

## Discovery run (operator job, service role)

1. Insert a `directory_discovery_runs` row with a real operator
   identity (`started_by` can never be `auto-publish`).
2. Fetch through `fetchDiscoveryJson` (allowlist + pacing). On
   `provider_rate_limit_stop`, stop the run, record it, wait.
3. Parse → `normalizeCandidate` → de-dupe on `identityKey` /
   `directory_external_ids` → `mergeCandidate` into any existing
   candidate (human fields win; tier/status never change on merge).
4. `assessCandidate` → store score/decision/blockers/warnings.
   Duplicates are rejected but provenance is kept for de-dupe.
5. Close the run row with counts. **Nothing public changed.**

## Human review queue

- `detailed-candidate`: research vs official sources → Supabase
  draft + Sanity draft → Rahat publishes both (existing gates).
- `basic-candidate`: Rahat (named approver) may approve a basic
  listing: source-labelled, noindex, out of sitemap, no verdicts,
  no prices, no logo unless media provenance allows it.
- `quarantine`: fix blockers (missing brand/model/type/provenance,
  stale source) or leave private. Unmapped product types are
  mapped by a human to the canonical type list, never guessed.
- Graduation: when the detailed profile publishes at the same
  slug, set the basic listing to `graduated` and the candidate to
  `detailed-published` with reviewer + timestamp.

## Quality rules that never bend

- Official manufacturer/standards sources decide detailed facts;
  community/registry data corroborates identity only.
- Unverified fields stay blank. No invented foundation years, HQ,
  history, countries, specs, prices, ratings or testing claims.
- Compatibility: deterministic rules over verified specs only;
  missing = Unknown, mandatory failure = Incompatible, major
  missing = do not recommend. Ecosystem labels are not verdicts.
- Regional truth: model/voltage/plug/radio-region variants are
  explicit; a product verified in one country is not "worldwide".
- Freshness: sources older than 365 days are flagged stale and
  re-verified before any promotion; `lastVerifiedAt` is required
  on detailed profiles and drives truthful sitemap `lastModified`.

## Verification checklist per batch

- [ ] Staging invisible to anon (RLS spot-check)
- [ ] Basic listings: `x-robots-tag: noindex`, absent from sitemap,
      source label visible, approver recorded
- [ ] Detailed: Sanity slug = Supabase slug, ≥1 official source,
      specs verified, compatibility Unknown without a setup
- [ ] API: brand/product join returns correct tier + provenance
- [ ] No counts of listings published in UI/API/marketing copy
