# Smart Home Wave 1 seed preparation — execution report (2026-12-21)

Branch: `restructure-smart-home`. Preparation only: **no database apply, no
publish, no deploy, no commit, no push.** Only
`supabase/seed/smart-home-wave1/` and this report were created.

## What was read

`docs/smart-home-wave1/RESEARCH_PACK.md`,
`docs/smart-home/APPROVAL_PACK_2026-12-21.md`, `supabase/seed/SEED_FORMAT.md`,
`supabase/seed/reference.json`, `supabase/seed/products-smart-home.sql`,
`supabase/seed/smart-home-wave1-brands-review.sql`, and migrations
0002/0003/0004/0017.

## Research

All 38 Wave 1 products (19 brands × 2) were checked against official
manufacturer product, spec, support or press pages on 2026-12-21. One
official source per product is recorded in `02_sources.sql` with variant
and regional warnings in its notes. No retailer, review or comparison
source was used for any seeded value. No prices, ratings, reviews or
testing claims are seeded.

## Files created

- `supabase/seed/smart-home-wave1/01_products.sql` — 38 draft/unverified
  products, slug-keyed idempotent inserts, loud failure if the brands
  review file or migration 0017 has not run first.
- `supabase/seed/smart-home-wave1/02_sources.sql` — 38 official source
  rows, `NOT EXISTS`-guarded against duplicates.
- `supabase/seed/smart-home-wave1/03_specs_existing_types.sql` — 91 spec
  rows for 21 products on existing product types, existing spec keys only,
  each linked to its source, `is_verified=false`.
- `supabase/seed/smart-home-wave1/04_verification_queries.sql` — read-only
  counts and safety checks.
- `supabase/seed/smart-home-wave1/README.md` — run order, counts,
  unverified blanks, deferred specs, image licensing status.

## Key decision: deferred specs

Migration 0017 adds `smart-lock`, `smart-thermostat` and `security-camera`
types with no specification definitions. The 17 lock/thermostat/camera
products therefore have product + source rows only; specs are flagged
deferred in the README and source notes rather than invented or misfiled
under another type.

## Verification performed

Structural checks only (no database was touched and no Postgres parser is
installed locally): 38 product inserts, 38 source inserts, 91 spec
inserts; balanced parentheses in every file; every write file wrapped in
one transaction; `ON CONFLICT`/`NOT EXISTS` idempotency guards present;
spec keys and enum values cross-checked against `reference.json`
(`power_source`/`ip_rating` values all valid; Zooz ZSE42 IP66 deliberately
omitted because the enum has no IP66). SQL has **not** been executed
against Postgres, so trigger/RLS behaviour remains to be proven when Rahat
approves applying it.

## Caveats needing decisions before publish

1. Spec definitions for locks, thermostats and cameras must be designed
   and approved (cylinder/door, boiler/wiring, subscription/cloud and
   storage fields are mandatory compatibility data).
2. Image licensing is unclear for all 19 brands; media is null throughout
   and no AI product photos were used.
3. Variant checks: Yale Assure Lock 2 modules, SwitchBot Lock Pro vs
   Matter Enabled, Govee M1 Matter variant, SONOFF dongle chipset,
   Meross MSS315 regional sockets/EU recall batches, Z-Wave region and
   electrical variants, Aeotec Hub 2 Z-Wave/Thread unconfirmed, Bosch
   Controller II not a Thread border router.
4. Official-source inconsistencies were left unseeded (eufy pan/coverage,
   Reolink IP/storage, Arlo dimensions).
5. `release_date` is null for all 38; brand HQ/foundation gaps remain
   null in the existing brands review file.
