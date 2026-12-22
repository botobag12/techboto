# TechBoto basic-product graduation waves 9-10

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 9: Lightwave 15, Heatmiser 18, SALUS 18, ERA 11,
  Homematic IP 18 — 80 total.
- Wave 10: AVM FRITZ! 18, VELUX 14, Kwikset 13, Level 6,
  Leviton 18 — 69 total.
- Detailed Sanity product profiles: 804 before, 953 after.
- New profiles with featured image: 149/149.
- New profiles with at least five specifications: 149/149.
- Remaining basic-only products from the 1,534 distinct total: 581.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/73_graduate_wave9_lightwave_heatmiser_salus_era_homematic-ip.sql`
2. `74_verification_graduation_wave9.sql` — expect graduated 80, still_basic 0.
3. `75_graduate_wave10_avm-fritz_velux_kwikset_level_leviton.sql`
4. `76_verification_graduation_wave10.sql` — expect graduated 69, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Heating/wiring-centre compatibility is exact-system dependent:
  thermostat voltage, hub/gateway, boiler/receiver, zone and actuator
  requirements must match; several profiles state professional
  installation checks. SALUS iT500-era portal limits and ERA Protect
  subscription/app dependence are stated where evidenced.
- Lock profiles keep door, cylinder, backset, thickness and region
  checks mandatory; Level accessories need a compatible Level lock,
  and Key Fobs/Key Cards reuse an official Lock Pro image because no
  distinct official fob/card packshot was found.
- A few images are honestly labelled official range/system/series
  images where no exact downloadable packshot was available (ERA
  keypad/video doorbell, FRITZ!Smart Light 500, VELUX ACTIVE indoor
  climate sensor, Leviton EV Series). Homematic IP magnetic contact
  reuses the official contact image.
- Leviton Matter/ecosystem claims are model and firmware dependent;
  companions do not control a load directly and need a compatible
  primary Decora Smart device. AVM FRITZ!Box connection type
  (DSL/cable/5G/network) and regional variant must match the line.

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
