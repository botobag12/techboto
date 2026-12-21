# TechBoto Smart Home — products phase batch 14 (2026-12-21)

Batch 14 covers Notion, YoLink, Inovelli, Feit Electric and WiZ.
Detailed profiles published in Sanity (productProfile total 140 after this batch).
SQL sequence: `supabase/seed/smart-home-products/42_basic_listings_products_batch14.sql`
then `43_verification_products_batch14.sql` (expect basic rows notion 3,
yolink 17, inovelli 13, feit-electric 18, wiz 17, including detailed
flagship rows and pre-existing YoLink/Feit/WiZ seed rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch14.json`.
- **Basic long-tail listings prepared: 55**. Data: `basic-products-batch20.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Notion | 2 | 1 | 3 |
| YoLink | 2 | 15 | 17 |
| Inovelli | 2 | 11 | 13 |
| Feit Electric | 2 | 16 | 18 |
| WiZ | 2 | 15 | 17 |

## Honest shortfalls and caveats

- Notion only Sensor, Bridge and Magnet accessory could be verified; official
  site showed no current catalogue, so both detailed profiles carry
  insufficient-evidence/disputed status and do-not-buy-until-activation verdicts.
- Inovelli current distinct range is 13; upcoming models excluded.
- YoLink Water Leak Sensor 6 was shown unavailable on its official page.
- Feit/WiZ exact-SKU Matter/HomeKit status is Unknown unless officially stated.
- No variant/bundle padding, prices, ratings or first-hand testing claims.
