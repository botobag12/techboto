# TechBoto Smart Home — products phase batch 9 (2026-12-21)

Batch 9 covers Lightwave, Heatmiser, SALUS Controls, ERA and Homematic IP.
Detailed profiles published in Sanity (productProfile total 90 after this batch).
SQL sequence: `supabase/seed/smart-home-products/32_basic_listings_products_batch9.sql`
then `33_verification_products_batch9.sql` (expect basic rows lightwave 17,
heatmiser 20, salus 20, era 13, homematic-ip 20, including each brand's
2 flagship rows now graduated to detailed Sanity).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch9.json`.
- **Basic long-tail listings prepared: 80**.
  Data: `basic-products-batch15.json`.

## Counts per brand (detailed + basic = total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| Lightwave | 2 | 15 | 17 |
| Heatmiser | 2 | 18 | 20 |
| SALUS Controls | 2 | 18 | 20 |
| ERA | 2 | 11 | 13 |
| Homematic IP | 2 | 18 | 20 |

## Honest shortfalls

- **Lightwave (17):** finishes/colours, bundles/multipacks, LED strips and
  non-smart triac drivers, a third-party Honeywell thermostat, and the USB-C
  Smart Socket (listed as pre-order, general release 2027) were excluded.
- **ERA (13):** kits/bundles, replica siren and RFID tags, the TouchKey
  Communications Module ("available soon"), and older HomeGuard Pro/IP116-era
  products whose support ended December 2024 were excluded.

## Caveats

- SALUS iT500 web login portal is permanently closed; control is via the
  iT500 Plus app. SALUS Smart Plug (SPE600) needs the correct regional socket
  version and a SALUS gateway, indoor use only, 16A maximum.
- ERA TouchKey is for new composite/timber doors with professional
  installation; remote unlocking needs the Communications Module and an
  ERA Protect hub.
- Heatmiser neoStat variant and neoHub generation compatibility must be
  checked; v3 models are not listed for neoHub Gen 1/Mini.
- Some basic official URLs are verified official system/collection pages
  where a standalone product page was not available, following prior
  batches. No prices, ratings or first-hand testing claims are included.
