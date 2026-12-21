# TechBoto Smart Home — products phase batch 11 (2026-12-21)

Batch 11 covers GE Cync, Chamberlain, SimpliSafe, Rachio and Moen.
Detailed profiles published in Sanity (productProfile total 110 after this batch).
SQL sequence: `supabase/seed/smart-home-products/36_basic_listings_products_batch11.sql`
then `37_verification_products_batch11.sql` (expect basic rows ge-cync 20,
chamberlain 15, simplisafe 17, rachio 6, moen 8, including each brand's
2 flagship rows now graduated to detailed Sanity).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch11.json`.
- **Basic long-tail listings prepared: 56**. Data: `basic-products-batch17.json`.

## Counts per brand (detailed + basic = total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| GE Cync | 2 | 18 | 20 |
| Chamberlain | 2 | 13 | 15 |
| SimpliSafe | 2 | 15 | 17 |
| Rachio | 2 | 4 | 6 |
| Moen | 2 | 6 | 8 |

## Honest shortfalls and caveats

- Rachio (6) and Moen (8): current smart ranges are genuinely small; zone
  counts, styles, finishes and outlet configurations counted once, partner
  and discontinued products excluded.
- Chamberlain (15): regional/retailer suffix variants counted once; voice
  platform and Matter support stated Unknown where integrations have changed.
- GE Cync Matter applies to current Direct Connect versions only; older stock
  is not assumed retro-updated. Some basic URLs are official range/press
  pages where no standalone product page was reachable.
- No prices, ratings or first-hand testing claims.
