# TechBoto Smart Home — products phase batch 12 (2026-12-21)

Batch 12 covers Yeelight, Imou, ADT, Abode and Cove.
Detailed profiles published in Sanity (productProfile total 120 after this batch).
SQL sequence: `supabase/seed/smart-home-products/38_basic_listings_products_batch12.sql`
then `39_verification_products_batch12.sql` (expect basic rows yeelight 15,
imou 15, adt 17, abode 17, cove 15, including detailed flagship rows and
ADT's pre-existing seed sensor).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch12.json`.
- **Basic long-tail listings prepared: 68**. Data: `basic-products-batch18.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | New basic | Distinct total |
| --- | ---: | ---: | ---: |
| Yeelight | 2 | 13 | 15 |
| Imou | 2 | 13 | 15 |
| ADT | 2 | 14 | 17 |
| Abode | 2 | 15 | 17 |
| Cove | 2 | 13 | 15 |

ADT, Abode and Cove totals include pre-existing seed basic rows, with five
flagships graduating existing seed slugs and counted once. No variants,
colours, lengths, resolution versions or bundles padded as products.
No prices, ratings or first-hand testing claims; missing compatibility Unknown.
