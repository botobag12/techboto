# TechBoto Smart Home — Worldwide Catalogue Expansion Plan (2026-12-21)

Status: plan + branch implementation. Nothing auto-published,
deployed or applied to the database by this document. Internal
counts only — never rendered in UI/API/marketing.

## The honest size of "every smart-home brand and product"

Registry evidence (accessed 2026-12-21):

| Source | Count | What it really counts |
|---|---|---|
| CSA Matter Distributed Compliance Ledger | 13,646 certified product models, 512 companies (read 2026-12-20) | Every Matter certification ever, incl. white-label clones, regional SKUs, discontinued models. Only ~720 are certified-and-buyable in the US with exact-model store links. |
| Zigbee2MQTT supported devices | 6,037 devices, 633 vendors (Dec 2026) | Community-supported Zigbee models, incl. rebrands. |
| Z-Wave Alliance Certified Product Guide | 4,500+ certified devices, hundreds of brands (2025-08) | All-time Z-Wave certifications. |
| Home Assistant | 1,000+ brands, ~1,480–1,600 integrations | Brands + services/protocols, not only device makers. |
| Top-36 brand official catalogues (this research) | ~2,002 distinct current models (range 1,800–2,300) | Distinct consumer models, colours/packs/regional plugs collapsed. Hue ~240, Xiaomi global ~220, Tapo/Kasa ~140, Govee ~140, Shelly ~130, Aqara ~110, SONOFF ~110 are the long poles. |

Planning estimate (triangulated; no authoritative census exists):

- **Meaningful active brands: ~1,500–3,000** worldwide (own
  website/support, identifiable maker); all consumer labels incl.
  white-label/Tuya long tail: 10,000–15,000+ (Alexa alone claimed
  >9,500 brands in 2020). Concentration is extreme: <100 vendors
  make ~94% of home IoT devices (Avast/Stanford).
- **Three directory tiers:** ~300–600 major brands (the
  SmartThings 430-brand / Matter-vendor tier — the approved
  93-brand pack is the top slice, detailed-profile target
  150–250); 1,500–3,000 meaningful brands with 15,000–25,000
  verified mainstream models for a comprehensive directory; the
  10,000+-brand / 40,000–90,000-product white-label long tail is
  reachable only via staging ingestion + basic listings, never
  hand-verified profiles.
- **Distinct named consumer products: ~40,000–90,000** current/
  recent; certified/mainstream subset 15,000–25,000 models;
  variants/SKUs 200,000–500,000 active (Tuya alone reports
  >1.2M cumulative SKUs developed). Variants are records on one
  canonical product page (migration 0021), never duplicate
  indexable pages. Matter lesson: same ledger = 5,397 devices or
  13,646 product models depending on variant collapsing (2.5x).
- Current state: 29 brands × 2 flagships = 58 products. That is
  ~3% of just the top-36 brands' current models. "Two per brand"
  was a seed pattern, not completeness — completeness is now
  measured per brand against its official catalogue denominator
  (`brand_catalogue_coverage`, internal only).

## Architecture (confirmed direction)

1. **Free-API discovery → private staging.** Sources in
   `src/lib/directory/config.js`, off by default, one enabled at a
   time after terms check: Wikidata (CC0), CSA Matter DCL
   (terms verify first), Open Products Facts (ODbL, staging only),
   Home Assistant manifests, Zigbee2MQTT devices, ZHA handlers,
   Tasmota templates (white-label quarantine), ESPHome Devices,
   Theengs/OpenMQTTGateway, EU EPREL (free API key, appliances),
   FCC grantee data; Z-Wave catalogue (manual verification only),
   official manufacturer sites (human-verified, never scraped).
   Verification-only, never bulk-harvested: SmartThings catalogue,
   Works with Alexa, Apple Home list, GS1, UPCitemdb. Staging
   stores factual fields only (brand/model/IDs/protocol/source/
   licence/date), never descriptions, photos or logos.
2. **Quality gate recommends, humans approve.** Staging →
   source-labelled basic listing (always noindex, out of sitemap)
   → detailed profile. No auto-publish at any tier; DB CHECK
   constraints require a named human approver.
3. **Sanity publishes everything editorial dynamically:**
   `brandProfile`, `productProfile`, `smartHomeCategory`
   (categories are now Sanity documents too). Publish in Studio =
   appears via the integrated API, no code change, no redeploy.
4. **Supabase owns structured truth:** specs, verification,
   compatibility rules, variants, media provenance, coverage audit.
   Slug is the only join key. Sanity prose never overrides specs,
   never states a price or a compatibility verdict.
5. **Integrated API:**
   - `GET /api/v1/directory/health`
   - `GET /api/v1/directory/categories` (= `/api/v1/categories`)
   - `GET /api/v1/directory/brands`, `/brands/[slug]`
   - `GET /api/v1/directory/products?q=&type=&brand=`,
     `/products/[slug]` (+ POST deviceSpecs for the verdict)
   - No exact prices, no public listing totals.

## Completeness method (per brand)

1. Audit the brand's official catalogue: record
   `expected_current_models`, catalogue URL, scope notes
   (e.g. Xiaomi global subset only), auditor + date in
   `brand_catalogue_coverage` (migration 0021, internal).
2. Discovery import fills staging with the brand's models from
   registries/datasets; de-dupe on external IDs (Matter VID:PID,
   Zigbee model, barcode, Wikidata QID).
3. Human review promotes: basic listing (noindex) for the long
   tail, detailed research for searched-for models.
4. Detailed product = official specs verified + real manufacturer
   image with provenance + brand logo + Sanity `productProfile`
   draft → Rahat publishes → publish gate. Compatibility:
   missing = Unknown, mandatory failure = Incompatible, major
   missing = do not recommend. Same-type compare only.
5. Re-audit quarterly; sources older than 365 days flagged stale.

## Waves (detailed throughput is the constraint)

Detailed products cost real research: official specs, image/logo
provenance, Sanity profile, verification. Planning rate ~4
detailed products per researcher-day, ~25 basic listings per day
after staging import. Publish stagger 35–40 minutes, unique
images, never repeated.

- **Wave A — finish the 29 live brands' flagships properly:**
  Sanity brand/product profiles for the 58, categories published
  in Studio, coverage audit denominators recorded.
- **Wave B — Tier-1 anchors (approval pack):** Hive, Schlage,
  August, LIFX, Wyze, Blink, Honeywell Home, Homey, Xiaomi
  global subset (+ Sonos if audio scope approved): brand profile
  + full current line where small (August 4, Homey 5, Schlage 6),
  flagships + basic long tail where large.
- **Wave C — product-line completion of the biggest catalogues:**
  Hue, Tapo/Kasa, Shelly, SONOFF, Aqara, Govee, SwitchBot,
  Reolink, eufy — detailed for searched models, basic (noindex)
  for the rest, so brand pages show the whole line honestly.
- **Wave D — Tier-2 regional depth:** UK heating/locks (Drayton
  Wiser, Lightwave, Heatmiser, Salus, ERA/Ultion), EU systems
  (Somfy, Homematic IP, Schneider, Legrand, AVM, VELUX), US
  electrical/security (Kwikset, Level, Leviton, GE Cync,
  Chamberlain, SimpliSafe, First Alert, Kidde, Rachio, Moen),
  Asia (Yeelight, EZVIZ, IMOU).
- **Wave E — discovery-scale basic directory:** enable sources
  one at a time (Wikidata → Zigbee2MQTT → Home Assistant
  manifests → Matter DCL after CSA terms), import to staging,
  quality-gate, human-approve basic listings in batches.
  Detailed graduation follows search demand, UK/USA first,
  international second (backend targeting only, never a public
  claim).
- **Scope decisions still Rahat's:** robots, large appliances/AC,
  audio, EV/energy, pro/KNX explainers, Tuya/Home Assistant as
  ecosystem explainers, legacy Wemo/Sengled warning pages.

## Gates that never bend

- Official manufacturer/standards sources decide detailed facts.
- Unverified fields stay blank; no invented foundation/HQ/history,
  prices, ratings or testing claims.
- Basic listings always noindex/out of sitemap; detailed only
  after verification + Rahat's publish act.
- Logos/product images: official source + provenance recorded,
  remove on objection; AI images never presented as product photos.
- Regional truth explicit: model/voltage/plug/radio/server region
  variants; blank country data means not verified, never worldwide.
- Performance guarded: slim API summaries, pagination, ISR;
  catalogue scale must not slow pages.
