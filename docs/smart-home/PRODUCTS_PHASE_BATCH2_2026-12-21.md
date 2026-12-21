# TechBoto Smart Home — products phase batch 2 (2026-12-21)

Owner direction: 15–20 products per brand toward ~2,000, ranking batches
first. Batch 2 covers IKEA, Lutron, Shelly, SONOFF, SwitchBot.

## What shipped

- **Detailed Sanity product profiles published: 10** (productProfile total
  now 20, verified published perspective). Two existing flagships per
  brand: IKEA DIRIGERA Hub, MYGGSPRAY; Lutron Caséta Smart Hub, Diva Smart
  Dimmer; Shelly 1PM Gen3, BLU Motion; SONOFF NSPanel Pro Gen2, Zigbee
  Dongle Plus; SwitchBot Hub 2, Lock Pro. Authoritative verdict,
  strengths/considerations, compatibility notes (checker decides), setup
  requirements, FAQs, official sources, backend-only UK/US/international
  targeting. Data: `product-profiles-batch2.json`.
- **Basic long-tail listings: 90 products** (18 new per brand, official
  product pages verified), each brand reaching 20 products on site
  (2 detailed + 18 basic noindex). Data: `basic-products-batch8.json`.
  SQL sequence for Rahat: `16` then `17` (batch 1, if not yet run), then
  `supabase/seed/smart-home-products/18_basic_listings_products_batch2.sql`
  then `19_verification_products_batch2.sql` (expect 18 per brand,
  all_noindex and all_have_approver true, duplicate check zero rows).

## Caveats

- Shelly BLU Motion: Shelly Europe lists it discontinued; profile states
  this plainly, recommended only for existing gateway owners.
- Lutron Aurora does not work with Caséta (Zigbee/Hue only) — stated in
  its basic summary. Pico remotes/sensors carry no direct ecosystem claim.
- IKEA discontinued lines excluded (SYMFONISK, smart blinds, VINDSTYRKA).

Next batches continue 5 ranking brands at a time toward 100 × 20 = 2,000
visible products; detailed share grows by graduation on UK/USA demand.
