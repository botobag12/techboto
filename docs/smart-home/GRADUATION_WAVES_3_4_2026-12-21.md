# TechBoto basic-product graduation waves 3-4

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 3: Amazon Echo, Arlo, eufy, Reolink, Govee — 18 each, 90 total.
- Wave 4: Meross, Eve, Nanoleaf, Yale, Bosch Smart Home — 18 each, 90 total.
- Detailed Sanity product profiles: 380 before, 560 after.
- Each of the ten brands now has 20 detailed product profiles.
- New profiles with featured image: 180/180.
- New profiles with at least five specifications: 180/180.
- Remaining basic-only products from the 1,534 distinct total: 974.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/61_graduate_wave3_amazon-echo_arlo_eufy_reolink_govee.sql`
2. `62_verification_graduation_wave3.sql` — expect graduated 90, still_basic 0.
3. `63_graduate_wave4_meross_eve_nanoleaf_yale_bosch-smart-home.sql`
4. `64_verification_graduation_wave4.sql` — expect graduated 90, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Amazon model numbers mostly Unknown rather than guessed; Arlo
  ecosystems per-model from Arlo compatibility page, US-only.
- Eve Room/Light Strip appear discontinued; regional electrical
  variants and empty countriesAvailable kept where GB/US unevidenced.
- Yale Smart Delivery Box insufficient-evidence; lock fit mandatory.
- Official-page inconsistencies flagged in profiles, not invented away.

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
