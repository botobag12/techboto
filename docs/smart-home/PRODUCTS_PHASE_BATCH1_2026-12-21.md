# TechBoto Smart Home — products phase batch 1 (2026-12-21)

Owner direction: 15–20 products per brand toward ~2,000 detailed products,
ranking batches first. Batch 1 covers five ranking brands: Aqara,
Philips Hue, Ring, Google Nest, Tapo.

## What shipped

- **Detailed Sanity product profiles published: 10** (first productProfile
  documents; verified published perspective). The two existing flagship
  products per brand, whose specs, real images and official sources already
  exist verified in Supabase: Aqara Hub M3, Aqara Door and Window Sensor P2,
  Philips Hue Bridge, Hue White and Color Ambiance A19 75W, Ring Battery
  Doorbell 2K Plus, Ring Chime Plus, Google Nest Doorbell (battery), Nest
  Learning Thermostat (4th gen), Tapo H100, Tapo P110M. Each profile:
  authoritative verdict, strengths/considerations, compatibility notes
  (never a verdict — the deterministic checker decides), setup
  requirements, FAQs, official sources, backend-only UK/US/international
  targeting. Data: `product-profiles-batch1.json`.
- **Basic long-tail listings: 90 products** (18 new per brand, official
  product pages verified), taking each brand to 20 products on site
  (2 detailed + 18 basic noindex). Data: `basic-products-batch7.json`.
  SQL: `supabase/seed/smart-home-products/16_basic_listings_products_batch1.sql`
  then `17_verification_products_batch1.sql` (expect 18 per brand,
  all_noindex and all_have_approver true, duplicate check zero rows).

## Sequence toward 2,000

Each batch: 5 ranking brands × 18 basic long-tail + detailed Sanity
profiles for flagships, then graduation of basic products by UK/USA
search demand (specs + real image + profile + publish gate). 100 brands
× 20 = 2,000 products visible; detailed share grows by graduation.
Small brands stay full-line honest, never padded with variants.
