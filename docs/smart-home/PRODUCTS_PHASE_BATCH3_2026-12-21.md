# TechBoto Smart Home — products phase batch 3 (2026-12-21)

Batch 3 covers Amazon Echo, Arlo, eufy, Reolink, Govee.

- **Detailed Sanity product profiles published: 10** (2 existing flagships
  per brand). Data: `product-profiles-batch3.json`.
- **Basic long-tail listings: 90** (18 new per brand), each brand reaching
  20 products on site (2 detailed + 18 basic noindex).
  Data: `basic-products-batch9.json`.
  SQL: `supabase/seed/smart-home-products/20_basic_listings_products_batch3.sql`
  then `21_verification_products_batch3.sql`.

Caveats: some basic official URLs point to official lineup/collection
pages verifying the model as current rather than deep product pages
(Arlo, Reolink, part of eufy/Govee/Amazon); Amazon list includes Amazon
Smart Plug/Thermostat/Air Quality Monitor under amazon-echo to reach 18
honest distinct models; countries US-only where UK availability was not
evidenced; ecosystems empty where not model-specifically evidenced.
