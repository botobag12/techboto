# TechBoto basic-product graduation waves 7-8

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 7: Apple HomePod 1, Samsung SmartThings 1, ecobee 5, tado 10,
  Netatmo 18 — 35 total (honest small catalogues, no padding).
- Wave 8: Schlage 4, August 3, Nuki 12, Drayton Wiser 17, Homey 3 —
  39 total.
- Detailed Sanity product profiles: 730 before, 804 after.
- New profiles with featured image: 74/74.
- New profiles with at least five specifications: 74/74.
- Remaining basic-only products from the 1,534 distinct total: 730.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/69_graduate_wave7_apple-homepod_samsung-smartthings_ecobee_tado_netatmo.sql`
2. `70_verification_graduation_wave7.sql` — expect graduated 35, still_basic 0.
3. `71_graduate_wave8_schlage_august_nuki_drayton-wiser_homey.sql`
4. `72_verification_graduation_wave8.sql` — expect graduated 39, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- ecobee SmartCamera bundle-only; tado X vs V3+ same-Home
  incompatibility; Netatmo ADVANCE/ORIGINAL cameras have no HomeKit
  Secure Video and door/window sensors are not ADVANCE-compatible;
  Netatmo lock Bluetooth-only/offline.
- Schlage Connect Z-Wave vs Zigbee variant, Sense Pro hub required for
  wallet key; Nuki Opener effectively requires Bridge, Bridge
  incompatible with Ultra; Drayton Matter via 2nd-gen hub bridge still
  needs an always-on Matter controller; Homey Pro mini has no built-in
  Wi-Fi/Bluetooth/Z-Wave, Energy Dongle P1-meter/region gated.
- A few images are honestly labelled bundle/application/variant images
  where no exact official packshot was downloadable (August keypad/
  Connect, Nuki keypads/Power Pack, ecobee Essential, some tado).

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
