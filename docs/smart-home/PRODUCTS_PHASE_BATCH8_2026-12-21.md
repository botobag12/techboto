# TechBoto Smart Home — products phase batch 8 (2026-12-21)

Batch 8 covers Schlage, August, Nuki, Drayton Wiser and Homey.
Detailed profiles published in Sanity (productProfile total 80 after this batch).
SQL sequence: `supabase/seed/smart-home-products/30_basic_listings_products_batch8.sql`
then `31_verification_products_batch8.sql` (expect basic rows schlage 6, august 5,
nuki 12, drayton-wiser 19, homey 5).

- **Detailed Sanity product profiles published: 10** (2 flagships per brand).
  Data: `product-profiles-batch8.json`.
- **Basic long-tail listings prepared: 39**.
  Data: `basic-products-batch14.json`.

## Counts per brand (detailed + basic = total)

| Brand | Detailed | Basic | Total |
| --- | ---: | ---: | ---: |
| Schlage | 2 | 4 | 6 |
| August | 2 | 3 | 5 |
| Nuki | 2 | 12 | 14 |
| Drayton Wiser | 2 | 17 | 19 |
| Homey | 2 | 3 | 5 |

## Honest shortfalls

No brand reaches 20 without padding, so none was padded with colours,
finishes, trims, multipacks, bundles or discontinued models.

- **Schlage (6):** the current official smart-lock selector lists six
  models in total (Encode, Encode Plus, Encode Lever, Arrive, Sense Pro,
  Connect). Non-smart and electronic keypad-only locks were excluded.
- **August (5):** current range is Wi-Fi Smart Lock, Smart Lock Pro,
  Smart Lock, Smart Keypad and Connect bridge. Doorbell Cam models have
  support pages but no current official product listing found, so they
  were excluded as discontinued; Yale-branded keypads sold alongside were
  excluded as another brand's products; bundles were not double-counted.
- **Nuki (14):** Smart Lock Go, Opener, Keypad, Keypad 2, Keypad 2 Pro,
  Keypad 2 NFC, Fob, Door Sensor, Bridge, Power Pack, Universal Cylinder
  and Smart Module join the Ultra and Pro flagships. Legacy 4th-generation
  locks and home-set bundles were excluded.
- **Drayton Wiser (19):** counted as distinct devices (room thermostat,
  1/2/3-channel and non-relay 2nd Generation hubs, plug, heat switch,
  underfloor controller, five sensors/alarms, three micro modules, floor
  sensor). Thermostat/radiator/sensor kits and multipacks were excluded as
  bundles of the same devices, the non-electronic valve body was excluded,
  and the 2nd Generation radiator thermostat was not double-counted
  against the flagship radiator thermostat profile.
- **Homey (5):** Pro, Bridge, Pro mini, Energy Dongle and Pro Ethernet
  Adapter. Homey Cloud and Self-Hosted Server are services/software, not
  hardware products, and Homey Portal was pre-order with a future ship
  date on the official page, so all three were excluded.

## Caveats

- Lock profiles state door/cylinder fit as the mandatory compatibility
  check: Schlage door thickness/backset, August single-cylinder deadbolt
  type and interior clearance, Nuki cylinder type (Pro: Europrofile and
  selected Swiss round; Ultra: cylinder replacement with the included
  Universal Cylinder).
- August Smart Lock Pro is an older model sold mainly as a +Connect
  bundle; remote access needs the Connect bridge. The profile recommends
  the Wi-Fi model for most new buyers.
- Nuki Smart Lock Go remote access is a one-time paid enablement; Smart
  Module is professional-installer/factory-fit, not a DIY retrofit.
- Drayton Wiser Matter bridging applies to 2nd Generation hubs only and
  needs a Matter controller; Thermostat Kit 1 is one-channel for combi
  boilers. Radiator thermostat smart features need a Wiser hub and a
  compatible TRV.
- Homey Bridge is an add-on, not a standalone hub. 433 MHz transmission
  is disabled on Homey Pro and Bridge in the US, Canada and South Korea.
- Some basic official URLs are verified official collection/range pages
  where a standalone product page was not available, following prior
  batches. No prices, ratings or first-hand testing claims are included.
