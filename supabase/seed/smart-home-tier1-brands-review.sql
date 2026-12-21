-- REVIEW ONLY. Requires migration 0017_smart_home_brand_profiles.sql.
-- Tier 1 smart-home anchors (2026-12-21): 10 missing brands + 10 already-seeded
-- brands reverified. Brands only; products/specs/prices/media in later batches.
-- Foundation year and headquarters are intentionally null for every row:
-- none was confirmed on an official about/legal page in this research pass
-- (see docs/smart-home/TIER1_EXPANSION_2026-12-21.md). On conflict they are
-- coalesced so re-running this file never erases values verified later.
-- last_verified_at covers brand existence and official site only.
insert into public.brands(name,slug,description,website_url,foundation_year,headquarters,source_urls,last_verified_at,is_active) values
-- Missing Tier 1 anchors (new)
('Hive','hive','UK smart heating and connected home brand from Centrica.','https://www.hivehome.com',null,null,'["https://www.hivehome.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Schlage','schlage','Smart deadbolts and door locks from Allegion.','https://www.schlage.com',null,null,'["https://www.schlage.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('August','august','Retrofit smart locks from ASSA ABLOY.','https://august.com',null,null,'["https://august.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('LIFX','lifx','Wi-Fi and Matter smart lighting, owned by Feit Electric.','https://www.lifx.com',null,null,'["https://www.lifx.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Wyze','wyze','Smart cameras, doorbells, locks and lighting.','https://www.wyze.com',null,null,'["https://www.wyze.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Blink','blink','Battery and plug-in security cameras and doorbells from Amazon.','https://blinkforhome.com',null,null,'["https://blinkforhome.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Honeywell Home','honeywell-home','Thermostats and home comfort controls from Resideo under the Honeywell Home brand.','https://www.honeywellhome.com',null,null,'["https://www.honeywellhome.com","https://www.resideo.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Homey','homey','Multi-protocol smart home hubs and platform from Athom.','https://homey.app',null,null,'["https://homey.app"]'::jsonb,'2026-12-21'::timestamptz,true),
('Xiaomi','xiaomi','Smart home devices from Xiaomi; global-official subset only.','https://www.mi.com/global',null,null,'["https://www.mi.com/global"]'::jsonb,'2026-12-21'::timestamptz,true),
('Sonos','sonos','Smart speakers, soundbars and home audio.','https://www.sonos.com',null,null,'["https://www.sonos.com"]'::jsonb,'2026-12-21'::timestamptz,true),
-- Already-seeded Tier 1 anchors (names/slugs match supabase/seed/products/smart-home JSON)
('Philips Hue','philips-hue','Smart lighting brand from Signify, maker of connected bulbs, luminaires and the Hue Bridge hub.','https://www.philips-hue.com',null,null,'["https://www.philips-hue.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Aqara','aqara','Smart home brand from Lumi United Technology, maker of Zigbee, Thread and Matter sensors, hubs and controllers.','https://www.aqara.com',null,null,'["https://www.aqara.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('IKEA','ikea','Swedish home furnishings company whose IKEA Home smart range covers lighting, sensors, blinds and the DIRIGERA hub.','https://www.ikea.com',null,null,'["https://www.ikea.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Google Nest','google-nest','Google''s smart home brand, maker of Nest thermostats, doorbells, cameras and speakers.','https://store.google.com',null,null,'["https://store.google.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Ring','ring','Amazon-owned smart home security brand, maker of video doorbells, cameras, chimes and alarm systems.','https://ring.com',null,null,'["https://ring.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Eve Systems','eve','German smart home brand from Eve Systems, maker of Matter and Thread sensors, plugs and switches with a privacy-first, no-cloud approach.','https://www.evehome.com',null,null,'["https://www.evehome.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Lutron','lutron','US lighting control company, maker of the Caséta smart lighting system, Diva smart dimmers and the Caséta Smart Hub.','https://www.lutron.com',null,null,'["https://www.lutron.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Shelly','shelly','Bulgarian smart home brand from Shelly Group, maker of Wi-Fi and Bluetooth relays, sensors and plugs for DIY home automation.','https://www.shelly.com',null,null,'["https://www.shelly.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Tapo','tapo','TP-Link''s smart home brand, maker of Matter-certified plugs, switches, sensors and hubs.','https://www.tapo.com',null,null,'["https://www.tapo.com"]'::jsonb,'2026-12-21'::timestamptz,true),
('Nanoleaf','nanoleaf','Canadian smart lighting brand, maker of modular RGB light panels, smart bulbs and the Sense+ wireless switch.','https://nanoleaf.me',null,null,'["https://nanoleaf.me"]'::jsonb,'2026-12-21'::timestamptz,true)
on conflict(slug) do update set
  description=excluded.description,
  website_url=excluded.website_url,
  foundation_year=coalesce(excluded.foundation_year,public.brands.foundation_year),
  headquarters=coalesce(excluded.headquarters,public.brands.headquarters),
  source_urls=excluded.source_urls,
  last_verified_at=excluded.last_verified_at,
  is_active=true;
