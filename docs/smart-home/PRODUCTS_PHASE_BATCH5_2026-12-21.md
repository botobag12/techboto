# TechBoto Smart Home — products phase batch 5 (2026-12-21)

Batch 5 covers Xiaomi, Wyze, Blink, Hive, Honeywell Home.

- **Detailed Sanity product profiles published: 10** (2 flagships per brand,
  graduating their basic listings). Data: `product-profiles-batch5.json`.
- **Basic long-tail listings: 80** (18 new each for Xiaomi, Wyze, Blink,
  Honeywell Home; Hive 8). Each brand reaches 20 products on site except
  Hive, which reaches 10 honestly: Hive's official shop lists only 11
  offers including membership, so no padding with variants, discontinued
  models or third-party EV chargers.
  Data: `basic-products-batch11.json`.
  SQL: `supabase/seed/smart-home-products/24_basic_listings_products_batch5.sql`
  then `25_verification_products_batch5.sql` (expect 20 basic rows per
  brand including the 2 graduated flagship rows, Hive 10).

Caveats: some basic official URLs are verified official collection/shop
pages rather than deep product pages; Wyze Video Doorbell v1 is cloud-only
and out of stock/refurbished; Blink doorbell generation changes Sync
Module requirements; Honeywell T9 variants out of stock with X-series
leading; Xiaomi UK/global subset with region/app-account warnings.
