# TechBoto basic-product graduation waves 1–2

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 1: Aqara, Philips Hue, Ring, Google Nest, Tapo — 18 each, 90 total.
- Wave 2: IKEA, Lutron, Shelly, SONOFF, SwitchBot — 18 each, 90 total.
- Detailed Sanity product profiles: 200 before, 380 after.
- Each of the ten brands now has 20 detailed product profiles.
- New profiles with featured image: 180/180.
- New profiles with at least five specifications: 180/180.
- Remaining basic-only products from the 1,534 distinct total: 1,154.

## Code

- Sanity `productProfile.specifications` field added and projected.
- Detailed profile sections render specifications and setup requirements.
- `/products/[slug]` now renders a published Sanity-only detailed profile
  instead of 404ing when no Supabase catalogue row exists.
- Product-profile listing summaries page beyond the previous 1,000 cap.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/57_graduate_wave1_aqara_hue_ring_nest_tapo.sql`
2. `58_verification_graduation_wave1.sql` — expect graduated 90, still basic 0.
3. `59_graduate_wave2_ikea_lutron_shelly_sonoff_switchbot.sql`
4. `60_verification_graduation_wave2.sql` — expect graduated 90, still basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
