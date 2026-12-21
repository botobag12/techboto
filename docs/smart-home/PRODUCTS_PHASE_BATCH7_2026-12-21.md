# TechBoto Smart Home — products phase batch 7 (2026-12-21)

Batch 7 covers Apple HomePod, Samsung SmartThings, ecobee, tado, Netatmo.
Detailed profiles published in Sanity (productProfile total 70 after this batch).
SQL sequence: `supabase/seed/smart-home-products/28_basic_listings_products_batch7.sql`
then `29_verification_products_batch7.sql` (expect basic rows apple-homepod 1,
samsung-smartthings 1, ecobee 5, tado 10, netatmo 18).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch7.json`.
- **Basic long-tail listings prepared: 35**.
  Data: `basic-products-batch13.json`.

## Counts per brand (detailed + basic = total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| Apple HomePod | 2 | 1 | 3 |
| Samsung SmartThings | 2 | 1 | 3 |
| ecobee | 2 | 5 | 7 |
| tado | 2 | 10 | 12 |
| Netatmo | 2 | 18 | 20 |

## Honest shortfalls

Four of the five brands cannot reach 20 products without padding with
variants, colours, bundles, refurbished units, accessories or third-party
products, so they are left short:

- **Apple HomePod (3):** Apple's current HomePod range is HomePod
  (2nd generation), HomePod mini and the newer HomePod mini 2 (launched
  October 2026). Apple TV is a different product line and was not counted
  under the HomePod brand.
- **Samsung SmartThings (3):** Samsung's own current SmartThings hardware
  found on official pages is the Station and the TV Dongle, plus the Galaxy
  SmartTag2 tracker using SmartThings Find. Older SmartThings sensors,
  buttons and outlets are discontinued and partner hubs (for example Aeotec)
  are third-party, so neither was counted.
- **ecobee (7):** ecobee's official US range is three thermostats, a wired
  doorbell camera, an indoor camera (shown out of stock when checked) and
  two sensor types. Bundles, refurbished units, trim/power accessories and
  Generac portable-energy products were not counted.
- **tado (12):** tado X plus the still-sold V3+ classics and Smart AC
  Control give 12 distinct devices. Starter kits, multipacks, refurbished
  units, stands, trim plates and cables were not counted. V3+ devices are
  not compatible with tado X, and Smart AC Control cannot be used in an
  account that includes tado X products.
- **Netatmo (20):** the only brand reaching 20, using the current ORIGINAL
  and ADVANCE ranges alongside still-listed security, weather and heating
  products. Packs and colour variants were not counted separately.

## Caveats

- Some basic official URLs are verified official collection/range pages
  rather than single-product pages, as in prior batches.
- HomePod mini (original) and Netatmo Smart Outdoor Camera with Siren are
  superseded by HomePod mini 2 and Outdoor Camera ORIGINAL respectively;
  their profiles say so and the newer models are basic listings.
- ecobee thermostats are for North American 24V HVAC systems only, not UK
  or European boilers or line-voltage heating.
- SmartThings Station regional availability is limited (launched in
  selected markets including the US and Korea); the Dongle only works with
  compatible Samsung TV models.
- tado X needs a Bridge X or other Thread border router; Netatmo ORIGINAL
  Matter support is via the Thermo Hub, not the thermostat alone.
- Netatmo regional availability varies by product; door lock cylinder fit,
  modulating-thermostat boiler protocol and AC controller availability must
  be checked per market.
