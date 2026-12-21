-- TechBoto Smart Home Wave 1 seed preparation (REVIEW ONLY, do not apply without approval)
-- Prepared 2026-12-21. Official manufacturer sources only. No prices, ratings,
-- reviews or testing claims. Products are draft/unverified, primary_media_id NULL:
-- image licensing is unclear for all 19 brands, no AI product photos.
-- Prerequisites: migration 0017 applied AND supabase/seed/smart-home-wave1-brands-review.sql run.
-- Idempotent: slug-keyed ON CONFLICT / NOT EXISTS guards; safe to re-run. No deletes.

-- 02: product_sources (38, one official source per product). Run after 01.
BEGIN;
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Echo (4th Gen) product page', 'https://www.amazon.com/dp/B085HK4KL6', 'Amazon', DATE '2026-12-21', '2020 release per Amazon technical details; regional availability to recheck before publish.'
FROM public.products p WHERE p.slug = 'amazon-echo-4th-gen'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Echo Dot Max product page', 'https://www.amazon.com/dp/B0D6SX8VLQ', 'Amazon', DATE '2026-12-21', '2025 release per Amazon technical details.'
FROM public.products p WHERE p.slug = 'amazon-echo-dot-max'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'HomePod (2nd generation) technical specifications', 'https://www.apple.com/uk/homepod-2nd-generation/specs/', 'Apple', DATE '2026-12-21', ''
FROM public.products p WHERE p.slug = 'apple-homepod-2nd-generation'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'HomePod mini tech specs', 'https://support.apple.com/en-us/111914', 'Apple', DATE '2026-12-21', 'Original HomePod mini (2020), not HomePod mini 2.'
FROM public.products p WHERE p.slug = 'apple-homepod-mini'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manual', 'SmartThings Station user manual EP-P9500', 'https://downloadcenter.samsung.com/content/UM/202301/20230126114319458/EP-P9500_UM_GLOBAL_Type_Rev.1.0_230117.pdf', 'Samsung', DATE '2026-12-21', 'No Z-Wave claim made; power source not recorded from manual extract.'
FROM public.products p WHERE p.slug = 'samsung-smartthings-station'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://downloadcenter.samsung.com/content/UM/202301/20230126114319458/EP-P9500_UM_GLOBAL_Type_Rev.1.0_230117.pdf');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'SmartThings Hub Dongle for TVs', 'https://www.samsung.com/us/tv-accessories/smartthings-hub-dongle-sku-vg-stdb10a-za/', 'Samsung', DATE '2026-12-21', 'Requires compatible Samsung TV; Z-Wave not supported per Samsung support. Matter support of dongle itself not stated, left blank.'
FROM public.products p WHERE p.slug = 'samsung-smartthings-dongle-vg-stdb10a'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.samsung.com/us/tv-accessories/smartthings-hub-dongle-sku-vg-stdb10a-za/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'press_release', 'Introducing the Yale Linus Smart Lock L2', 'https://www.yalehome.com/it/en/stories/news/introducing-the-yale-linus-smart-lock-l2', 'Yale', DATE '2026-12-21', 'SPECS DEFERRED: smart-lock has no specification definitions yet. Cylinder/door fit is mandatory compatibility data.'
FROM public.products p WHERE p.slug = 'yale-linus-smart-lock-l2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.yalehome.com/it/en/stories/news/introducing-the-yale-linus-smart-lock-l2');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Yale Assure Lock 2 with Wi-Fi FAQ', 'https://support.shopyalehome.com/yale-assure-lock-2-with-wi-fi-faq-B1q1o8M5q', 'Yale', DATE '2026-12-21', 'SPECS DEFERRED: smart-lock has no specification definitions yet. Module variant decides connectivity; do not publish as one connectivity claim.'
FROM public.products p WHERE p.slug = 'yale-assure-lock-2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://support.shopyalehome.com/yale-assure-lock-2-with-wi-fi-faq-B1q1o8M5q');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Nuki Smart Lock Ultra product page', 'https://nuki.io/en-gb/products/smart-lock-ultra', 'Nuki', DATE '2026-12-21', 'SPECS DEFERRED: smart-lock has no specification definitions yet.'
FROM public.products p WHERE p.slug = 'nuki-smart-lock-ultra'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://nuki.io/en-gb/products/smart-lock-ultra');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Nuki Smart Lock Pro product page', 'https://nuki.io/products/smart-lock-pro-5th-gen', 'Nuki', DATE '2026-12-21', 'SPECS DEFERRED: smart-lock has no specification definitions yet. Current page is 5th gen; confirm generation labelling before publish.'
FROM public.products p WHERE p.slug = 'nuki-smart-lock-pro'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://nuki.io/products/smart-lock-pro-5th-gen');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'SwitchBot Hub 2 product page', 'https://us.switch-bot.com/products/switchbot-hub-2', 'SwitchBot', DATE '2026-12-21', 'Matter accessories still need a Matter controller such as HomePod mini or Nest hub.'
FROM public.products p WHERE p.slug = 'switchbot-hub-2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'SwitchBot Lock Pro product page', 'https://uk.switch-bot.com/products/switchbot-lock-pro', 'SwitchBot', DATE '2026-12-21', 'SPECS DEFERRED: smart-lock has no specification definitions yet. Original Lock Pro needs a hub for Matter; Lock Pro Matter Enabled is a separate variant.'
FROM public.products p WHERE p.slug = 'switchbot-lock-pro'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://uk.switch-bot.com/products/switchbot-lock-pro');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'ecobee thermostat comparison', 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/', 'ecobee', DATE '2026-12-21', 'SPECS DEFERRED: smart-thermostat has no specification definitions yet. Wiring/HVAC type mandatory.'
FROM public.products p WHERE p.slug = 'ecobee-smart-thermostat-premium'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'ecobee thermostat comparison', 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/', 'ecobee', DATE '2026-12-21', 'SPECS DEFERRED: smart-thermostat has no specification definitions yet. Wiring/HVAC type mandatory.'
FROM public.products p WHERE p.slug = 'ecobee-smart-thermostat-enhanced'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'What are the individual tado X devices used for?', 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for', 'tado', DATE '2026-12-21', 'SPECS DEFERRED: smart-thermostat has no specification definitions yet. Boiler/interface type mandatory.'
FROM public.products p WHERE p.slug = 'tado-smart-thermostat-x-2nd-gen'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'What are the individual tado X devices used for?', 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for', 'tado', DATE '2026-12-21', 'SPECS DEFERRED: smart-thermostat has no specification definitions yet. Valve fit/adapter mandatory.'
FROM public.products p WHERE p.slug = 'tado-smart-radiator-thermostat-x'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Wireless Thermostat ORIGINAL product page', 'https://www.netatmo.com/wireless-thermostat-original', 'Netatmo', DATE '2026-12-21', 'SPECS DEFERRED: smart-thermostat has no specification definitions yet. Matter is via Thermo Hub, not native to thermostat alone.'
FROM public.products p WHERE p.slug = 'netatmo-wireless-thermostat-original'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.netatmo.com/wireless-thermostat-original');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Smart Outdoor Camera with Siren product page', 'https://www.netatmo.com/smart-outdoor-camera-with-siren', 'Netatmo', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet.'
FROM public.products p WHERE p.slug = 'netatmo-smart-outdoor-camera-with-siren'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.netatmo.com/smart-outdoor-camera-with-siren');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'Arlo Pro Security Camera 2K (6th Gen) spec sheet VMC4070', 'https://kb.arlo.com/000063719/Arlo-Pro-Security-Camera-2K-6th-Gen-Spec-Sheet-VMC4070', 'Arlo', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. Subscription-dependent recording must be a field.'
FROM public.products p WHERE p.slug = 'arlo-pro-security-camera-2k-6th-gen'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://kb.arlo.com/000063719/Arlo-Pro-Security-Camera-2K-6th-Gen-Spec-Sheet-VMC4070');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'Arlo Essential Security Camera (3rd Gen) spec sheet', 'https://kb.arlo.com/000063729', 'Arlo', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. Official dimension line contains an apparent typo; do not seed dimensions.'
FROM public.products p WHERE p.slug = 'arlo-essential-security-camera-2k-3rd-gen'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://kb.arlo.com/000063729');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'eufy SoloCam S340 product page', 'https://www.eufy.com/products/t81701w1', 'eufy', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. Official pan figures differ between pages (344/355/360 degrees); do not seed pan.'
FROM public.products p WHERE p.slug = 'eufy-solocam-s340'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.eufy.com/products/t81701w1');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'eufy Floodlight Cam E340 product page', 'https://www.eufy.com/eu-en/products/t8425321', 'eufy', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. Coverage stated as 355 degrees US and 360 degrees EU; do not seed coverage.'
FROM public.products p WHERE p.slug = 'eufy-floodlight-cam-e340'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.eufy.com/eu-en/products/t8425321');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Reolink TrackMix (Battery) product page', 'https://business.reolink.com/product/reolink-trackmix/', 'Reolink', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. IP65 in specs, IP66 in marketing copy on same page; do not seed IP rating.'
FROM public.products p WHERE p.slug = 'reolink-trackmix-battery'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://business.reolink.com/product/reolink-trackmix/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'Argus PT Ultra support specifications', 'https://support.reolink.com/c/argus-pt-ultra/', 'Reolink', DATE '2026-12-21', 'SPECS DEFERRED: security-camera has no specification definitions yet. Storage limit and IP rating differ between official pages; do not seed either.'
FROM public.products p WHERE p.slug = 'reolink-argus-pt-ultra'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://support.reolink.com/c/argus-pt-ultra/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Help for the Smart Home Controller II', 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/smart-home-controller-2-help/', 'Bosch Smart Home', DATE '2026-12-21', 'Matter role is bridge for compatible Bosch [+M] devices; NOT claimed as Thread border router. 868 MHz devices need separate radio stick.'
FROM public.products p WHERE p.slug = 'bosch-smart-home-controller-ii'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/smart-home-controller-2-help/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Plug Compact help', 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/', 'Bosch Smart Home', DATE '2026-12-21', 'hub_required left blank: depends on Bosch-system vs Matter-system use. Regional socket variant mandatory.'
FROM public.products p WHERE p.slug = 'bosch-smart-plug-compact-m'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'press_release', 'CES 2020: Home Center 3', 'https://newsroom.fibaro.com/en/ces-2020-home-center-3-the-most-advanced-smart-home-gateway-on-the-market/', 'FIBARO', DATE '2026-12-21', 'Z-Wave frequency is region-specific (EU 868 MHz in source); regional variant mandatory. Matter not stated, left blank.'
FROM public.products p WHERE p.slug = 'fibaro-home-center-3'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://newsroom.fibaro.com/en/ces-2020-home-center-3-the-most-advanced-smart-home-gateway-on-the-market/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'FIBARO Motion Sensor product page', 'https://www.fibaro.com/en/products/motion-sensor/', 'FIBARO', DATE '2026-12-21', 'Separate Apple HomeKit Bluetooth version exists; this row is the Z-Wave version only.'
FROM public.products p WHERE p.slug = 'fibaro-motion-sensor-z-wave'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.fibaro.com/en/products/motion-sensor/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'NSPanel Pro Gen2 documentation', 'https://help.sonoff.tech/docs/nspanel-pro-gen2', 'SONOFF', DATE '2026-12-21', '86-type back box regions only; neutral/wiring requirements to confirm per installation.'
FROM public.products p WHERE p.slug = 'sonoff-nspanel-pro-gen2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'SONOFF Zigbee 3.0 USB Dongle Plus ZBDongle-P', 'https://sonoff.tech/products/sonoff-zigbee-3-0-usb-dongle-plus-zbdongle-p', 'SONOFF', DATE '2026-12-21', 'ZBDongle-E is a different chipset variant; this row is ZBDongle-P only. Host required.'
FROM public.products p WHERE p.slug = 'sonoff-zigbee-dongle-plus-zbdongle-p'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://sonoff.tech/products/sonoff-zigbee-3-0-usb-dongle-plus-zbdongle-p');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Meross Matter Smart Plug MSS315', 'https://shop.meross.com/products/matter-smart-plug-mss315-us', 'Meross', DATE '2026-12-21', 'Regional socket variants (US/EU/UK/AU) and a 2023 EU batch recall exist; variant and batch checks mandatory before publish.'
FROM public.products p WHERE p.slug = 'meross-matter-smart-plug-mss315'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://shop.meross.com/products/matter-smart-plug-mss315-us');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_spec_sheet', 'Meross Smart Wi-Fi Garage Door Opener MSG200', 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68', 'Meross', DATE '2026-12-21', 'Existing opener compatibility must be checked per model; HomeKit and non-HomeKit versions differ. Matter not stated, left blank.'
FROM public.products p WHERE p.slug = 'meross-smart-garage-door-opener-msg200'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'press_release', 'Govee LED Strip Light M1 Matter Compatible announcement', 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available', 'Govee', DATE '2026-12-21', 'Only the Matter Compatible M1 variant; earlier M1 must not inherit this claim. Power source not recorded from source.'
FROM public.products p WHERE p.slug = 'govee-led-strip-light-m1-matter'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Govee Permanent Outdoor Lights 2 product page', 'https://store.govee.com/products/govee-permanent-outdoor-lights-2', 'Govee', DATE '2026-12-21', 'Length variants H705D/E/F; regional plug variant mandatory.'
FROM public.products p WHERE p.slug = 'govee-permanent-outdoor-lights-2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Aeotec Smart Home Hub 2 product page', 'https://aeotec.com/products/smartthings-smart-home-hub-2/', 'Aeotec', DATE '2026-12-21', 'Z-Wave and Thread support NOT confirmed in source checked; deliberately not seeded. Recheck before publish.'
FROM public.products p WHERE p.slug = 'aeotec-smart-home-hub-2'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manufacturer_website', 'Aeotec TriSensor 8 product page', 'https://store.aeotec.com/products/trisensor-8-zwa045', 'Aeotec', DATE '2026-12-21', 'Z-Wave region variant mandatory; Long Range only in US per source.'
FROM public.products p WHERE p.slug = 'aeotec-trisensor-8'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manual', 'ZEN77 Dimmer product manual', 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/', 'Zooz', DATE '2026-12-21', 'Neutral wire and regional electrical/Z-Wave variant mandatory; not for UK/EU wiring.'
FROM public.products p WHERE p.slug = 'zooz-zen77-s2-dimmer-800lr'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/');
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, 'manual', 'ZSE42 Water Leak XS Sensor user manual', 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/', 'Zooz', DATE '2026-12-21', 'IP66 cannot be seeded: ip_rating enum has no IP66 value. Older 700 series differs (IP64, CR2032).'
FROM public.products p WHERE p.slug = 'zooz-zse42-water-leak-xs-sensor-800lr'
  AND NOT EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/');
COMMIT;
