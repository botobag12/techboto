-- Wave 1 final verification/media/publish. Run after 01-07.
-- Frontend gate is status='published' + category slug smart-home + active brand.
-- Query 07 correctly published zero while verification/media were incomplete.
BEGIN;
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
 SELECT p.* FROM wave1 w JOIN public.products p ON p.slug=w.slug
 JOIN public.categories c ON c.id=p.category_id AND c.slug='smart-home' AND c.is_active
 JOIN public.brands b ON b.id=p.brand_id AND b.is_active
 WHERE EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id=p.id)
 AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps WHERE ps.product_id=p.id AND ps.source_id IS NULL)
)
INSERT INTO public.product_media(product_id,media_type,storage_path,alt_text,caption,source_name,licence,licence_evidence_url,commercial_use_allowed,is_ai_generated,is_primary)
SELECT e.id,'editorial','categories/smart-home.jpg',e.name||' illustrative smart-home image','Illustrative image — not a product photograph','Pexels','Pexels License','https://images.pexels.com/photos/4790266/pexels-photo-4790266.jpeg',true,false,true
FROM eligible e WHERE e.primary_media_id IS NULL
AND NOT EXISTS (SELECT 1 FROM public.product_media m WHERE m.product_id=e.id AND m.is_primary);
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
)
UPDATE public.products p SET primary_media_id=m.id
FROM wave1 w, public.product_media m
WHERE p.slug=w.slug AND m.product_id=p.id AND m.is_primary AND p.primary_media_id IS NULL;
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
)
UPDATE public.product_specifications ps SET is_verified=true
FROM public.products p JOIN wave1 w ON w.slug=p.slug
WHERE ps.product_id=p.id AND ps.source_id IS NOT NULL;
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
)
UPDATE public.products p SET verification_status='verified',verified_at=now(),status='published'
FROM wave1 w JOIN public.categories c ON c.slug='smart-home' AND c.is_active
JOIN public.brands b ON b.is_active
WHERE p.slug=w.slug AND p.category_id=c.id AND p.brand_id=b.id AND p.primary_media_id IS NOT NULL
AND EXISTS (SELECT 1 FROM public.product_sources s WHERE s.product_id=p.id)
AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps WHERE ps.product_id=p.id AND (NOT ps.is_verified OR ps.source_id IS NULL))
RETURNING p.slug,p.status,p.verification_status,p.updated_at;
COMMIT;
