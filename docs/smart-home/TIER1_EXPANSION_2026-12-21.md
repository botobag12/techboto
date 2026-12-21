# TechBoto Smart Home — Tier 1 Expansion (2026-12-21)

**Status: review only. Nothing applied to a database, published, deployed, pushed, or committed by this document.** Branch: `restructure-smart-home`. Source pack: `docs/smart-home/APPROVAL_PACK_2026-12-21.md`. Companion review SQL: `supabase/seed/smart-home-tier1-brands-review.sql` (brands only, requires migration `0017_smart_home_brand_profiles.sql`).

## Rules applied

- Official manufacturer sources only (product, spec, support, and press pages on the manufacturer's own domains, plus Resideo for Honeywell Home evohome). Retailer/review claims were not used to seed any fact; where a search surfaced only secondary coverage, the item is marked unverified below.
- No prices, ratings, reviews, or testing claims anywhere in this document or the SQL. Prices seen on official pages during research were deliberately not recorded.
- Compatibility is model-level, never brand-level. Matter, Thread border router, HomeKit, and Home Key are separate fields. Not stated by the manufacturer = Unknown, never Incompatible.
- Foundation year and headquarters are **null in the SQL for all 20 brands**: none was confirmed on an official about/legal page in this pass, and the approval pack already records conflicts (Ring, LIFX, Eve, Honeywell Home). The approval-pack years/HQs remain draft notes, not database values.
- Availability notes are backend research notes (UK / USA / international), not public copy. "Officially listed" means the manufacturer's own regional store/support pages show the product; it is not a stock guarantee.

## Counts

- Tier 1 anchors total: **20 brands**
- Missing anchors researched in this expansion: **10** (Hive, Schlage, August, LIFX, Wyze, Blink, Honeywell Home, Homey, Xiaomi global subset, Sonos)
- Existing seeded brands reverified: **10** (Philips Hue, Aqara, IKEA, Google Nest, Ring, Eve, Lutron, Shelly, Tapo, Nanoleaf) — 20 seed JSON products from 2026-12-10
- Product shortlist: **20 products** (2 per missing brand), each with an official URL and mandatory compatibility fields
- SQL rows: **20 brands** (10 new + 10 seeded, idempotent on slug, existing foundation/HQ preserved via `coalesce`)

## Missing anchors — brand notes and availability (backend)

| Brand | Official site | UK | USA | International | Key compatibility facts / caveats |
| --- | --- | --- | --- | --- | --- |
| Hive (Centrica) | https://www.hivehome.com | Core market; heating, radiator valves, hub sold direct | No official US heating offer found | UK-centric; do not assume EU/US sale | Hub required for app control (current Hive Hub / Hub 360; original Hub 1 does not support Radiator Valves). Alexa/Google Assistant stated for thermostats; HomeKit and Matter not claimed on pages checked = Unknown. Protocol radio not named on consumer pages checked — leave protocol Unknown until an official spec/manual names it. |
| Schlage (Allegion) | https://www.schlage.com | No UK deadbolt offer found; US door standards | Core market | North America focus | Encode Plus: built-in Wi-Fi, Apple HomeKit + Home Key, Alexa/Google via Schlage Home app. No Matter claim found on official Encode Plus pages = Unknown (do not publish "no Matter" as fact without an official statement). Newer Sense Pro / Select models appear in official selector — recheck line-up before seeding beyond Encode family. |
| August (ASSA ABLOY) | https://august.com | No official UK offer found | Core market | North America focus | Retrofit over existing single-cylinder deadbolt. Wi-Fi built in (no bridge), HomeKit over Bluetooth, Alexa/Google/SmartThings stated in official FAQ. No Z-Wave (official FAQ states this explicitly). August/Yale app overlap: bundle page references both August and Yale Access apps — capture app field per SKU. |
| LIFX (Feit Electric) | https://www.lifx.com | Official store presence; check E27/B22 SKUs per product | Core market (E26) | AU/NZ variants exist (B22/E27 model codes on official Matter page) | Newer models Matter pre-installed (Wi-Fi + Thread); older LCM3 models Matter via firmware update, LCM2 cannot. Updating to Matter decommissions legacy HomeKit connection (official support). Socket/voltage is a mandatory per-SKU field. |
| Wyze | https://www.wyze.com | Official UK store section exists (en-uk Cam v4 listing) — verify range depth before claiming UK availability per model | Core market | Canada store section also official; EU availability unverified | Wi-Fi/cloud brand; Alexa/Google/IFTTT stated for Cam v4; Matter/HomeKit not claimed on pages checked = Unknown. Subscription (Cam Plus) gates advanced detection/cloud storage — mandatory field. Lock Bolt v1 is Bluetooth-only; v2 adds Wi-Fi — never merge. |
| Blink (Amazon) | https://blinkforhome.com | Sold via official retailers (Mini 2 FAQ: EU/UK via retailers); cloud storage 30 days EU/UK vs 60 days US/CA/MX/AU/NZ | Core market | CA/MX/AU/NZ/EU/UK named in official FAQ | Sync Module required for Outdoor 4, not for Mini 2. Local storage depends on module generation (Sync Module 2 USB; XR microSD; Core none). Sync Module XR Extended Range is US/Canada only (official FAQ). Newer Outdoor 2K+ / Mini 2K+ models now listed officially — shortlist below keeps Outdoor 4/Mini 2 as the documented anchors; consider swapping to 2K+ at seeding. Alexa stated; Matter/HomeKit not claimed = Unknown. |
| Honeywell Home (Resideo) | https://www.honeywellhome.com | evohome/T6R regional line via Resideo UK | T-series (T9/T10) US line | EMEA evohome; US and EU catalogues must not be merged | Brand licensed to Resideo. Some T9 SKUs are marked Discontinued on the official US store while other variants remain listed — seed by exact SKU only, recheck at seeding. App transition: First Alert app is the latest app for T5/T6/T9/T10 per official support (Sept 2025) — capture app field. Matter not claimed on pages checked = Unknown. |
| Homey (Athom) | https://homey.app | Homey Pro mini launched UK before wider Europe (official news) | Homey Pro sold with US Z-Wave frequencies + US adapter; Pro mini US/Canada first | Pro mini now worldwide per official news; regional stores exist | Homey Pro (2026): Matter v1.5, Thread border router, Zigbee 3.0, Z-Wave 700, BLE, IR, 433 MHz (transmission off in US/Canada/South Korea). Pro mini: Ethernet only, no Wi-Fi/BLE/Z-Wave/433/IR without Homey Bridge. App-store integrations are not native protocol support — separate fields. Software updates for Pro until at least June 2031 (official). |
| Xiaomi / Mijia (global subset only) | https://www.mi.com/global | UK store lists Smart Camera C500 Pro/C500 officially | US smart-home range thin/unverified in this pass — do not claim | Global/UK/SG pages official; China catalogue is far larger and out of scope | Only seed models officially listed on global/UK/EU Xiaomi pages. Region/server locking and Xiaomi Home app account region are mandatory fields on every product. Alexa/Google stated on C500 Pro UK page; Matter/HomeKit not claimed = Unknown. Robot Vacuum 6 is on the global site but robot scope is still an open owner decision. |
| Sonos | https://www.sonos.com | UK store official | Core market | Wide international store network | Audio/controller scope decision still open. Era 100: Wi-Fi, Bluetooth, AirPlay 2, Alexa, Sonos Voice Control; Google Assistant not claimed for Era 100 on pages checked. Voice-service availability varies by country/language (official). No Matter claim found = Unknown; classify as audio/voice controller only, never as a Matter device brand. |

## Product shortlist — 2 per missing brand (20)

Mandatory fields = fields that must be captured before the product can be seeded/published; a mandatory failure means Not compatible, a missing value means Unknown.

### Hive
1. **Hive Thermostat Mini (SLT6)** — https://www.hivehome.com/shop/smart-heating
   Official facts: app control, schedules, geolocation alerts, frost protection; Alexa/Google Assistant; hub + receiver required for connected mode; standalone mode exists without app control.
   Mandatory: boiler/system type (combi vs conventional with hot water), single vs dual channel receiver, hub generation, hub-required = yes for app, voice platforms, region = UK.
2. **Hive Radiator Valve** — https://www.hivehome.com/shop/smart-heating/hive-radiator-valve
   Official facts: requires current Hive Hub or Hub 360 (Hub 1 unsupported); works with most water-based radiators (gas/oil), not electric radiators; TRV head replacement with adaptors (M30/M28/RA/Giacomini/Caleffi per official install guide); Heat on Demand links to Hive Thermostat.
   Mandatory: valve body/adaptor type, existing TRV vs manual valve, heating type (wet vs electric), hub generation, region = UK.

### Schlage
1. **Schlage Encode Plus Smart WiFi Deadbolt (BE499)** — https://www.schlage.com/en/home/smart-locks/encode-plus.html
   Official facts: built-in Wi-Fi (2.4 GHz), HomeKit + Apple Home Key, Alexa/Google via Schlage Home app, 100 access codes, 4 AA batteries, door thickness 1-3/8–1-3/4 in (thick-door kit beyond), backset adjusts 2-3/8 / 2-3/4 in.
   Mandatory: door thickness, backset, cross/edge bore, handing, Wi-Fi band, Home Key phone/watch requirements, Matter = Unknown, region = USA/NA.
2. **Schlage Encode Smart WiFi Deadbolt** — https://www.schlage.com/en/home/products/BE489WBGRWFFF.html
   Official facts: built-in Wi-Fi, Alexa/Google voice, 100 codes, 4 AA, fits 1-3/8–1-3/4 in doors, 2-3/8 / 2-3/4 in backset. No HomeKit/Home Key claim on the Encode (non-Plus) page checked.
   Mandatory: as Encode Plus, plus HomeKit/Home Key = not claimed (Unknown until official selector/spec confirms), trim/SKU exactness.

### August
1. **August Wi-Fi Smart Lock** — https://august.com/products/august-wifi-smart-lock
   Official facts: retrofit on existing single-cylinder deadbolt, built-in Wi-Fi 802.11 b/g/n 2.4/5 GHz (no bridge), HomeKit over Bluetooth, Alexa/Google/SmartThings (official FAQ), 2× CR123, DoorSense included, no Z-Wave (official FAQ).
   Mandatory: existing deadbolt type/compatibility check, door clearance (41 mm each side per FAQ), Wi-Fi band, app (August vs Yale Access), Matter/Home Key = not claimed.
2. **August Wi-Fi Smart Lock + Smart Keypad (bundle)** — https://august.com/products/august-wifi-smart-lock-keypad-bundle
   Official facts: Yale Keypad in bundle, 4 AAA for keypad, August or Yale Access app; keypad operating range −25 °C to 50 °C (official support specs).
   Mandatory: keypad-to-lock pairing/app, battery types per component, outdoor rating of keypad (not stated on pages checked = Unknown), region = USA/NA.

### LIFX
1. **LIFX SuperColor A21 1600 lm** — https://www.lifx.com/products/supercolor-1600lm-a21
   Official facts: Matter certified, Wi-Fi + Thread, Apple Home/Alexa/Google Home/SmartThings, E26 base, 120–240 V, 2.4 GHz Wi-Fi, indoor only, no hub required.
   Mandatory: socket type (E26 vs E27/B22 regional SKUs), voltage, indoor/outdoor, Matter pre-installed vs firmware-upgradeable (LCM edition), Thread border router requirement per ecosystem.
2. **LIFX Everyday Lightstrip 20 ft** — https://www.lifx.com/products/lifx-everyday-20ft-tape
   Official facts: Matter certified, Wi-Fi + Thread via included controller, Apple/Google/Alexa/SmartThings, extendable/cuttable, indoor only, **not compatible with SuperColor Lightstrip** (official page).
   Mandatory: strip family compatibility (Everyday vs SuperColor), controller/power supply region plug, length/extension limits, indoor rating.

### Wyze
1. **Wyze Cam v4** — https://www.wyze.com/products/wyze-cam (specs: https://support.wyze.com/hc/en-us/articles/23746258989851-Wyze-Cam-v4-Tech-Specs)
   Official facts: 2.5K QHD, IP65, wired USB power (not battery), 2.4 GHz Wi-Fi 6, Alexa/Google/IFTTT, local microSD (card required) + subscription cloud/AI detection.
   Mandatory: power source (wired), Wi-Fi band, storage route (local card size vs subscription), subscription-gated features, region/store (US vs UK listing), Matter/HomeKit = not claimed.
   Note: official pages disagree on max microSD (256 GB vs 512 GB) and dimensions — resolve from the spec/support page at seeding, do not average.
2. **Wyze Lock Bolt v2 (WLCKB2)** — https://www.wyze.com/products/wyze-lock-bolt-v2
   Official facts: fingerprint + keypad, built-in 2.4 GHz Wi-Fi, replaces single-cylinder deadbolt on standard US doors, not for glass/sliding/mortise/multi-point (official FAQ), 8 AA, IP53.
   Mandatory: door type (single-cylinder deadbolt only), backset/bore, v1-vs-v2 connectivity (v1 Bluetooth-only), voice platforms (not claimed on pages checked = Unknown), region = USA.

### Blink
1. **Blink Outdoor 4** — https://blinkforhome.com/products (requirements: https://support.blinkforhome.com/sync-module-reqs)
   Official facts: battery camera, Sync Module required, 2.4 GHz Wi-Fi only, local storage via Sync Module 2 (USB) or XR (microSD, US/CA only for Extended Range), person detection via subscription.
   Mandatory: Sync Module generation, storage route, subscription-gated features, Wi-Fi band, region (XR restriction), Alexa; Matter/HomeKit = not claimed.
2. **Blink Mini 2** — https://support.blinkforhome.com/en_GB/faq-mini-2
   Official facts: plug-in USB-C, no Sync Module required (required only for Local Storage), IP65 outdoors only with Weather-Resistant Power Adapter (sold separately), Alexa via Blink SmartHome Skill, EU/UK sold via retailers, 30-day EU/UK vs 60-day US cloud storage with subscription.
   Mandatory: power adapter type for outdoor use, storage route, subscription features, region/retail channel, Wi-Fi band.

### Honeywell Home (Resideo)
1. **Honeywell Home T9 Smart Thermostat (US)** — https://www.honeywellhome.com/products/t9-smart-thermostat
   Official facts: low-voltage Wi-Fi thermostat, 2.4/5 GHz, remote room sensors via proprietary 900 MHz radio, Alexa/Google/SmartThings/HomeKit listed in official comparison, C-wire adapter included, pro install advised for line-voltage/dual-fuel/fan-coil/2-wire heat-only.
   Mandatory: exact SKU (some T9 variants marked Discontinued officially), HVAC type/stages, C-wire, sensor compatibility by series, app (Resideo vs First Alert), region = USA. Do not seed until current-SKU status is rechecked.
2. **evohome Connected Thermostat Pack ATP921R3100 (UK/EU)** — https://www.resideo.com/gb/en/products/energy/evohome/atp921r3100-evohome-connected-thermostat-pack-table-stand-receiver-atp921r3100/
   Official facts: up to 12 zones, built-in Wi-Fi controller + RF boiler relay, 868–870 MHz radio, Google Assistant/Alexa/IFTTT, compatible with 24–230 V on/off and OpenTherm appliances incl. combi boilers and heat pumps (per pack page; OpenTherm bridge is a separate pack ATP951M3118).
   Mandatory: boiler type + OpenTherm vs on/off relay pack, hot-water kit requirement, zone/radiator controller counts, radio region (868 MHz = EU/UK), app (TCC/Resideo), region = UK/EU. Never merge with US T-series.

### Homey
1. **Homey Pro (2026)** — https://homey.app/en-us/homey-pro/ (regional equivalents exist; support comparison: https://support.homey.app/hc/en-us/articles/360015447093-Homey-Pro-models-compared)
   Official facts: Matter v1.5, Thread border router, Zigbee 3.0, Z-Wave 700, BLE 5.0, IR, 433 MHz (off in US/CA/KR), Wi-Fi 2.4/5 GHz, Ethernet via adapter, updates until at least June 2031.
   Mandatory: Z-Wave region/antenna variant, power adapter region, 433 MHz regional disablement, native protocols vs app-store integrations, local-first/cloud features split.
   Note: official pages show both 2 GB (early 2023) and 4 GB (2026) RAM by model year — seed by exact model year.
2. **Homey Pro mini (2025)** — https://homey.app/en-dk/homey-pro-mini/ (regional equivalents exist)
   Official facts: Ethernet (gigabit) only — no Wi-Fi; Matter v1.5, Zigbee 3.0, Thread border router; Z-Wave/BLE/433/IR only via Homey Bridge (sold separately); 1 GB RAM (~20 apps); launched US/CA/UK, now worldwide per official news.
   Mandatory: wired network requirement, Bridge dependency for Z-Wave/BLE/433/IR, app-count limit, power adapter region.

### Xiaomi (global subset only)
1. **Xiaomi Smart Camera C500 Pro (MJSXJ16CM)** — https://www.mi.com/uk/product/xiaomi-smart-camera-c500-pro/ (specs: https://www.mi.com/global/product/xiaomi-smart-camera-c500-pro/specs/)
   Official facts: dual-band Wi-Fi + Bluetooth 5.2 (Bluetooth Mesh gateway), microSD 8–256 GB / NAS / paid cloud storage, Alexa/Google voice on UK page, Xiaomi Home app.
   Mandatory: sales region + Xiaomi Home account/server region, storage route + paid-cloud features, plug/adapter region, Matter/HomeKit = not claimed.
2. **Xiaomi Robot Vacuum 6** — https://www.mi.com/global/product/xiaomi-robot-vacuum-6/
   Official facts: Xiaomi Home app control, Alexa/Google voice (footnote conditions apply), dock-based mopping/dust collection. **Robot scope decision still open** — shortlist only, do not seed until owner approves robots.
   Mandatory: scope approval, sales region + account/server region, dock water/power requirements, consumables, Matter = not claimed on page checked.

### Sonos (audio scope decision open)
1. **Sonos Era 100** — https://www.sonos.com/en/shop/era-100
   Official facts: Wi-Fi + Bluetooth + USB-C line-in (adapter separate), AirPlay 2, Alexa, Sonos Voice Control, Siri via Apple Home/AirPlay (limited), voice availability varies by country/language, must be set up on Wi-Fi with Sonos app.
   Mandatory: scope approval (audio), voice services by country/language, line-in/Ethernet adapter requirement, stereo-pair/surround bonding rules, Google Assistant = not claimed for this model.
2. **Sonos Arc Ultra** — https://www.sonos.com/en/shop/arc-ultra
   Official facts: HDMI eARC required for Dolby Atmos/lossless formats, AirPlay 2, microphone array with mic switch, Trueplay iOS/Android.
   Mandatory: scope approval, TV HDMI eARC/ARC capability, voice services by country, surround/sub bonding compatibility, Matter = not claimed.

## Existing seeded brands — reverify status (10 brands / 20 JSON products)

Seed source: `supabase/seed/products/smart-home/` (2026-12-10) + `REPORT.md`. Image licensing was unclear for all 10 brands then and remains an open audit item; nothing below clears images for publication.

| Brand (slug) | Seeded products | Reverify status 2026-12-21 | Action before publish |
| --- | --- | --- | --- |
| Philips Hue (`philips-hue`) | Bridge; White and Color Ambiance A19 75W | Still current; Bridge Pro now exists alongside Bridge, both Matter via Bridge (official Hue Matter page). Newer Matter-logo bulbs can connect directly via Thread border router — bulb-level vs bridge-level Matter must stay separate fields. | Add Bridge Pro as separate product later; recheck seeded bulb SKU (Chromasync) Matter logo status. |
| Aqara (`aqara`) | Hub M3; Door and Window Sensor P2 | Hub M3 still listed US/EU officially (Matter bridge + controller, Zigbee/Thread). P2 not rechecked model-by-model in this pass. | Recheck P2 official listing + region/server notes; capture China-only vs global SKU split. |
| IKEA (`ikea`) | DIRIGERA Hub; MYGGSPRAY | DIRIGERA/MYGGSPRAY belong to the Matter-over-Thread generation; DIRIGERA acts as Matter bridge (legacy Zigbee), Matter controller, and Thread border router. Secondary coverage of the Nov 2025 range was seen, but IKEA's own pages were not captured in this pass — treat range details as unverified until ikea.com pages are recorded. | Capture official IKEA Matter/DIRIGERA pages; article numbers by country; two radio generations field. |
| Google Nest (`google-nest`) | Learning Thermostat 4th gen; Doorbell (battery) | Official Google support: 1st/2nd gen (incl. Europe 2nd gen) support ended 25 Oct 2025. 4th gen is a North America product; UK/Europe thermostat availability is the known gap from the approval pack. Doorbell not rechecked in this pass. | Region availability mandatory per model; never present 4th gen as UK-buyable; recheck Doorbell official listing. |
| Ring (`ring`) | Battery Doorbell 2K Plus; Chime Plus | Both still listed officially (US + UK variants; UK bundle pairs doorbell with Chime 3rd Gen, not Chime Plus — regional bundle difference). Subscription-gated features remain a mandatory field. | Capture UK vs US SKU/bundle differences; HQ city still unverified (null in SQL). |
| Eve (`eve`) | Eve Motion; Eve Energy | Both still listed officially as Matter-over-Thread; hub with Matter controller + Thread border router required; no Eve cloud/subscription (official). Eve Store AI-image note from seed report still stands. | Founded-year presentation (1999 vs 2018) still owner wording decision; keep null in SQL. |
| Lutron (`lutron`) | Caséta Smart Hub; Diva Smart Dimmer | No official Lutron page captured in this pass; approval-pack position stands (Clear Connect RF via hub, no Matter found). Secondary coverage agrees but cannot seed the claim. | Recheck lutron.com Caséta pages for Matter wording before publishing any Matter field; US/Canada electrical focus. |
| Shelly (`shelly`) | 1PM Gen3; BLU Motion | Gen4 line now official: multiprotocol Wi-Fi/BLE/Zigbee + Matter, with Matter-vs-Zigbee profile switching (official Shelly docs). Gen3 seed remains a valid older generation, not the current flagship. | Decide Gen3 vs Gen4 seeding order; electrical ratings by region; reported Schneider bid still unverified. |
| Tapo (`tapo`) | P110M; H100 | Not rechecked on tapo.com in this pass; approval-pack position stands (Matter model-specific, H100 Matter bridging sourced to kit/guide pages in seed report). | Recheck official Tapo specs for P110M/H100; Kasa remains a separate US line — do not merge into `tapo` slug without owner decision. |
| Nanoleaf (`nanoleaf`) | Shapes Hexagons; Sense+ | Official Nanoleaf Matter page: Matter varies by product/generation; Shapes listed with Thread border router; Sense+ Matter over Thread. Shapes Matter-device status still needs the exact official product page wording (seed report ambiguity not fully resolved). Reported 2026 ownership change still unverified — do not publish. | Capture exact Shapes/Sense+ official compatibility wording + firmware conditions. |

## SQL companion

`supabase/seed/smart-home-tier1-brands-review.sql`:

- 20 brand rows, brands only — no products, specs, prices, or media.
- Requires migration 0017 (`foundation_year`, `headquarters`, `source_urls`, `last_verified_at` columns).
- `foundation_year` and `headquarters` are null for every row (unverified in this pass); on conflict they are `coalesce`d so re-running never erases values verified later.
- Idempotent on `slug`; seeded-brand slugs/names match the 2026-12-10 JSON (`tapo`, `eve`, `philips-hue`, `google-nest`, etc.) to avoid duplicates.
- `last_verified_at` records this research pass date for brand existence/official site only — it does not certify foundation, HQ, or history.
- Review only: not applied.

## Open decisions / caveats

1. Sonos (audio) and Xiaomi Robot Vacuum 6 (robots) remain scope decisions; both are shortlisted, neither is approved for seeding.
2. Xiaomi: global/UK/EU-official subset only; US smart-home availability unverified in this pass.
3. Blink: newer Outdoor 2K+/Mini 2K+ exist officially — owner may prefer seeding those instead of Outdoor 4/Mini 2.
4. Honeywell Home T9: exact current SKU must be rechecked (discontinued variants on official store).
5. Hive protocol radio, Schlage/August/Wyze/Blink/Sonos Matter status, and several voice-platform fields are Unknown (not claimed officially), not Incompatible.
6. Wyze Cam v4 official pages conflict on microSD maximum and dimensions; Homey Pro RAM differs by model year; August app naming overlaps Yale — all must be resolved per exact SKU at seeding.
7. Foundation/HQ/history for all 20 brands still need official about/legal-page verification before any non-null value is stored or published.
8. Image licensing audit still open for the 10 seeded brands and not started for the 10 new brands; no AI images as product photos.
