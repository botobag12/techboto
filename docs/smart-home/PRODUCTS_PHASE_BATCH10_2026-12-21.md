# TechBoto Smart Home — products phase batch 10 (2026-12-21)

Batch 10 covers AVM FRITZ!, VELUX, Kwikset, Level and Leviton.
Detailed profiles published in Sanity (productProfile total 100 after this batch).
SQL sequence: `supabase/seed/smart-home-products/34_basic_listings_products_batch10.sql`
then `35_verification_products_batch10.sql` (expect basic rows avm-fritz 20,
velux 16, kwikset 15, level 8, leviton 20, including each brand's
2 flagship rows now graduated to detailed Sanity).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch10.json`.
- **Basic long-tail listings prepared: 69**.
  Data: `basic-products-batch16.json`.

## Counts per brand (detailed + basic = total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| AVM FRITZ! | 2 | 18 | 20 |
| VELUX | 2 | 14 | 16 |
| Kwikset | 2 | 13 | 15 |
| Level | 2 | 6 | 8 |
| Leviton | 2 | 18 | 20 |

## Honest shortfalls

- **VELUX (16):** counted by distinct motorised product type, not window
  sizes or colours. Venetian and Duo blinds were excluded because motorised
  operation could not be verified officially.
- **Kwikset (15):** styles/finishes and Z-Wave-vs-Zigbee radio variants of
  the same model were counted once.
- **Level (8):** the current lineup is genuinely this small; finishes,
  Touch Edition variants and bundles were not counted.
- **AVM FRITZ! (20):** 10 FRITZ!Smart/DECT devices plus 8 distinct current
  FRITZ!Box models counted only because each is a DECT smart-home base, plus
  the 2 flagships. Discontinued models and networking-only kit excluded.
- **Leviton (20):** distinct Decora Smart functions plus Smart GFCI and EV
  Series charger; protocol duplicates were not used to pad.

## Caveats

- Leviton flagships use current models D36HD and D315S; older D26HD/D215S
  are marked discontinued officially. D315S Matter support is
  firmware-dependent and stated as Unknown, not assumed.
- Level Lock+ is profiled as the Matter version; earlier units need the
  Matter firmware update.
- FRITZ!DECT 302 is renamed FRITZ!Smart Thermo 302; FRITZ!Box 7590 AX has
  no native Zigbee/Matter (Smart Gateway required).
- Kwikset Halo Touch has no keypad/guest codes and app service is
  US/Canada only; Home Connect 620 voice control is via the Z-Wave hub only.
- Some basic official URLs are verified official collection/range pages
  where a standalone product page was not available, following prior
  batches. No prices, ratings or first-hand testing claims are included.
