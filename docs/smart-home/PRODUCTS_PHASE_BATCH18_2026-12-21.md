# TechBoto Smart Home — products phase batch 18 (2026-12-21)

Batch 18 covers Hager, Theben, Steinel, DoorBird and Mysa.
Detailed profiles published in Sanity (productProfile total 180 after this batch
in batch sequence; verified published by slug).
SQL sequence: `supabase/seed/smart-home-products/50_basic_listings_products_batch18.sql`
then `51_verification_products_batch18.sql` (expect basic rows hager 17,
theben 17, steinel 17, doorbird 17, mysa 4, including detailed flagship rows,
which are the pre-existing seed rows for every brand in this batch).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch18.json`.
- **Basic long-tail listings prepared: 62**. Data: `basic-products-batch24.json`.

## Counts per brand (detailed + basic = distinct total)

| Brand | Detailed | Basic incl. pre-existing | Total |
| --- | ---: | ---: | ---: |
| Hager | 2 | 15 | 17 |
| Theben | 2 | 15 | 17 |
| Steinel | 2 | 15 | 17 |
| DoorBird | 2 | 15 | 17 |
| Mysa | 2 | 2 | 4 |

## Honest shortfalls and caveats

- Mysa's official range is four system-specific thermostats (central HVAC,
  baseboard, in-floor, mini-split); 4 distinct products is the honest total,
  not padded with accessories, trim kits or coming-soon sensors.
- Hager/Theben/Steinel KNX and coviva/LUXORliving devices need professional
  design, ETS or system programming and exact country/radio variants;
  compatibility beyond the named system is Unknown.
- DoorBird mount/finish variants are not separate models; call-button and
  keypad/display models are distinct manufacturer models.
- No prices, ratings or first-hand testing claims.
