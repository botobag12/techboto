# TechBoto Smart Home — products phase batch 6 (2026-12-21)

Batch 6 covers Sonos, LIFX, Kasa, EZVIZ, Somfy.

- **Detailed Sanity product profiles published: 10** (2 flagships per brand;
  productProfile total now 60 across batches 1–6).
  Data: `product-profiles-batch6.json`.
- **Basic long-tail listings: 90** (18 new per brand), each brand reaching
  20 products on site (2 detailed + 18 basic noindex).
  Data: `basic-products-batch12.json`.
  SQL sequence: `24` then `25` (batch 5), then
  `supabase/seed/smart-home-products/26_basic_listings_products_batch6.sql`
  then `27_verification_products_batch6.sql` (expect 20 basic rows per
  brand including the 2 graduated flagship rows).

Caveats: some basic official URLs are verified official collection/range
pages; Sonos Arc superseded by Arc Ultra (certified refurbished); LIFX
Matter is edition/firmware-dependent; EZVIZ regional variants differ;
Somfy TaHoma has no evidenced Matter and Smart Lock needs European
cylinder fit plus gateway accessory for remote features.
