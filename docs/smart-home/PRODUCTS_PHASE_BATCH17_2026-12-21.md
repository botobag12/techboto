# TechBoto Smart Home — products phase batch 17 (2026-12-21)

Batch 17 covers Gira, JUNG, Busch-Jaeger, Legrand and Schneider Electric Wiser.
Detailed profiles published in Sanity (productProfile total 170 after this batch).
SQL sequence: `supabase/seed/smart-home-products/48_basic_listings_products_batch17.sql`
then `49_verification_products_batch17.sql` (expect basic rows gira 17,
jung 17, busch-jaeger 17, legrand 17, schneider-electric-wiser 17, including
detailed flagship rows and pre-existing seed rows).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch17.json`.
- **Basic long-tail listings prepared: 75**. Data: `basic-products-batch23.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Gira | 2 | 15 | 17 |
| JUNG | 2 | 15 | 17 |
| Busch-Jaeger | 2 | 15 | 17 |
| Legrand | 2 | 15 | 17 |
| Schneider Electric Wiser | 2 | 15 | 17 |

The two detailed flagships per brand are the pre-existing basic seed rows
(Gira X1/G1, JUNG Smart Visu Server/JUNG HOME Gateway, Busch-Jaeger
free@home System Access Point/Welcome IP Mini Outdoor Station, Legrand
Arteor with Netatmo wired/wireless switches, Schneider Electric Wiser
Gateway/Smart Plug), so basic database rows equal the distinct total.

## Honest shortfalls and caveats

- Gira, JUNG and Busch-Jaeger are installer-led KNX/free@home/JUNG HOME
  system ranges; profiles state system design and commissioning checks and
  do not present them as plug-and-play consumer hubs. Gang, finish, frame
  and regional variants were not counted as separate models.
- Legrand Arteor with Netatmo devices need the gateway/starter pack first;
  the wireless switch is a companion control that switches no load itself.
  Exact SKU, neutral-wire, load and regional checks are mandatory.
- Schneider Electric Wiser Matter certification is documented for the
  latest-generation Gateway and the Smart Plug; exact regional SKU,
  generation, plug format and firmware must be checked, and country Wiser
  ranges vary.
- Matter/HomeKit and other platform support is Unknown wherever not
  officially stated for the exact model. No prices, ratings or first-hand
  testing claims.
