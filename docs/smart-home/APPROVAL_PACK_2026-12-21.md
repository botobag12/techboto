# TechBoto Smart Home — Worldwide Brand Approval Pack (2026-12-21)
**Status: review only. Nothing committed, published, seeded to a database, or sent anywhere by this pack.** Branch context: `restructure-smart-home` (local). Existing wave-1 pack: `docs/smart-home-wave1/RESEARCH_PACK.md` (19 brands, 2 products each researched). Existing seed JSON from 2026-12-10: 10 brands / 20 products under `supabase/seed/products/smart-home/` (Philips Hue, Aqara, IKEA, Google Nest, Ring, Eve, Lutron, Shelly, Tapo, Nanoleaf) — **none of those 10 are in wave 1**, so current researched coverage is 29 distinct brands, not 19. This pack expands beyond both sets and flags reuse instead of duplicate seeding.
## How to read this pack (honesty rules)
- **Official-source rule stands:** manufacturer site/spec/manual/press release, plus the official ecosystem registries (CSA Matter product database, Apple Home accessories list, Samsung Works with SmartThings index, Google/Amazon partner pages) for compatibility claims. Retailer/review claims never seed a spec.
- **Founded/HQ/history below are profile drafts**, corroborated in this research pass where a source is named in the note; anything marked `verify`/`Unverified` stays **blank in the database** until checked on the manufacturer's own about/legal page. Secondary company databases conflict often (Ring, LIFX, Eve, Honeywell) — that conflict is recorded, not averaged.
- **Compatibility is model-level, never brand-level.** Matter, HomeKit, Home Key, Thread border router, and hub-required are separate fields. Not stated = Unknown, never Incompatible. Mandatory failures (door/cylinder type, boiler type, wiring/neutral, voltage/socket, Z-Wave region, server region) = Not compatible.
- **No prices, ratings, reviews, or testing claims** in this pack. Subscriptions, cloud dependence, and service shutdowns are compatibility facts and must be fields.
- Official URLs are homepages/brand hubs to start verification from; exact product/spec URLs get captured per product at seeding time, with last-verified date.
## Counts
- Wave 1 already researched: **19 brands**
- Already seeded as JSON 2026-12-10 (not in wave 1): **10 brands**
- **Tier 1 additions in this pack (must-have anchors): 20 brands**
- **Tier 2 additions (subcategory/regional depth): 54 brands**
- Tier 3 watchlist (deferred, scope decision needed): **46 entries**
- **Total distinct brands with a profile row (wave 1 + Tier 1 + Tier 2): 93**
Tier 1+2 by home region (first-listed): USA 27, China 13, UK 7, Netherlands 5, Germany 4, Canada 3, France 3, Japan 2, Sweden 1, Australia origin; USA owner 1, Bulgaria 1, China origin; USA office 1, Open source; Nabu Casa USA 1, Switzerland 1, Denmark 1, South Korea 1, Israel 1, Italy 1.
## Top priorities (recommended approval order)
1. **Close the anchor gaps first (Tier 1, 20 brands):** Google Nest, Philips Hue, Aqara, IKEA, Ring, TP-Link Tapo/Kasa, Eve, Lutron, Hive, Schlage, August, Nanoleaf, LIFX, Wyze, Blink, Honeywell Home, Homey, Shelly, Xiaomi, Sonos (scope decision). Without Hue/Aqara/IKEA/Google/Ring the centre cannot credibly call itself worldwide; without Hive/Schlage/August UK heating and US locks are missing their reference brands. Ten of these already have seed JSON — reverify and reuse, do not re-research from zero.
2. **UK depth next:** Drayton Wiser, Lightwave, Heatmiser, Salus, ERA/Ultion — UK boiler/euro-cylinder/no-neutral reality is TechBoto's clearest local-SEO edge.
3. **EU system brands:** Somfy, Homematic IP, Schneider/Legrand, AVM, VELUX — Europe is not just tado/Netatmo/Bosch.
4. **US electrical/security depth:** Kwikset, Level, Leviton, GE Cync, Chamberlain, SimpliSafe, First Alert/Kidde, Rachio, Moen.
5. **Asia beyond Aqara/SONOFF:** Xiaomi (global subset only), Yeelight, EZVIZ, IMOU, Roborock/Dreame/ECOVACS (robot scope decision), LG/Midea/Haier/Panasonic/Daikin (appliance/AC scope decision). Tuya as ecosystem explainer only.
## Subcategory taxonomy (proposed)
Controllers & hubs · Voice/audio · Lighting (bulbs/strips/panels) · Switches/dimmers/relays/plugs · Climate (thermostats/TRVs/AC/underfloor) · Security (cameras/doorbells/alarms) · Locks & access (incl. garage/gates) · Sensors (motion/contact/presence/leak/smoke-CO/air) · Blinds/shutters/curtains · Energy (monitoring/EV/solar — scope decision) · Robots (vacuum/mop — scope decision) · Appliances & air (scope decision) · Garden/water (irrigation/leak shutoff) · Pro systems (KNX/installer — explainer tier).
## Ecosystem / protocol map (what compatibility must store separately)
| Ecosystem | Controller examples | Official registry to verify against |
| --- | --- | --- |
| Matter + Thread | Apple HomePod/Apple TV, Google Nest Hub/Wi-Fi Pro, Amazon Echo (selected), SmartThings Station, Homey Pro, Aqara Hub M3, IKEA DIRIGERA | CSA certified products database (csa-iot.org) |
| Apple Home / HomeKit (+ Home Key for locks) | HomePod, Apple TV 4K | Apple Home accessories list (apple.com/uk/home/accessories) |
| Google Home | Nest Hub/Audio, Google Home Speaker | Google Home / Works with Google Home pages |
| Amazon Alexa | Echo range, Ring/Blink native | Amazon Alexa smart-home partner pages |
| Samsung SmartThings | Station, Aeotec hub, Samsung TVs/fridges | Samsung compatible-devices index + partners.smartthings.com |
| Zigbee | Hue Bridge, Aqara, IKEA legacy, SONOFF, SmartThings/Aeotec, Homey, Hubitat | Manufacturer spec; Zigbee = CSA |
| Z-Wave (region variants mandatory) | Aeotec, Zooz, FIBARO, Homey, Hubitat, Ring Alarm | Z-Wave Alliance product catalog |
| Proprietary RF / DECT / io-homecontrol / Clear Connect | Lutron, Somfy, Lightwave, AVM FRITZ!, Homematic IP | Manufacturer spec only |
| Wi-Fi/cloud (shutdown risk field required) | Ring, Blink, Wyze, Tapo/Kasa, Xiaomi, Tuya devices | Manufacturer spec + service-status page |
| Local-first platforms | Home Assistant, Homey Pro, Hubitat, Shelly local API | Project/manufacturer docs |
**Service-risk warnings already found:** Belkin Wemo cloud/app shut down 2026-01-31 (HomeKit/Thread models only survive — legacy explainer, do not seed as current); Sengled Wi-Fi cloud outages reported 2025 (verify official status before any seeding); Google Nest thermostat UK/Europe withdrawal 2025; Chamberlain myQ third-party integration restrictions (verify current terms). Every cloud brand profile needs a `service_status` + `last_verified` field.
## Tier 1 — must-have anchor additions (20)
| Brand | Region / HQ | Founded | Subcategories | Seed first | Ecosystems / protocols | Official site | History / gaps / unverified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Google Nest | USA — Mountain View, CA (Google) | 1998 Google; Nest 2010 | Controllers, climate, security | Nest Hub (2nd gen), Nest Learning Thermostat (4th gen), Nest Doorbell/Cam | Google Home, Matter controller/Thread border router (selected), Alexa limited | https://store.google.com/category/connected_home | Nest founded 2010, acquired by Google 2014. GAP: Nest thermostats withdrawn from UK/Europe sale/support for early gens (2025) — region availability mandatory per model; already seeded 2 products 2026-12-10, reverify. |
| Philips Hue (Signify) | Netherlands — Eindhoven | Hue 2012; Signify spin-off 2016 | Lighting, security, sensors | Hue Bridge/Bridge Pro, White and Color Ambiance bulbs, Hue Secure | Zigbee via Bridge, Matter via Bridge, Apple/Google/Alexa/SmartThings | https://www.philips-hue.com | Lighting arm of Philips spun off 2016, renamed Signify 2018. Already seeded 2. GAP: bulb-level Matter vs bridge-level must not be conflated. |
| Aqara (Lumi United) | China — Shenzhen | Lumi 2009; Aqara brand 2016 | Hubs, sensors, locks, cameras, switches, curtains | Hub M3, FP2/FP300 presence, Smart Lock U200/U300, Camera Hub G5 Pro | Zigbee, Thread, Matter bridge/controller, Apple/Google/Alexa/SmartThings | https://www.aqara.com | Xiaomi-ecosystem origin, now independent Lumi brand. Already seeded 2. GAP: China-only vs global SKUs and server region. |
| IKEA Home smart | Sweden — Älmhult (Inter IKEA) | IKEA 1943; DIRIGERA 2022 | Hubs, lighting, blinds, sensors, plugs, air | DIRIGERA, KAJPLATS bulbs, MYGGSPRAY/MYGGBETT/TIMMERFLOTTE, FYRTUR blinds | Zigbee legacy, Matter/Thread new range, Apple/Google/Alexa via hub/Matter | https://www.ikea.com | 2025-26 shift TRÅDFRI Zigbee to Matter-over-Thread range. Already seeded 2. GAP: two radio generations; article numbers by country. |
| Ring (Amazon) | USA — Santa Monica/Hawthorne, CA | 2013 as Doorbot | Security, doorbells, alarms, lighting | Video Doorbell, Floodlight/Spotlight Cam, Ring Alarm Pro | Wi-Fi, Z-Wave (Alarm), Alexa; no Matter/HomeKit claimed | https://ring.com | Acquired by Amazon 2018. Already seeded 2. GAP: subscription-dependent features must be a spec field; HQ city sources conflict — verify official. |
| TP-Link Tapo / Kasa | China — Shenzhen (TP-Link); global subsidiaries | TP-Link 1996 | Plugs, switches, lighting, cameras, sensors, hubs, locks | Tapo P110M/P125M, Tapo H500/H100, Kasa KS205, Tapo cameras/DL locks | Wi-Fi, Matter (selected), Sub-G via Tapo hub, Apple/Google/Alexa/SmartThings | https://www.tapo.com | Kasa US-focused, Tapo global. Already seeded Tapo 2. GAP: Matter is model-specific; older Kasa/Tapo non-Matter — never brand-level claim. TP-Link corporate structure/HQ verify official. |
| Eve (ABB) | Germany — Munich | Elgato 1999; Eve Systems 2018 | Plugs, sensors, climate, cameras, blinds, switches | Eve Energy, Eve Motion, Eve Thermo, Eve Outdoor Cam, MotionBlinds | Thread, Matter, Apple Home heritage; Wi-Fi models HomeKit-only | https://www.evehome.com | Elgato smart-home line split 2018; ABB acquired 2023. Already seeded 2. GAP: founded year presentation (1999 vs 2018) needs owner wording. |
| Lutron Caséta / Serena | USA — Coopersburg, PA | 1961 | Lighting control, shades, sensors | Caséta Smart Hub, Diva/Claro dimmers, Pico, Serena shades | Clear Connect RF via hub, Apple/Google/Alexa/SmartThings; no Matter found | https://www.lutron.com | Dimmer inventor lineage; pro lines RadioRA/HomeWorks separate tier. Already seeded 2. GAP: US/Canada electrical focus; Matter absence recheck before publish. |
| Hive (Centrica) | UK — London/Windsor | 2012-13 | Climate, lighting, plugs, sensors, cameras, EV | Hive Thermostat/Mini, Radiator Valves, Hub, Hive Camera | Zigbee-ish hub system (verify), Alexa/Google/Apple (model-dependent) | https://www.hivehome.com | British Gas/Centrica connected-home arm; AlertMe acquired 2015. UK anchor missing from wave 1. GAP: exact protocols and HomeKit scope per device unverified. |
| Schlage (Allegion) | USA — Carmel, IN (Allegion) | Schlage 1920 | Locks | Encode Plus, Encode, Arrive/Connect (Z-Wave) | Wi-Fi, Thread/HomeKit + Home Key (Plus), Alexa/Google | https://www.schlage.com | US deadbolt standard. GAP: no Matter on Encode Plus per sources — verify; door/backset mandatory fields. |
| August (ASSA ABLOY) | USA — San Francisco, CA | 2012 | Locks (retrofit) | Wi-Fi Smart Lock (4th gen), Smart Keypad, DoorSense | Wi-Fi/Bluetooth, Apple/Google/Alexa; no Home Key/Matter claimed | https://august.com | Acquired by ASSA ABLOY 2017; sister to Yale. GAP: confirm current model line and Yale app migration. |
| Nanoleaf | Canada — Toronto | 2012 | Lighting panels, bulbs, strips, switches | Shapes, Elements, Essentials Matter bulbs/strip, Sense+ | Wi-Fi, Thread border router (selected), Matter (Essentials), Apple/Google/Alexa/SmartThings | https://nanoleaf.me | University of Toronto founders. Already seeded 2. GAP: Shapes Matter status ambiguous in official docs; reported 2026 ownership change unverified — do not publish until official. |
| LIFX (Feit Electric) | Australia origin; USA owner | 2012 | Lighting | Color A19/A21, Lightstrip, Outdoor, Switch | Wi-Fi, Matter/Thread (newer), Apple/Google/Alexa/SmartThings | https://www.lifx.com | Australian crowdfunded pioneer; Feit bought assets 2022. GAP: HQ city conflicting sources — leave blank until official. |
| Wyze | USA — Kirkland, WA | 2017 | Cameras, doorbells, locks, lighting, sensors | Cam v4/Pan, Video Doorbell, Lock Bolt, Bulb/Plug | Wi-Fi, Alexa/Google; Matter limited/unverified | https://www.wyze.com | Ex-Amazon founders, budget US anchor. GAP: UK/EU availability and Matter models unverified; subscription fields needed. |
| Blink (Amazon) | USA — Andover/Boston, MA | 2009 as Immedia | Cameras, doorbells | Outdoor 4, Mini 2, Video Doorbell, Sync Module | Wi-Fi, Alexa; no Matter/HomeKit claimed | https://blinkforhome.com | Acquired by Amazon 2017. GAP: founded/HQ presentation; local-storage module differences. |
| Honeywell Home (Resideo) | USA — Scottsdale, AZ (Resideo) | Resideo spin-off 2018; Honeywell lineage 1885 | Climate, safety, leak, security | T9/T10, T6 Pro, evohome (EU), Leak Detector | Wi-Fi, Apple/Google/Alexa/SmartThings (model-dependent), Matter (newer X-series verify) | https://www.honeywellhome.com | Honeywell brand licensed to Resideo. UK evohome/T6R is a different regional line. GAP: do not merge US/EU catalogues. |
| Homey (Athom / LG) | Netherlands — Enschede | 2014 | Hubs/controllers, energy | Homey Pro, Homey Pro mini, Bridge, Energy Dongle | Matter/Thread/Zigbee/Z-Wave/BLE/IR/433MHz, local-first | https://homey.app | LG took majority stake 2024. Best multi-protocol comparator vs SmartThings/Aeotec. GAP: app-store integrations are not native protocol support — separate fields. |
| Shelly (Shelly Group) | Bulgaria — Sofia | Allterco roots 2003; Shelly relay 2018 | Relays, plugs, energy, sensors, wall displays | 1PM Gen3/Gen4, Plug S, BLU Motion, Wall Display, Pro DIN-rail | Wi-Fi/BLE, Matter/Zigbee Gen4 (either/or profile), local API/MQTT | https://www.shelly.com | Ex-Allterco, listed Sofia/Frankfurt. Already seeded 2. GAP: Gen4 Matter-or-Zigbee profile switch; electrical ratings by region; reported Schneider bid unverified/completed status check. |
| Xiaomi / Mijia | China — Beijing | 2010 | Cameras, sensors, lighting, robots, appliances, locks | Smart Camera, sensors, Robot Vacuum, Air Purifier, Smart Lock (global subset) | Wi-Fi/BLE/Zigbee via gateway, Google/Alexa (global), Matter limited | https://www.mi.com/global | Huge China catalogue, small official global subset. GAP: region/server locking is the story — only seed officially sold UK/US/EU models. |
| Sonos | USA — Santa Barbara, CA | 2002 | Audio, controllers (voice) | Era 100/300, Arc, Roam, Sub | Wi-Fi, AirPlay, Alexa/Google (model-dependent), Matter controller? verify | https://www.sonos.com | Smart-home audio anchor; decide if audio is in scope. GAP: not a Matter device brand — classify as audio/controller only. |

## Tier 2 — subcategory and regional depth (54)
| Brand | Region / HQ | Founded | Subcategories | Seed first | Ecosystems / protocols | Official site | History / gaps / unverified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kwikset (ASSA ABLOY) | USA — Lake Forest, CA | 1946 | Locks | Halo/Halo Select Plus, SmartCode | Wi-Fi, Z-Wave, Matter/Thread + Home Key (Select Plus verify) | https://www.kwikset.com | US lock rival to Schlage. GAP: model-level Matter/Home Key verification. |
| Level Home | USA — San Francisco, CA | 2016 (verify) | Locks | Level Lock Pro/+, Keypad, Connect | Matter/Thread, Home Key, Apple/Google/Alexa via Matter/bridge | https://level.co | Invisible deadbolt design. GAP: founded/HQ and current Pro ecosystem claims conflict in secondary sources. |
| Ultraloq (U-tec) | USA/China — verify | Unverified | Locks, doorbells | U-Bolt Pro Wi-Fi, Bolt Fingerprint Matter (verify) | Wi-Fi/Bluetooth, Matter (selected), Alexa/Google | https://www.u-tec.com | Fingerprint-lock value brand. GAP: HQ/foundation unverified — blank until official. |
| WiZ (Signify) | Netherlands — Eindhoven (Signify) | 2017; Signify 2019 | Lighting | Connected bulbs, strips, lamps, outdoor | Wi-Fi, Matter (selected), Apple/Google/Alexa/SmartThings | https://www.wizconnected.com | Signify value Wi-Fi line vs Hue premium Zigbee. GAP: Philips-branded WiZ naming by region. |
| Sengled | China origin; USA office | 2012 (verify) | Lighting, sensors | Matter bulbs, Zigbee bulbs, plugs | Zigbee/Wi-Fi/Matter model-dependent | https://us.sengled.com | CAUTION: reported 2025 Wi-Fi cloud outages/skill removal. Seed only with service-status warning after official check. |
| GE Cync (Savant) | USA — Hyannis, MA (Savant) | C by GE 2016; Cync rebrand 2021 | Lighting, switches, plugs, cameras | Cync bulbs, Reveal, switches, thermostat | Wi-Fi/BLE mesh, Matter (newer), Alexa/Google; no HomeKit legacy | https://www.cyncsmart.com | GE Lighting consumer line under Savant. GAP: legacy C by GE incompatibility. |
| Feit Electric | USA — Pico Rivera, CA | 1978 (verify) | Lighting, plugs, cameras | Feit Smart bulbs (/HK models), plugs | Wi-Fi, HomeKit only on /HK SKUs, Alexa/Google | https://www.feit.com | Also owns LIFX. GAP: model suffix decides HomeKit — mandatory field. |
| Leviton Decora Smart | USA — Melville, NY | 1906 | Switches, dimmers, plugs, load centres | Decora Smart Wi-Fi 2nd gen, Matter switches, EV charger | Wi-Fi, Matter (selected), Apple/Google/Alexa | https://www.leviton.com | US electrical incumbent. GAP: no-neutral and regional wiring variants. |
| Inovelli | USA — verify | Unverified | Switches, dimmers, sensors | Blue Series (Zigbee), Red Series (Z-Wave), White Series (Matter/Thread) | Zigbee/Z-Wave/Matter by series | https://inovelli.com | Enthusiast switch brand, strong compatibility content. GAP: HQ/foundation/stock status unverified. |
| Hubitat | USA — verify | Unverified | Hubs/controllers | Elevation hub | Zigbee/Z-Wave/Matter, local-first, Alexa/Google | https://hubitat.com | Local-control rival to Homey/SmartThings. GAP: company fields unverified; radio region variants. |
| Home Assistant (Nabu Casa / Open Home Foundation) | Open source; Nabu Casa USA | Home Assistant 2013 | Platform/hub software, voice | Home Assistant Green/Yellow, Voice Preview Edition, SkyConnect/ZBT dongles | Matter/Thread/Zigbee/Z-Wave via dongles, local-first | https://www.home-assistant.io | Not a normal manufacturer — profile as platform, products are Nabu Casa hardware. Decision needed. |
| Drayton Wiser (Schneider Electric) | UK — Plymouth (Drayton) | Drayton 1949 (verify); Wiser 2017 | Climate (UK heating) | Wiser Kit 1/2/3, Radiator Thermostats, Heat Hub | Zigbee to hub, Alexa/Google; no HomeKit/Matter claimed | https://wiser.draytoncontrols.co.uk | UK multi-zone no-subscription anchor. GAP: channel/hot-water variants mandatory. |
| Heatmiser | UK — Blackburn (verify) | Unverified | Climate, underfloor heating | neoStat, neoHub, TouchStat | Zigbee-ish neo system (verify), Apple/Google/Alexa | https://www.heatmiser.com | UK pro heating. GAP: company fields and protocol unverified. |
| Salus Controls (Computime) | UK/EU — verify | Unverified | Climate, sensors, plugs | iT600 Smart Home, Quantum thermostat | Zigbee, Alexa/Google | https://salus-controls.com | Budget UK/EU heating. GAP: regional entities and app split. |
| Lightwave | UK — Birmingham | 2007 (verify) | Lighting, sockets, heating, sensors | Link Plus, Smart Dimmer, Smart Socket, heating | Proprietary RF via Link Plus, Apple/Google/Alexa/SmartThings; no Matter found | https://lightwaverf.com | UK no-neutral retrofit specialist. GAP: founded year official check. |
| Somfy | France — Cluses | 1969 | Blinds/shutters, gates, alarms, hub | TaHoma switch, Sonesse motors, Glydea curtains | io-homecontrol/RTS, TaHoma, Apple/Google/Alexa (model-dependent), Matter verify | https://www.somfy.com | World motorisation leader, installer channel. GAP: DIY vs pro product split. |
| Homematic IP (eQ-3) | Germany — Leer | ELV 1978; eQ-3 2006 | Climate, lighting, security, shading, access | Access Point, radiator thermostats, floor heating, door lock | Homematic IP radio, Alexa/Google; Matter bridge verify | https://homematic-ip.com | DACH whole-home system, 200+ devices. GAP: English-market availability. |
| Schneider Electric Wiser / Merten | France — Rueil-Malmaison | 1836 | Switches, climate, energy, EV | Wiser Home, KNX, EVlink | Zigbee/Matter (selected), KNX pro | https://www.se.com | Parent of Drayton; keep consumer Wiser separate from KNX pro. GAP: brand overlap with Drayton Wiser naming. |
| Legrand with Netatmo | France — Limoges | 1860 | Switches, sockets, lighting, climate | Valena/Céliane with Netatmo, Smarther thermostat | Zigbee, Apple/Google/Alexa, Matter (newer verify) | https://www.legrand.com | Electrical incumbent; Netatmo already wave 1 — cross-link, do not duplicate Netatmo profile. |
| ABB free@home / Busch-Jaeger | Switzerland — Zurich (ABB) | ABB 1988 merger | Whole-home wired/wireless, KNX | free@home, Busch-free@home, Eve parent | KNX, proprietary wireless, Matter via Eve | https://new.abb.com | Pro/installer tier. GAP: consumer relevance vs KNX complexity — Tier 2/3 decision. |
| AVM FRITZ! | Germany — Berlin | 1986 | Routers, DECT heating/lighting/sensors | FRITZ!Box, FRITZ!DECT 301/302, FRITZ!Smart Gateway | DECT ULE, Zigbee via gateway, Matter verify | https://en.avm.de | DACH router-led smart home. GAP: UK/US relevance low; Matter status. |
| devolo Home Control | Germany — Aachen | 2002 | Heating, sensors, plugs, alarms | Home Control central unit, radiator thermostat | Z-Wave | https://www.devolo.com | EU Z-Wave system. GAP: current range/support status verify. |
| VELUX | Denmark — Hørsholm | 1941 | Roof windows, blinds, climate sensors | VELUX ACTIVE, INTEGRA windows/blinds | io-homecontrol, Apple/Google/Alexa via ACTIVE | https://www.velux.com | Niche but authoritative for roof windows. GAP: installer products. |
| Hunter Douglas PowerView | Netherlands/USA — verify | 1919 (verify) | Shades | PowerView shades, hub, remotes | Proprietary RF via hub, Apple/Google/Alexa | https://www.hunterdouglas.com | Premium US shades vs Lutron Serena/Somfy. GAP: HQ/foundation presentation. |
| MotionBlinds (Coulisse) | Netherlands — Enter (verify) | Unverified | Blinds motors | MotionBlinds motors, Eve MotionBlinds kit, Matter motors | BLE, Thread/Matter (selected), Apple/Google/Alexa | https://www.motionblinds.com | Retrofit blind motors. GAP: company fields unverified. |
| Yeelight | China — Qingdao (verify) | 2012 (verify) | Lighting | Smart bulbs, strips, lamps, ceiling lights | Wi-Fi/BLE mesh, Matter (selected), Apple/Google/Alexa | https://www.yeelight.com | Xiaomi-ecosystem lighting, global retail. GAP: entity/HQ verify. |
| Tuya / Smart Life | China — Hangzhou | 2014 | Platform (white-label devices) | Smart Life app, Matter bridges/modules | Wi-Fi/BLE/Zigbee modules, Alexa/Google, Matter bridging | https://www.tuya.com | PLATFORM not a consumer brand — profile as ecosystem explainer only, never seed generic Tuya devices as a brand. Decision needed. |
| EZVIZ (Hikvision) | China — Hangzhou | 2013 (verify) | Cameras, doorbells, locks | C6N/BC1 cameras, DB2 doorbell, smart locks | Wi-Fi, Alexa/Google | https://www.ezviz.com | Global consumer arm of Hikvision. GAP: ownership disclosure wording; regional bans for parent do not automatically apply — state facts only. |
| IMOU (Dahua) | China — Hangzhou | Unverified | Cameras, doorbells | Cruiser/Ranger cameras, doorbells | Wi-Fi, Alexa/Google | https://www.imou.com | Dahua consumer brand. GAP: founded/HQ official check. |
| Roborock | China — Beijing | 2014 | Robot vacuums | Saros/Qrevo/S series | Wi-Fi, Matter (selected), Alexa/Google/Apple via Matter | https://www.roborock.com | Robot scope decision. GAP: Matter model list vs CSA ledger. |
| Dreame | China — Suzhou (verify) | 2017 (verify) | Robot vacuums, air care | X/L series robots, air purifiers | Wi-Fi, Matter (selected), Alexa/Google | https://www.dreametech.com | Fast-growing robot rival. GAP: HQ/foundation verify. |
| ECOVACS | China — Suzhou | 1998 | Robot vacuums, window robots | DEEBOT T/X series, WINBOT | Wi-Fi, Matter (selected), Alexa/Google | https://www.ecovacs.com | Robot pioneer. GAP: Matter certification per model. |
| iRobot Roomba | USA — Bedford, MA | 1990 | Robot vacuums/mops | Roomba Combo, Braava | Wi-Fi, Alexa/Google; Matter verify | https://www.irobot.com | Category creator. GAP: company status after failed Amazon acquisition — official update needed. |
| Dyson | UK/Singapore — Malmesbury/Singapore | 1991 | Air purifiers/fans, lighting, robots | Purifier Hot+Cool, Lightcycle, robot vacuum | Wi-Fi, Alexa/Google/Siri shortcuts; Matter (new robots verify) | https://www.dyson.com | Premium adjacent scope decision. GAP: HQ presentation UK vs Singapore. |
| LG ThinQ | South Korea — Seoul | LG 1958 | Appliances, TVs as controllers, AC | ThinQ appliances, WashTower, AC, Homey parent link | Wi-Fi, Matter (selected appliances/TVs), Alexa/Google | https://www.lg.com | Appliance scope decision; Homey majority owner. GAP: model-level Matter. |
| Midea | China — Foshan | 1968 | Appliances, AC | Smart AC, washers, fridges | Wi-Fi, Matter (selected), Alexa/Google | https://www.midea.com/global | World appliance giant. GAP: consumer smart-home relevance by region. |
| Haier / GE Appliances (SmartHQ) | China — Qingdao; USA Louisville | Haier 1984 | Appliances | SmartHQ appliances (US), Haier AC/fridges | Wi-Fi, Alexa/Google, Matter verify | https://www.haier.com | Split US SmartHQ vs global Haier profiles. GAP: brand structure. |
| Panasonic | Japan — Kadoma, Osaka | 1918 | AC, appliances, cameras (verify current) | Smart AC, HomeHawk (legacy verify) | Wi-Fi, Alexa/Google | https://www.panasonic.com/global | Japan anchor. GAP: current consumer smart-home range by region is thin — verify before seeding. |
| Daikin | Japan — Osaka | 1924 | AC/climate | Daikin Residential Controller, Madoka, AC Wi-Fi | Wi-Fi, Alexa/Google | https://www.daikin.com | AC specialist vs Sensibo retrofit. GAP: regional apps (Onecta etc). |
| Sensibo | Israel — Tel Aviv (verify) | 2013 (verify) | AC controllers, air quality | Sensibo Air/Sky, Pure purifier | Wi-Fi/IR, Apple/Google/Alexa/SmartThings | https://sensibo.com | Retrofit AC for UK/EU/Asia. GAP: HQ/foundation verify. |
| Mysa | Canada — St. John's (verify) | 2016 (verify) | Climate (electric heating/AC) | Mysa for Electric Baseboard, Mysa for AC | Wi-Fi, Apple/Google/Alexa, Matter (newer verify) | https://getmysa.com | North America electric-heat niche. GAP: company fields. |
| Sinopé Technologies | Canada — Saint-Jean-sur-Richelieu (verify) | Unverified | Climate, water leak, lighting | Thermostats, Sedna leak valve, switches | Zigbee/Wi-Fi, Apple/Google/Alexa/SmartThings | https://www.sinopetechnologies.com | Quebec cold-climate specialist. GAP: founded/HQ verify. |
| Sensi (Emerson / Copeland) | USA — St. Louis, MO (Emerson lineage) | Emerson 1890; Sensi 2014 (verify) | Climate | Sensi Touch 2, Sensi Lite | Wi-Fi, Apple/Google/Alexa/SmartThings | https://sensi.copeland.com | US thermostat value pick. GAP: Copeland spin-off brand ownership. |
| Chamberlain myQ / LiftMaster | USA — Oak Brook, IL | 1954 (verify) | Garage doors | myQ Smart Garage Control, LiftMaster openers | Wi-Fi, Alexa/Google (fees/verify); HomeKit bridge discontinued verify | https://www.myq.com | Garage anchor. GAP: third-party integration restrictions are a compatibility warning — official terms check. |
| Genie (Overhead Door) | USA — Mount Hope, OH (verify) | 1923 (verify) | Garage doors | Aladdin Connect, smart openers | Wi-Fi, Alexa/Google | https://www.geniecompany.com | Garage rival. GAP: company fields. |
| Rachio | USA — Denver, CO | 2013 (verify) | Irrigation | Rachio 3, Smart Hose Timer | Wi-Fi, Apple/Google/Alexa/SmartThings | https://rachio.com | Garden subcategory opener. GAP: UK relevance (hose timer only). |
| Moen Flo | USA — North Olmsted, OH | Moen 1937; Flo 2015 (verify) | Water leak/shutoff | Flo Smart Water Monitor and Shutoff, leak sensors | Wi-Fi, Alexa/Google | https://www.moen.com | Insurance-grade leak protection. GAP: plumber install, region pipe standards. |
| First Alert / BRK (Resideo) | USA — Aurora, IL (verify) | 1958 (verify) | Smoke/CO, safety | Onelink alarms, SC5 | Wi-Fi, Apple/Google/Alexa (model-dependent) | https://www.firstalert.com | Safety subcategory; Resideo-owned. GAP: regional alarm standards (UK/EU different brands). |
| Kidde (Carrier) | USA — Mebane, NC (verify) | 1917 | Smoke/CO, safety | Smart alarms, Ring-compatible alarms | Wi-Fi/Z-Wave (selected), Alexa | https://www.kidde.com | Safety rival. GAP: company fields, regional standards. |
| SimpliSafe | USA — Boston, MA | 2006 | Alarm systems, cameras, locks | Alarm kit, Smart Lock, cameras | Cellular/Wi-Fi, Alexa/Google; no Matter/HomeKit claimed | https://simplisafe.com | US DIY alarm anchor. GAP: UK operation status verify. |
| Abode | USA — San Francisco, CA (verify) | 2014 (verify) | Alarm systems, cameras | iota/Smart Security Kit, Cam 2 | Zigbee/Z-Wave, Apple/Google/Alexa | https://goabode.com | HomeKit alarm niche. GAP: company fields/support status. |
| ERA / Ultion (UK locks) | UK — verify | Unverified | Locks (UK cylinders) | ERA Smart Lock, Ultion Nuki (with Nuki) | Bluetooth/Wi-Fi bridge, Alexa/Google (verify) | https://www.eraeverywhere.com | UK euro-cylinder context wave 1 lacks. GAP: split ERA vs Ultion brands; verify entities. |
| Twinkly | Italy — Milan (verify) | 2016 (verify) | Decorative lighting | Twinkly Strings/Curtain, Squares | Wi-Fi/BLE, Apple/Google/Alexa, Matter (selected verify) | https://twinkly.com | Seasonal/decor lighting search demand. GAP: company fields. |
| GoveeLife / Lepro (lighting adjacents) | China — verify | Unverified | Lighting, appliances | Lepro bulbs/strips | Wi-Fi, Alexa/Google, Matter (selected verify) | https://www.lepro.com | Only if lighting depth needed beyond Govee. GAP: entity unverified — Tier 3 candidate. |

## Already covered — wave 1 (19) + seeded JSON (10)
Wave-1 brands (detail in `docs/smart-home-wave1/RESEARCH_PACK.md`; HQ/foundation flags there still stand):

| Brand | Region | Subcategories | Flagships researched | Ecosystems |
| --- | --- | --- | --- | --- |
| Amazon Echo / Alexa | USA | Controllers, plugs, displays | Echo, Echo Dot, Echo Show | Matter controller/Thread (selected), Zigbee (selected) |
| Apple Home / HomePod | USA | Controllers, audio | HomePod, HomePod mini, Apple TV 4K | Matter controller/Thread border router, HomeKit |
| Samsung SmartThings | South Korea/USA | Platform, hubs, appliances | Station, Dongle, Aeotec hub partner | Matter/Thread/Zigbee, Z-Wave via partner hub |
| Yale (ASSA ABLOY) | Global | Locks | Linus L2, Assure Lock 2 | Matter/Z-Wave/Wi-Fi modules, Home Key (selected) |
| Nuki | Austria | Locks | Ultra, Pro | Matter/Thread (selected), bridge models |
| SwitchBot (OneRobotics) | Japan/China | Hubs, locks, curtains, robots | Hub 2, Lock Pro, Curtain | BLE, Matter via hub, IR |
| ecobee | Canada | Climate, cameras, sensors | Premium, Enhanced | Wi-Fi, Apple/Google/Alexa/SmartThings |
| tado° | Germany | Climate | Thermostat X, Radiator Thermostat X | Matter/Thread (X), bridge (V3+) |
| Netatmo (Legrand) | France | Climate, security, weather | Thermostat, Outdoor Camera | Wi-Fi, Apple/Google/Alexa |
| Arlo | USA | Cameras, doorbells | Pro, Essential | Wi-Fi, Apple/Google/Alexa/SmartThings |
| eufy (Anker) | China | Cameras, locks, robots | SoloCam, Floodlight Cam | Wi-Fi, Apple/Google/Alexa (model-dependent) |
| Reolink | China/Hong Kong | Cameras | TrackMix, Argus | Wi-Fi/PoE, Alexa/Google (selected) |
| Bosch Smart Home | Germany | Hubs, heating, security, plugs | Controller II, Plug Compact | Zigbee-based system, Apple/Google/Alexa (selected) |
| FIBARO (Nice) | Poland | Hubs, sensors, switches | Home Center 3, Motion Sensor | Z-Wave |
| SONOFF (ITEAD) | China | Panels, relays, Zigbee | NSPanel Pro, Dongle Plus | Wi-Fi/Zigbee, Matter (selected) |
| Meross | China | Plugs, garage, lighting | Matter Plug MSS315, Garage Opener | Wi-Fi/Matter, Apple/Google/Alexa |
| Govee | China | Lighting | Strip M1, Outdoor Lights 2 | Wi-Fi/BLE, Matter (selected) |
| Aeotec | USA/EU (verify) | Hubs, Z-Wave devices | Smart Home Hub, TriSensor | Z-Wave/Zigbee/Thread (model verify) |
| Zooz | USA (verify) | Z-Wave switches/sensors | ZEN77, ZSE42 | Z-Wave |

Seeded JSON 2026-12-10 (reuse after re-verification; image licensing was unclear for all 10 — see `supabase/seed/products/smart-home/REPORT.md`): Philips Hue, Aqara, IKEA, Google Nest, Ring, Eve, Lutron, Shelly, Tapo, Nanoleaf.
## Tier 3 — watchlist, deferred pending scope decisions (46)
| Brand / group | Region | Subcategory | Why deferred |
| --- | --- | --- | --- |
| Control4 (Snap One / ADI) | USA | Pro whole-home | Installer-only; profile explainer only |
| Savant | USA | Pro whole-home | Installer-only; also owns GE Cync consumer line |
| Crestron Home | USA | Pro whole-home | Installer-only |
| Josh.ai | USA | Pro voice/control | Installer channel |
| Brilliant | USA | Wall controllers | Niche, company status verify |
| KNX manufacturers (Gira, Jung, MDT, Theben) | Germany/EU | Wired pro systems | One KNX explainer + selected brands, not full seeding |
| Siemens Smart Infrastructure | Germany | Pro/building | Building focus |
| Bosch Home Connect (appliances) | Germany | Appliances | Separate from Bosch Smart Home wave 1; appliance scope |
| Miele@home | Germany | Appliances | Premium appliance scope |
| Samsung Bespoke / Family Hub | South Korea | Appliances/TV controllers | Under SmartThings profile, not separate brand |
| TCL / Hisense | China | TVs/AC/appliances | Controller/appliance scope |
| Coway | South Korea | Air/water purifiers | HomeKit purifiers; adjacent |
| Blueair / Molekule | Sweden/USA | Air purifiers | Adjacent; Molekule status verify |
| SwitchBot adjacents: Curtain/Blind Tilt already wave 1 | Japan/China | Curtains | Covered |
| Aqara adjacents covered Tier 1 | China | — | Covered |
| Linkind / AIDOT | China | Lighting | Tuya-adjacent value lighting; verify entity |
| ORVIBO | China | Switches/hub | Asia regional |
| BroadLink | China | IR controllers | Asia/global value |
| MOES | China | Switches/sensors (Tuya/Zigbee) | White-label caution |
| Zemismart | China | Blinds/switches (Tuya/Zigbee) | White-label caution |
| HEIMAN | China | Sensors/alarms Zigbee | OEM caution |
| Nous / BlitzWolf / Gosund | China/EU | Plugs | White-label caution |
| Athom Homey adjacents: Fibaro already wave 1 | Poland | Z-Wave | Covered |
| Nice / Fibaro group (Nice) | Italy | Gates/blinds/alarms | Pro channel |
| BFT / FAAC / Came | Italy | Gates | Pro/access |
| 2N / DoorBird / Akuvox | Czech/Germany/China | Video intercom | Pro/access, high value niche |
| Reolink adjacents: Annke / Amcrest / Lorex | China/USA | Cameras NVR | Wired CCTV scope decision |
| UniFi Protect (Ubiquiti) | USA | Cameras/network | Prosumer scope decision |
| Eero (Amazon) / Nest Wifi / TP-Link Deco | USA/China | Mesh routers as Thread/Matter hubs | Controller-adjacent profiles |
| Alarm.com / ADT / Vivint | USA | Monitored security | Service-led, not product-led |
| Yale adjacents: August/Kwikset Tier 1-2 | USA | Locks | Covered |
| Bold Smart Lock | Netherlands | Cylinder locks | EU niche |
| Danalock (Poly-Control) | Denmark | Retrofit locks | EU niche, status verify |
| Tedee (Gerda) | Poland | Retrofit locks | EU niche |
| Loqed | Netherlands | Locks | Status verify — reported difficulties, official check first |
| Nuki adjacents covered wave 1 | Austria | Locks | Covered |
| Eufy adjacents: Anker SOLIX | China | Home energy | Energy scope decision |
| EcoFlow / Jackery home energy | China/USA | Batteries | Energy scope decision |
| myenergi / Ohme / Andersen (EV charging UK) | UK | EV chargers | UK energy subcategory decision |
| Hive EV / Easee / Wallbox | UK/Norway/Spain | EV chargers | Energy scope decision |
| Fronius / SolarEdge / Enphase | Austria/Israel/USA | Solar monitoring | Energy scope decision |
| Netatmo adjacents: Velux Tier 2 | France/Denmark | Climate | Covered |
| Airthings / Awair / Qingping | Norway/USA/China | Air quality sensors | Sensor depth |
| WeatherFlow / Netatmo Weather | USA/France | Weather stations | Niche |
| Pet: Petcube / Furbo / Litter-Robot | USA | Pet cameras/feeders/litter | Adjacent scope decision |
| Kitchen: June / Tovala / Anova | USA | Smart cooking | Adjacent, low priority |

## Proposed seeding waves (after approval, drafts first, staggered publish)
- **Wave 2 (anchors, reuse seed JSON):** Philips Hue, Aqara, IKEA, Google Nest, Ring, Eve, Lutron, Shelly, Tapo/Kasa, Nanoleaf — reverify every spec/price-free field and image licence, then brand profiles.
- **Wave 3 (missing anchors):** Hive, Schlage, August, LIFX, Wyze, Blink, Honeywell Home, Homey, Xiaomi (global subset), Sonos if approved.
- **Wave 4 (UK/EU depth):** Drayton Wiser, Lightwave, Heatmiser, Salus, ERA/Ultion, Somfy, Homematic IP, Schneider, Legrand, AVM, VELUX, WiZ.
- **Wave 5 (US/Asia depth):** Kwikset, Level, Leviton, GE Cync, Feit, Chamberlain, SimpliSafe, First Alert, Kidde, Rachio, Moen, Yeelight, EZVIZ, IMOU, Sensibo, Mysa, Sinopé, Sensi.
- **Wave 6 (scope-dependent):** robots (Roborock/Dreame/ECOVACS/iRobot), appliances/AC (LG/Midea/Haier/Panasonic/Daikin/Dyson), energy/EV, pro/KNX explainers, Tuya/Home Assistant platform profiles.
- Each wave: brand profile (description, founded, HQ, history, official site, last verified) + 2 flagship products first, compatibility rules per subcategory, idempotent SQL in small batches for review, publish staggered 35–40 minutes, unique images, never repeat.
## Decisions needed from Rahat
1. Scope: robot vacuums in or out? Large appliances/AC in or out? Audio (Sonos) in or out? EV/energy in or out? Pro/KNX installer systems as explainers only?
2. Platform profiles: Tuya and Home Assistant as ecosystem explainers (recommended) rather than product brands?
3. Legacy/service-dead brands (Wemo, Sengled Wi-Fi): warning explainers only (recommended), never seeded as current products?
4. Xiaomi: global-official subset only (recommended), with region/server warning on every product?
5. Approve Tier 1 + Tier 2 list and wave order above, or cut/add brands before any SQL is generated?
## Gaps and unverified — summary
- Founded/HQ marked verify/Unverified above must be confirmed on official about/legal pages or left blank; known conflicts: Ring HQ city, LIFX HQ, Eve 1999 vs 2018, Honeywell Home entity/HQ, Nanoleaf reported 2026 ownership, Shelly reported Schneider bid, iRobot/Loqed/Molekule company status.
- Matter/HomeKit/Home Key claims are model- and firmware-specific for Tapo/Kasa, Govee, Aqara, IKEA, Shelly Gen4, locks, robots, and appliances — CSA/Apple registry check per model at seeding.
- Regional availability (UK/USA/EU/Asia) and electrical variants must be captured per product; several Tier 1/2 brands are single-region (Hive/Drayton/Lightwave UK, Lutron/Leviton/Schlage US, Homematic/AVM DACH, Xiaomi/EZVIZ Asia-global split).
- Image licensing remains unclear for the 10 seeded brands and must be audited per new brand; no AI images as product photos.
- This pack is a prioritised research map, not publishable content: no brand profile or product from it goes live without official-source verification, draft review, and explicit approval.
