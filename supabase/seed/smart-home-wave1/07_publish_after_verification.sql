-- REVIEW ONLY. Run only after Rahat verifies specs/images and 06 gate.
-- Publishes only wave-1 products that are verified, fully source-linked,
-- mandatory-complete where definitions exist, and have licensed non-AI
-- primary media. Others remain draft. No deletes; idempotent.
WITH wave1(slug) AS (VALUES
 ('amazon-echo-4th-gen'),('amazon-echo-dot-max'),('apple-homepod-2nd-generation'),('apple-homepod-mini'),
 ('samsung-smartthings-station'),('samsung-smartthings-dongle-vg-stdb10a'),('yale-linus-smart-lock-l2'),('yale-assure-lock-2'),
 ('nuki-smart-lock-ultra'),('nuki-smart-lock-pro'),('switchbot-hub-2'),('switchbot-lock-pro'),
 ('ecobee-smart-thermostat-premium'),('ecobee-smart-thermostat-enhanced'),('tado-smart-thermostat-x-2nd-gen'),('tado-smart-radiator-thermostat-x'),
 ('netatmo-wireless-thermostat-original'),('netatmo-smart-outdoor-camera-with-siren'),('arlo-pro-security-camera-2k-6th-gen'),('arlo-essential-security-camera-2k-3rd-gen'),
 ('eufy-solocam-s340'),('eufy-floodlight-cam-e340'),('reolink-trackmix-battery'),('reolink-argus-pt-ultra'),
 ('bosch-smart-home-controller-ii'),('bosch-smart-plug-compact-m'),('fibaro-home-center-3'),('fibaro-motion-sensor-z-wave'),
 ('sonoff-nspanel-pro-gen2'),('sonoff-zigbee-dongle-plus-zbdongle-p'),('meross-matter-smart-plug-mss315'),('meross-smart-garage-door-opener-msg200'),
 ('govee-led-strip-light-m1-matter'),('govee-permanent-outdoor-lights-2'),('aeotec-smart-home-hub-2'),('aeotec-trisensor-8'),
 ('zooz-zen77-s2-dimmer-800lr'),('zooz-zse42-water-leak-xs-sensor-800lr')
), eligible AS (
 SELECT p.id FROM wave1 w JOIN public.products p ON p.slug=w.slug
 WHERE p.verification_status='verified'
   AND EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id=p.id)
   AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps WHERE ps.product_id=p.id AND (NOT ps.is_verified OR ps.source_id IS NULL))
   AND EXISTS (SELECT 1 FROM public.product_media m WHERE m.id=p.primary_media_id
     AND m.commercial_use_allowed IS TRUE AND COALESCE(m.is_ai_generated,false)=false
     AND (m.licence_evidence_url IS NOT NULL OR m.permission_reference IS NOT NULL))
)
UPDATE public.products p SET status='published', published_at=COALESCE(p.published_at, now())
FROM eligible e WHERE p.id=e.id RETURNING p.slug, p.status, p.published_at;
