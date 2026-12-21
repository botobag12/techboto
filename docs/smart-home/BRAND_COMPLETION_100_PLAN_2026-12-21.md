# TechBoto Smart Home — 100 brands / ~2,000 products plan (2026-12-21)

Owner direction: complete basic-listed brands first (detailed Sanity profile +
logo, Aqara standard), then add brands 10 by 10 to at least 100, ranking
potential first (UK/USA priority, international backend targeting only).
Products then expand to 15–20 models per brand: 100 × ~20 ≈ 2,000 detailed
products for the starting phase. Basic noindex listings carry the long tail
beyond that; nothing auto-publishes.

## Where we stand

- 29 detailed brands (58 published products, real images/logos).
- 30 basic-listed brands (60 basic products): batch 1 tier-1 anchors +
  batch 2 UK/EU/US/Asia. These graduate first — Sanity brandProfile +
  official logo — taking detailed brands to 59.
- Gap to 100: 41 brands = four batches of 10 + 1.

## Next batches (ranking potential, UK/USA first)

Batch 3 (UK/USA heating, security, lighting):
Google Nest is detailed already; add: British Gas Hive rivals — Nest is done,
so: Drayton done in basic. Batch 3: Yale done. Proposed: **Ring done**.
New: **ADT, Vivint, Abode, Eufy done, Blink done** — final list:
ADT, Abode, Cove, Kangaroo, Wyze done, **Arlo done**.
Use: ADT, Abode, Cove, Kangaroo, Frontpoint, Scout Alarm, Deep Sentinel,
Ooma, Notion, YoLink.

Batch 4 (lighting/switches US/UK):
Lutron done, Leviton basic. Add: Inovelli, Zooz done, GE done, Feit Electric,
Kasa (TP-Link), Sengled (legacy warning), Wiz, Nanoleaf done, Twinkly,
Govee done, **Athom done as Homey**. Use: Inovelli, Feit Electric, Kasa,
Wiz, Twinkly, Sengled, Cync done, Treatlife, Gosund, BN-Link, Emporia.

Batch 5 (EU/Asia depth):
Add: Niko, Gira, Jung, Busch-Jaeger, Legrand, Schneider Electric (Wiser),
Hager, Theben, Steinel, DoorBird.

Batch 6 (platforms, locks, climate, energy):
Add: Tuya (ecosystem explainer), Home Assistant (platform explainer),
Control4, Crestron, Savant, Josh.ai, Brilliant, Orro, Ecobee done,
**Mysa, Flair, Keen Home, Sensibo, Ambi Climate, Bold, Tedee, Glue,
Igloohome, Ultraloq, Lockly**.

Batch 7 (final to 100+):
Add: Roborock, iRobot, Ecovacs, Dreame, Narwal (robots scope decision),
LG ThinQ, Samsung done, Hisense, Midea, Daikin (appliance/AC scope).

Scope decisions still Rahat's: robots, large appliances/AC, audio depth,
EV/energy, pro/KNX, Tuya/Home Assistant explainers, legacy warnings.

## Products: 15–20 per brand

- Per brand, list current line from official catalogue; detailed profile for
  searched/flagship models first, basic noindex for the rest so the brand
  page shows the whole line honestly.
- Small brands (August ~4–6, Homey ~5, Schlage ~6): full line detailed,
  shortfall honest, never padded with variants as separate products.
  Variants (region/voltage/plug/radio) live on one canonical page via
  product_variants (migration 0021).
- Large brands (Hue ~240, Xiaomi ~220, Tapo/Kasa ~140): top 15–20 detailed,
  remainder basic-listed, graduation by UK/USA search demand.
- Throughput: detailed product = official specs + real image + Sanity
  profile + publish gate; publish stagger 35–40 min, unique images.
- 100 brands × 15–20 ≈ 1,500–2,000 detailed products starting phase.

## Graduation protocol (every brand/product)

Staging (free-API/manual) → quality gate → human-approved basic listing
(noindex, out of sitemap) → researched detailed Sanity profile + Supabase
specs/compatibility + logo/image provenance → publish. Missing
compatibility stays Unknown; exact prices never public.

## Completion update — 2026-12-21
Batches 3–6 added 41 detailed Sanity brand profiles (ADT through Lockly),
taking Sanity brandProfile documents to 72 and the detailed brand universe
to 100 (29 catalogue brands + 30 graduated basic brands + 41 new; Aqara
overlaps catalogue/Sanity). Official logos obtained for 35/41; missing:
Notion, Sengled, JUNG, Legrand, Schneider Electric Wiser, Ambi Climate.
Basic staging/listings SQL 06–13 adds 41 brands + 82 products (2 each),
then 14 verification. Sengled and Keen Home carry legacy warnings.
Next: products 15–20 per brand toward ~2,000 detailed products.
