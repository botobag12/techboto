-- TechBoto Smart Home Wave 1 seed preparation (REVIEW ONLY, do not apply without approval)
-- Prepared 2026-12-21. Official manufacturer sources only. No prices, ratings,
-- reviews or testing claims. Products are draft/unverified, primary_media_id NULL:
-- image licensing is unclear for all 19 brands, no AI product photos.
-- Prerequisites: migration 0017 applied AND supabase/seed/smart-home-wave1-brands-review.sql run.
-- Idempotent: slug-keyed ON CONFLICT / NOT EXISTS guards; safe to re-run. No deletes.
-- 04: READ-ONLY verification queries. Run after 01-03; expect 38 / 38 / 21 / 17.
-- 04: READ-ONLY verification queries. Run after 01-03.
-- Expect: 38 products, 38 sources, 21 products with specs, 17 deferred with none, 0 published/imaged.
WITH wave1(slug) AS (VALUES
  ('amazon-echo-4th-gen'),
  ('amazon-echo-dot-max'),
  ('apple-homepod-2nd-generation'),
  ('apple-homepod-mini'),
  ('samsung-smartthings-station'),
  ('samsung-smartthings-dongle-vg-stdb10a'),
  ('yale-linus-smart-lock-l2'),
  ('yale-assure-lock-2'),
  ('nuki-smart-lock-ultra'),
  ('nuki-smart-lock-pro'),
  ('switchbot-hub-2'),
  ('switchbot-lock-pro'),
  ('ecobee-smart-thermostat-premium'),
  ('ecobee-smart-thermostat-enhanced'),
  ('tado-smart-thermostat-x-2nd-gen'),
  ('tado-smart-radiator-thermostat-x'),
  ('netatmo-wireless-thermostat-original'),
  ('netatmo-smart-outdoor-camera-with-siren'),
  ('arlo-pro-security-camera-2k-6th-gen'),
  ('arlo-essential-security-camera-2k-3rd-gen'),
  ('eufy-solocam-s340'),
  ('eufy-floodlight-cam-e340'),
  ('reolink-trackmix-battery'),
  ('reolink-argus-pt-ultra'),
  ('bosch-smart-home-controller-ii'),
  ('bosch-smart-plug-compact-m'),
  ('fibaro-home-center-3'),
  ('fibaro-motion-sensor-z-wave'),
  ('sonoff-nspanel-pro-gen2'),
  ('sonoff-zigbee-dongle-plus-zbdongle-p'),
  ('meross-matter-smart-plug-mss315'),
  ('meross-smart-garage-door-opener-msg200'),
  ('govee-led-strip-light-m1-matter'),
  ('govee-permanent-outdoor-lights-2'),
  ('aeotec-smart-home-hub-2'),
  ('aeotec-trisensor-8'),
  ('zooz-zen77-s2-dimmer-800lr'),
  ('zooz-zse42-water-leak-xs-sensor-800lr')
)
SELECT pt.slug AS product_type, count(*) AS products,
       count(DISTINCT ps.product_id) AS products_with_specs,
       count(DISTINCT s.id) AS source_rows
FROM wave1 w
JOIN public.products p ON p.slug = w.slug
JOIN public.product_types pt ON pt.id = p.product_type_id
LEFT JOIN public.product_specifications ps ON ps.product_id = p.id
LEFT JOIN public.product_sources s ON s.product_id = p.id
GROUP BY pt.slug ORDER BY pt.slug;
WITH wave1(slug) AS (VALUES
  ('amazon-echo-4th-gen'),
  ('amazon-echo-dot-max'),
  ('apple-homepod-2nd-generation'),
  ('apple-homepod-mini'),
  ('samsung-smartthings-station'),
  ('samsung-smartthings-dongle-vg-stdb10a'),
  ('yale-linus-smart-lock-l2'),
  ('yale-assure-lock-2'),
  ('nuki-smart-lock-ultra'),
  ('nuki-smart-lock-pro'),
  ('switchbot-hub-2'),
  ('switchbot-lock-pro'),
  ('ecobee-smart-thermostat-premium'),
  ('ecobee-smart-thermostat-enhanced'),
  ('tado-smart-thermostat-x-2nd-gen'),
  ('tado-smart-radiator-thermostat-x'),
  ('netatmo-wireless-thermostat-original'),
  ('netatmo-smart-outdoor-camera-with-siren'),
  ('arlo-pro-security-camera-2k-6th-gen'),
  ('arlo-essential-security-camera-2k-3rd-gen'),
  ('eufy-solocam-s340'),
  ('eufy-floodlight-cam-e340'),
  ('reolink-trackmix-battery'),
  ('reolink-argus-pt-ultra'),
  ('bosch-smart-home-controller-ii'),
  ('bosch-smart-plug-compact-m'),
  ('fibaro-home-center-3'),
  ('fibaro-motion-sensor-z-wave'),
  ('sonoff-nspanel-pro-gen2'),
  ('sonoff-zigbee-dongle-plus-zbdongle-p'),
  ('meross-matter-smart-plug-mss315'),
  ('meross-smart-garage-door-opener-msg200'),
  ('govee-led-strip-light-m1-matter'),
  ('govee-permanent-outdoor-lights-2'),
  ('aeotec-smart-home-hub-2'),
  ('aeotec-trisensor-8'),
  ('zooz-zen77-s2-dimmer-800lr'),
  ('zooz-zse42-water-leak-xs-sensor-800lr')
)
SELECT w.slug AS missing_or_unpublished_check, p.status, p.verification_status, p.primary_media_id
FROM wave1 w LEFT JOIN public.products p ON p.slug = w.slug
WHERE p.id IS NULL OR p.status <> 'draft' OR p.primary_media_id IS NOT NULL
ORDER BY w.slug;
