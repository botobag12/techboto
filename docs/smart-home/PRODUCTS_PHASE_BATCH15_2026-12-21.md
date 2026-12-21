# TechBoto Smart Home — products phase batch 15 (2026-12-21)

Batch 15 covers FIBARO, Aeotec, Zooz, Twinkly and Sengled.
Detailed profiles published in Sanity (productProfile total 150 after this batch).
SQL sequence: `supabase/seed/smart-home-products/44_basic_listings_products_batch15.sql`
then `45_verification_products_batch15.sql` (expect basic rows fibaro 17,
aeotec 17, zooz 17, twinkly 17, sengled 17, including detailed flagship rows
and pre-existing Twinkly/Sengled seed rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch15.json`.
- **Basic long-tail listings prepared: 75**. Data: `basic-products-batch21.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| FIBARO | 2 | 15 | 17 |
| Aeotec | 2 | 15 | 17 |
| Zooz | 2 | 15 | 17 |
| Twinkly | 2 | 15 | 17 |
| Sengled | 2 | 15 | 17 |

## Honest shortfalls and caveats

- Sengled detailed profiles carry insufficient-evidence/disputed status and
  legacy warnings (cloud outages, Alexa skill removed 2025, do not buy new);
  its 15 basic rows are labelled legacy forms, not a healthy current range.
- Aeotec Smart Home Hub 2 Z-Wave radio is Unknown from verified sources;
  choose a Z-Wave controller for Z-Wave devices.
- Regional Z-Wave/voltage/plug variants are exact-SKU checks, never separate
  models. No variant/bundle padding, prices, ratings or testing claims.
