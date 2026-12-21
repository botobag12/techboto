# TechBoto Smart Home execution — 2026-12-21

Rahat approved the Smart Home approval pack. This branch execution prepares
Wave 1 and Tier 1 for review. Nothing in this document means a database was
changed, content was published, or the live site was deployed.

## Prepared

- Wave 1: 19 brands and 38 products from official manufacturer sources.
  Products are draft and unverified in SQL; 38 official source rows and
  91 specification rows are prepared for 21 products using existing
  specification definitions.
- Seventeen lock, thermostat and camera products have product and source
  rows only. Their specifications are deferred until definitions for
  `smart-lock`, `smart-thermostat` and `security-camera` are designed and
  approved. Missing compatibility remains Unknown, never Incompatible.
- Tier 1: 10 missing anchors researched and 10 already-seeded anchors
  reverified, with a 20-product shortlist for the missing brands.
- Fresh Smart Home question guides were prepared in Sanity as drafts only.

## Supabase run order for Rahat

Run only after reviewing each file:

1. `supabase/migrations/0017_smart_home_brand_profiles.sql`
2. `supabase/seed/smart-home-wave1-brands-review.sql`
3. `supabase/seed/smart-home-wave1/01_products.sql`
4. `supabase/seed/smart-home-wave1/02_sources.sql`
5. `supabase/seed/smart-home-wave1/03_specs_existing_types.sql`
6. `supabase/seed/smart-home-wave1/04_verification_queries.sql`
7. `supabase/seed/smart-home-tier1-brands-review.sql`

The write batches are idempotent and contain no deletes. Wave 1 products
stay draft and unverified after seeding. Re-running the product batch does
not revert a later publish or primary image.

## Still gated

- No Supabase migration or seed has been applied by Muse.
- No Sanity draft has been published by Muse.
- Image licensing is unresolved; no AI image is used as a product photo and
  Wave 1 primary media remains null.
- Brand foundation, headquarters and history remain blank where official
  verification was not completed.
- Robot, large-appliance and audio scope decisions remain open where noted
  in the Tier 1 expansion.
- Merge and deployment require separate explicit approval after local
  production testing.
