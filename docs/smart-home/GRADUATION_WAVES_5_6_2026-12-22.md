# TechBoto basic-product graduation waves 5-6

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 5: Xiaomi, Wyze, Blink, Honeywell Home — 18 each; Hive — 8
  (honest small catalogue). Wave 5 total 80.
- Wave 6: Sonos, LIFX, Kasa, EZVIZ, Somfy — 18 each, 90 total.
- Detailed Sanity product profiles: 560 before, 730 after.
- Each of the ten brands now has 20 detailed product profiles,
  except Hive at 10 honestly.
- New profiles with featured image: 170/170.
- New profiles with at least five specifications: 170/170.
- Remaining basic-only products from the 1,534 distinct total: 804.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/65_graduate_wave5_xiaomi_wyze_blink_hive_honeywell-home.sql`
2. `66_verification_graduation_wave5.sql` — expect graduated 80, still_basic 0.
3. `67_graduate_wave6_sonos_lifx_kasa_ezviz_somfy.sql`
4. `68_verification_graduation_wave6.sql` — expect graduated 90, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Xiaomi region/app-account locking, Wyze US voltage/door-fit and
  subscription gating, Blink Sync Module/subscription and XR limits,
  Hive GB-only hub/boiler checks, Honeywell HVAC/pro-install checks.
- LIFX Matter edition/firmware limits, Kasa version-dependent ratings
  and neutral-wire requirements, EZVIZ variant/SKU spread, Somfy
  io vs RTS, TaHoma and dealer-specified motor families.
- A few images are honestly labelled variant/application images where
  no exact official packshot was downloadable (Somfy motors, Kasa
  KC401/KC411S family images, three Blink manufacturer-listing images).

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
