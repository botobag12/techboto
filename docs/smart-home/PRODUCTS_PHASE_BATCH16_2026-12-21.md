# TechBoto Smart Home — products phase batch 16 (2026-12-21)

Batch 16 covers Treatlife, Gosund, BN-Link, Emporia and Niko.
Detailed profiles published in Sanity (productProfile total 160 after this batch).
SQL sequence: `supabase/seed/smart-home-products/46_basic_listings_products_batch16.sql`
then `47_verification_products_batch16.sql` (expect basic rows treatlife 17,
gosund 16, bn-link 16, emporia 8, niko 17, including detailed flagship rows
and pre-existing seed rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch16.json`.
- **Basic long-tail listings prepared: 62**. Data: `basic-products-batch22.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Treatlife | 2 | 15 | 17 |
| Gosund | 2 | 14 | 16 |
| BN-Link | 2 | 14 | 16 |
| Emporia | 2 | 6 | 8 |
| Niko | 2 | 15 | 17 |

## Honest shortfalls and caveats

- Emporia official smart-home range is genuinely small; 8 distinct products
  is the honest total, not padded with accessories or variants.
- Treatlife/Gosund/BN-Link are app-ecosystem budget brands; exact-SKU
  Matter/HomeKit status is Unknown unless officially stated.
- Emporia panel monitoring and Niko wired systems need qualified/professional
  installation checks. No prices, ratings or first-hand testing claims.
