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
  rows only in batches 01-03. Definitions for `smart-lock`,
  `smart-thermostat` and `security-camera` are now designed in migration
  0018 (72 definitions, mandatory compatibility fields), with 310
  official-source spec rows in seed batch 05 and a read-only
  verification/publish gate in batch 06; see
  `docs/smart-home/SPEC_DEFINITIONS_0018_2026-12-21.md`. Missing
  compatibility remains Unknown, never Incompatible.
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
7. `supabase/migrations/0018_smart_home_lock_thermostat_camera_specs.sql`
8. `supabase/seed/smart-home-wave1/05_specs_deferred_types.sql`
9. `supabase/seed/smart-home-wave1/06_verification_publish_gate.sql`
10. `supabase/seed/smart-home-tier1-brands-review.sql`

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

## Completion pass 2026-12-21
- Migration 0018 + seed 05 complete deferred lock/thermostat/camera specs (72 definitions, 310 rows); 06 gate; 07 publishes only verified/licensed rows.
- Migration 0019 worldwide directory discovery staging/basic/detailed architecture; discovery off, no auto-publish.
- Migration 0020 media assignment; brand logo UI/API/provenance and illustrative labels wired, initial tile fallback until official logo terms verified.
- Generated illustrative category images: smart-sensor-illustration.webp, smart-appliance-illustration.webp (not product photos).
- Sanity: 6 questionGuide drafts, 0 published; brandProfile/productProfile schemas added.

## Wave 1 real images and logos — 2026-12-21
38 unique manufacturer product images and 19 unique official brand logos acquired, visually verified and optimised. Provenance manifest: `WAVE1_MEDIA_MANIFEST_2026-12-21.json`. Run `supabase/seed/smart-home-wave1/09_real_images_logos.sql` after 08; it replaces the shared illustrative primary image and assigns `brands.logo_media_id`. Basis recorded per row: owner editorial/nominative identification policy, official source page, attribution, remove immediately on brand objection. Strict licence research found only Bosch Controller II with an explicit free press-reproduction grant; other brands' public terms generally do not grant a commercial-directory licence, so permission requests remain the long-term route and any objection triggers removal.

## Menu Atlas directory model (2026-12-21)

- Free-API discovery feeds private staging only; quality gate recommends,
  a named human approves. Approved basic listings are source-labelled,
  `noindex, follow`, out of sitemap, at `/brands/basic/<slug>` and
  `/products/basic/<slug>`, and in the integrated directory API labelled
  `tier:"basic"`, `indexable:false` (opt out with `includeBasic=false`).
- Graduation: detailed Sanity `brandProfile`/`productProfile`/
  `smartHomeCategory` (deepened schemas: verdict, strengths,
  considerations, FAQs, support/warranty, media provenance, related
  slugs, backend-only workflow/target markets) joined by slug to
  Supabase specs/compatibility. Detailed pages render Sanity sections;
  sitemap includes detailed Sanity profiles, never basic listings.
- Example published in Sanity: Aqara `brandProfile`
  (`brand-profile-aqara`, slug `aqara`), official sources, verified
  2026-12-21.
- Admin: `/admin/directory` staging queue, basic approvals and
  graduation research queue; dashboard directory/analytics status.
  Migration `0022_privacy_analytics_daily_counts.sql` is review-only —
  Rahat applies it; no database change was made by Muse.
- About, disclaimer, methodology, data-accuracy, editorial,
  compatibility, terms, privacy, cookie, affiliate, contact, footer
  and manifest copy updated to the Smart Home directory model.

## Listing filters/search + expansion batch 2 (2026-12-21, later)

- Shared filter engine `src/lib/directory/listing-filters.js` +
  `ListingFilterBar` (server-rendered GET form, shareable URLs,
  clean canonicals): search, brand, category, protocol
  (Matter/Thread/Zigbee/Z-Wave/Wi-Fi/Bluetooth), ecosystem
  (Alexa/Apple Home/Google Home/SmartThings), relative price band
  (never exact prices), recorded availability (UK/USA/
  international; article targeting stays backend-only), listing
  tier (detailed/basic), sort, pagination 24/page (max 48).
- Wired into /products and /brands (detailed + basic unified,
  de-duplicated), /categories (searchable + protocol/ecosystem
  browse paths), directory API products/brands (same params).
  Protocol/ecosystem facets for detailed products come only from
  verified specs; unknown is never shown as supported.
- Admin /admin/directory staging queue: search, entity filter,
  minimum quality, pager links (status filter preserved).
- Expansion batch 2 seed (review/run by Rahat, after batch 1):
  `supabase/seed/smart-home-directory/03_basic_listings_batch2.sql`
  then `04_verification_batch2.sql` — 20 brands + 40 products
  (UK/EU/US/Asia depth from the approved 93-brand pack), basic
  noindex, official-site sources, no prices/compatibility claims.
- Verification: 448 tests pass, lint 0 errors on touched files,
  production build passes; local production /products, /brands,
  /categories and filtered variants return 200 with filter bar
  (placeholder Supabase env here, so catalogue rows load on
  Rahat's machine with real .env.local).
