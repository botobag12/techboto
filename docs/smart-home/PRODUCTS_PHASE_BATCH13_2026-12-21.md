# TechBoto Smart Home — products phase batch 13 (2026-12-21)

Batch 13 covers Kangaroo, Frontpoint, Scout Alarm, Deep Sentinel and Ooma.
Detailed profiles published in Sanity (productProfile total 130 after this batch).
SQL sequence: `supabase/seed/smart-home-products/40_basic_listings_products_batch13.sql`
then `41_verification_products_batch13.sql` (expect basic rows kangaroo 8,
frontpoint 18, scout-alarm 12, deep-sentinel 11, ooma 12, including each
brand's 2 detailed flagship rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch13.json`.
- **Basic long-tail listings prepared: 51**. Data: `basic-products-batch19.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| Kangaroo | 2 | 6 | 8 |
| Frontpoint | 2 | 16 | 18 |
| Scout Alarm | 2 | 10 | 12 |
| Deep Sentinel | 2 | 9 | 11 |
| Ooma | 2 | 10 | 12 |

## Honest shortfalls and caveats

- Kangaroo, Scout Alarm, Deep Sentinel and Ooma current distinct ranges are
  smaller than 15; kits, bundles, signs, stickers, finishes and phone
  accessories were not padded as products.
- Deep Sentinel DS2 residential hardware was shown sold out on the official
  page when checked; service, contract and upload requirements are stated.
- Third-party hardware sold for Scout/Ooma/Frontpoint systems is labelled;
  exact model and restock status must be confirmed where flagged.
- No prices, ratings or first-hand testing claims; missing compatibility Unknown.
