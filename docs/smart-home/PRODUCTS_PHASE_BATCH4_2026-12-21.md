# TechBoto Smart Home — products phase batch 4 (2026-12-21)

Batch 4 covers Meross, Eve, Nanoleaf, Yale, Bosch Smart Home.

- **Detailed Sanity product profiles published: 10** (2 existing flagships
  per brand; productProfile total now 40 across batches 1–4).
  Data: `product-profiles-batch4.json`.
- **Basic long-tail listings: 90** (18 new per brand), each brand reaching
  20 products on site (2 detailed + 18 basic noindex).
  Data: `basic-products-batch10.json`.
  SQL sequence: `20` then `21` (batch 3), then
  `supabase/seed/smart-home-products/22_basic_listings_products_batch4.sql`
  then `23_verification_products_batch4.sql`.

Caveats: Meross MSG200 Apple Home only on MSG200HK variant; Nanoleaf
Shapes Matter depends on controller generation; Yale Linus L2 official
material conflicts on Wi-Fi/Thread by region — flagged in profile;
Bosch Controller II is a Matter Bridge only, not a Thread border router.
