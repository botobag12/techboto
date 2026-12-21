# TechBoto Smart Home — products phase batch 20 (2026-12-21)

Batch 20 covers Tedee, Glue, igloohome, Ultraloq and Lockly.
Detailed profiles published in Sanity (verify own slugs; parallel batches may
change the global productProfile total).
SQL sequence: `supabase/seed/smart-home-products/54_basic_listings_products_batch20.sql`
then `55_verification_products_batch20.sql` (expect basic rows tedee 12,
glue 2, igloohome 18, ultraloq 15, lockly 15, including detailed flagship rows
and pre-existing seed rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch20.json`.
- **Basic long-tail listings prepared: 50**. Data: `basic-products-batch26.json`.

## Counts per brand (detailed + basic incl. pre-existing = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Tedee | 2 | 10 | 12 |
| Glue | 2 | 0 | 2 |
| igloohome | 2 | 16 | 18 |
| Ultraloq | 2 | 13 | 15 |
| Lockly | 2 | 13 | 15 |

Pre-existing basic seeds (batch 6) were 2 per brand; detailed flagships reuse
those slugs except igloohome Mortise 2+ and ULTRALOQ Bolt Mission, so distinct
totals count each slug once. SQL rows = 50 new basic + 10 detailed flagship
rows (upserting over pre-existing slugs where reused).

## Honest shortfalls and caveats

- **Glue availability warning:** only the Smart Door Lock and Wi-Fi Hub could
  be verified from official sources, and current sale, app/cloud support and
  warranty could not be verified at all. Both detailed profiles are
  `insufficient-evidence` and explicitly not recommended new until Glue
  confirms service in the buyer's region. Total 2 is honest, not padded.
- Tedee's distinct official catalogue (locks, Bridge, keypads, sensor, Dry
  Contact, relay, adapters) is 12; bundles and colours were not counted as
  separate products.
- Lock door/cylinder/region fit is a mandatory check in every profile:
  European cylinder + emergency function (Tedee), deadbolt vs latch vs
  mortise vs rim/gate prep (igloohome/Ultraloq/Lockly), US-standard prep
  (Ultraloq/Lockly), regional plug/frequency/SKU variants. Unverified
  platform support is stated as Unknown. No prices, ratings or first-hand
  testing claims.
