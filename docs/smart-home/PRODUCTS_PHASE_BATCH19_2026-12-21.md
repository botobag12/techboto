# TechBoto Smart Home — products phase batch 19 (2026-12-21)

Batch 19 covers Flair, Keen Home, Sensibo, Ambi Climate and Bold.
Detailed profiles published in Sanity and verified by their own slugs
(10/10; no total claimed here because parallel batches publish too).
SQL sequence: `supabase/seed/smart-home-products/52_basic_listings_products_batch19.sql`
then `53_verification_products_batch19.sql` (expect basic rows flair 8,
keen-home 7, sensibo 7, ambi-climate 3, bold 4, including detailed flagship
rows and the pre-existing Sensibo Sky seed row).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch19.json`.
- **Basic long-tail listings prepared: 18**. Data: `basic-products-batch25.json`.
- Pre-existing basic seeds inspected: 2 per brand in
  `basic-products-batch6.json`. Nine became detailed flagships; Sensibo Sky
  stays a pre-existing basic row and Sensibo Air PRO is the second detailed
  Sensibo flagship, so the Sensibo total counts Sky once.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Flair | 2 | 6 | 8 |
| Keen Home | 2 | 5 | 7 |
| Sensibo | 2 | 5 | 7 |
| Ambi Climate | 2 | 1 | 3 |
| Bold | 2 | 2 | 4 |

## Honest shortfalls and caveats

- All five official catalogues are genuinely narrow, so no brand reaches the
  15–20 aim without padding. Vent/cylinder sizes, colours, bundles/kits,
  covers, mounts, cases, filters and business "Pro" naming of the same Bold
  hardware were deliberately not counted as separate models.
- Keen Home detailed profiles carry disputed/insufficient-evidence status and
  legacy warnings: cloud and app services conclude 20 March 2026, do not buy
  new, post-shutdown local control is Unknown. Its basic rows (Smart Bridge
  plus four Ecovent whole-home forms, a separate non-cross-compatible system)
  are labelled legacy forms, not a healthy current range.
- Ambi Climate detailed profiles carry disputed/insufficient-evidence status
  and availability warnings: the official website could not be verified as
  reachable when checked, so current availability, app support and Comfort AI
  subscription terms are Unknown. Only the original generation is listed as a
  basic legacy form; nothing further was invented.
- Sensibo Pure was shown sold out in the official lineup when checked; its
  basic row says so. Air PRO CO2 is a TVOC-derived equivalent, not a dedicated
  CO2 sensor. Flair Pro products need certified HVAC professional installation.
- Unverified compatibility (Matter/HomeKit/other platforms per exact model,
  region, radio, hub and firmware) is stated as Unknown throughout.
  No prices, ratings or first-hand testing claims.
