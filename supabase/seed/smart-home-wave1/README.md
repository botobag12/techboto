# Smart Home Wave 1 seed batches (review only)

Prepared 2026-12-21 from `docs/smart-home-wave1/RESEARCH_PACK.md` (19 brands ×
2 products = 38) and `docs/smart-home/APPROVAL_PACK_2026-12-21.md`.
Official manufacturer sources only. No prices, ratings, reviews or testing
claims. **Nothing here has been applied to a database, published, deployed,
committed or pushed.**

## Run order (only after Rahat approves)

1. Apply migration `supabase/migrations/0017_smart_home_brand_profiles.sql`
   (adds brand profile columns and the `smart-lock`, `smart-thermostat`,
   `security-camera`, `smart-appliance` product types).
2. Run the existing `supabase/seed/smart-home-wave1-brands-review.sql`
   (19 brands; unverified HQ/foundation intentionally null). Reviewed, not
   edited by this batch.
3. `01_products.sql` — 38 products, `status='draft'`,
   `verification_status='unverified'`, `release_date`/`price_position`/
   `primary_media_id` all NULL. Fails loudly if brands or 0017 types are
   missing. Re-running never reverts a later publish or image.
4. `02_sources.sql` — 38 `product_sources` rows, one official manufacturer
   source per product, accessed 2026-12-21. Guarded by `NOT EXISTS`
   (the table has no unique constraint), so re-runs do not duplicate.
5. `03_specs_existing_types.sql` — 91 `product_specifications` rows for the
   21 products whose product type already has specification definitions.
   Every row links to its product source; `is_verified=false`.
6. `04_verification_queries.sql` — read-only checks. Expect 38 products,
   38 source rows, 21 products with specs, 17 deferred with none, and
   0 published or imaged Wave 1 products.

All files are idempotent (slug-keyed `ON CONFLICT` / `NOT EXISTS`), contain
no deletes, and each write file runs in one transaction.

## Product types and the deferred-specs decision

Migration 0017 creates `smart-lock`, `smart-thermostat` and
`security-camera` types but **no specification definitions for them**.
Rather than invent spec keys or misfile locks/thermostats/cameras under
`smart-security-accessory`/`home-automation-device` (which would corrupt
same-type comparisons), those 17 products are seeded with product + source
rows only and their specs are **deferred** until definitions are designed
and approved:

- Locks (5): Yale Linus L2, Yale Assure Lock 2, Nuki Ultra, Nuki Pro,
  SwitchBot Lock Pro.
- Thermostats (5): ecobee Premium, ecobee Enhanced, tado Thermostat X
  (2nd gen), tado Radiator Thermostat X, Netatmo Wireless Thermostat
  ORIGINAL.
- Cameras (7): Netatmo Outdoor Camera with Siren, Arlo Pro 2K (6th Gen),
  Arlo Essential 2K (3rd Gen), eufy SoloCam S340, eufy Floodlight Cam
  E340, Reolink TrackMix (Battery), Reolink Argus PT Ultra.

The other 21 products use only existing types (`smart-hub`,
`smart-controller`, `smart-switch`, `smart-lighting`, `smart-sensor`,
`home-automation-device`) and only spec keys from
`supabase/seed/reference.json`: `protocols`, `hub_required`,
`matter_support`, `voice_assistants`, `power_source`, `ip_rating`,
`operating_temperature_range`.

## Unverified blanks (deliberate)

- `release_date` is NULL for all 38 (not verified to a date from official
  sources in this pass).
- `matter_support` is omitted where the official source did not state it
  (SmartThings Dongle, FIBARO Home Center 3 and Motion Sensor, SONOFF
  ZBDongle-P, Meross MSG200, Aeotec TriSensor 8, Zooz ZEN77/ZSE42).
  Omitted means **Unknown**, never Incompatible.
- `hub_required` is omitted for the Bosch Smart Plug Compact [+M]: it
  depends on Bosch-system versus Matter-system use.
- Zooz ZSE42 is IP66, but the `ip_rating` enum has no `IP66` value, so no
  IP rating is seeded rather than forcing a wrong value.
- Aeotec Smart Home Hub 2: Z-Wave and Thread support were **not** confirmed
  in the official page checked and are deliberately not seeded.
- Bosch Controller II is seeded as Matter bridge for compatible Bosch
  [+M] devices only; it is **not** claimed as a Thread border router.
- Brand HQ/foundation gaps from the research pack remain null in the
  brands review file (Yale, SwitchBot, eufy, Reolink, Meross, Govee, Zooz
  and others).

## Variant and regional warnings recorded in source notes

Connectivity and fit are variant-level, never brand-level. The source
notes in `02_sources.sql` flag, per product: Yale Assure Lock 2 module
variants; SwitchBot Lock Pro vs Lock Pro Matter Enabled; Govee M1 Matter
Compatible vs earlier M1; SONOFF ZBDongle-P vs ZBDongle-E; Meross MSS315
regional sockets and the 2023 EU batch recall; Zooz/FIBARO/Aeotec Z-Wave
region and electrical variants (ZEN77 is 120 VAC US/CA/MX, neutral
required, not UK/EU); lock cylinder/door types; thermostat boiler/HVAC
and wiring types; and official-source inconsistencies that must not be
seeded (eufy pan/coverage figures, Reolink IP/storage figures, an Arlo
dimension typo).

## Image licensing

No media rows are seeded and `primary_media_id` is NULL for all 38.
Licensing for manufacturer product photos is unclear for all 19 brands in
this pass, and no AI image may be used as a product photo. Pages will show
the placeholder until a licensed image with evidence is added per product.

## Deferred specs now designed (0018 + 05 + 06, review only)

Spec definitions for `smart-lock`, `smart-thermostat` and
`security-camera` are designed in
`supabase/migrations/0018_smart_home_lock_thermostat_camera_specs.sql`
(72 definitions, mandatory compatibility fields flagged), with idempotent
spec values for the 17 deferred products in
`05_specs_deferred_types.sql` (310 rows, official sources only,
`is_verified=false`) and read-only verification/publish-gate queries in
`06_verification_publish_gate.sql`. Design, mandatory fields, per-product
caveats and sources: `docs/smart-home/SPEC_DEFINITIONS_0018_2026-12-21.md`.
Run order after 01/02: migration 0018, then 05, then 06 (03 is
independent). Nothing has been applied.

## Before any publish

Re-verify each model, generation, regional variant and UK/USA availability
model-by-model; audit image licences; then publish staggered after
Rahat's review, only where the 06 publish gate returns
`publish_ready=true`. Seeding specs makes the 17 comparison-ready, not
publish-ready: values are unverified and primary images are still null.
