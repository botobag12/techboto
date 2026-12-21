-- TechBoto Smart Home Wave 1 seed preparation (REVIEW ONLY, do not apply without approval)
-- Prepared 2026-12-21. Official manufacturer sources only. No prices, ratings,
-- reviews or testing claims. Products are draft/unverified, primary_media_id NULL:
-- image licensing is unclear for all 19 brands, no AI product photos.
-- Prerequisites: migration 0017 applied AND supabase/seed/smart-home-wave1-brands-review.sql run.
-- Idempotent: slug-keyed ON CONFLICT / NOT EXISTS guards; safe to re-run. No deletes.

-- 01: products (38). Run after brands review file.
BEGIN;

DO $$
DECLARE missing text;
BEGIN
  SELECT string_agg(slug, ', ') INTO missing FROM (VALUES

    ('aeotec'),
    ('amazon-echo'),
    ('apple-homepod'),
    ('arlo'),
    ('bosch-smart-home'),
    ('ecobee'),
    ('eufy'),
    ('fibaro'),
    ('govee'),
    ('meross'),
    ('netatmo'),
    ('nuki'),
    ('reolink'),
    ('samsung-smartthings'),
    ('sonoff'),
    ('switchbot'),
    ('tado'),
    ('yale'),
    ('zooz')
  ) AS v(slug) WHERE NOT EXISTS (SELECT 1 FROM public.brands b WHERE b.slug = v.slug);
  IF missing IS NOT NULL THEN RAISE EXCEPTION 'Wave 1 brands missing (run brands review file first): %', missing; END IF;
  SELECT string_agg(slug, ', ') INTO missing FROM (VALUES
    ('smart-hub'),('smart-controller'),('smart-switch'),('smart-lighting'),('smart-sensor'),
    ('home-automation-device'),('smart-lock'),('smart-thermostat'),('security-camera')
  ) AS v(slug) WHERE NOT EXISTS (
    SELECT 1 FROM public.product_types pt JOIN public.categories c ON c.id = pt.category_id
    WHERE c.slug = 'smart-home' AND pt.slug = v.slug);
  IF missing IS NOT NULL THEN RAISE EXCEPTION 'Product types missing (apply migration 0017 first): %', missing; END IF;
END $$;

INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Echo (4th Gen)', 'Echo (4th Gen)', 'amazon-echo-4th-gen', 'Alexa speaker with built-in Zigbee, Matter and Thread hub.', 'Spherical Alexa speaker that also acts as a Zigbee hub and Matter controller with Thread border router.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'amazon-echo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Echo Dot Max', 'Echo Dot Max', 'amazon-echo-dot-max', 'Alexa speaker with built-in smart home hub.', 'Compact Alexa speaker with Zigbee, Matter and Thread border router hub functions and built-in sensors.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'amazon-echo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'HomePod (2nd generation)', 'HomePod (2nd generation)', 'apple-homepod-2nd-generation', 'Apple Home hub and Siri speaker with Thread.', 'Full-size HomePod that works as an Apple Home hub for HomeKit and Matter accessories over Thread.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'apple-homepod'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'HomePod mini', 'HomePod mini', 'apple-homepod-mini', 'Compact Apple Home hub and Siri speaker with Thread.', 'Compact HomePod that works as an Apple Home hub for HomeKit and Matter accessories over Thread.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'apple-homepod'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'SmartThings Station', 'SmartThings Station (EP-P9500)', 'samsung-smartthings-station', 'SmartThings hub with Matter, Thread and Zigbee.', 'SmartThings hub and wireless charging pad connecting Matter, Thread, Zigbee and Wi-Fi devices.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'samsung-smartthings'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'SmartThings Dongle', 'SmartThings Dongle (VG-STDB10A)', 'samsung-smartthings-dongle-vg-stdb10a', 'USB dongle adding Zigbee and Thread to compatible Samsung TVs.', 'USB accessory that lets compatible Samsung TVs act as a SmartThings hub for Zigbee and Thread devices.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'home-automation-device'
JOIN public.brands br ON br.slug = 'samsung-smartthings'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Linus Smart Lock L2', 'Linus Smart Lock L2', 'yale-linus-smart-lock-l2', 'Retrofit smart lock for Euro profile cylinders with built-in Wi-Fi.', 'Retrofit lock fitting most Euro profile cylinders, with built-in Wi-Fi, Bluetooth and Matter over Wi-Fi.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lock'
JOIN public.brands br ON br.slug = 'yale'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Assure Lock 2', 'Assure Lock 2', 'yale-assure-lock-2', 'US deadbolt smart lock with interchangeable smart modules.', 'Deadbolt lock for standard US and Canada entry doors, Bluetooth as standard with optional Wi-Fi, Matter or Z-Wave modules.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lock'
JOIN public.brands br ON br.slug = 'yale'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Lock Ultra', 'Smart Lock Ultra', 'nuki-smart-lock-ultra', 'Compact smart lock with included Universal Cylinder, Wi-Fi and Matter over Thread.', 'Smart lock supplied with a Nuki Universal Cylinder, built-in battery, Wi-Fi remote access and Matter over Thread.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lock'
JOIN public.brands br ON br.slug = 'nuki'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Lock Pro', 'Smart Lock Pro', 'nuki-smart-lock-pro', 'Retrofit smart lock with Wi-Fi and Matter over Thread.', 'Retrofit lock for Europrofile and selected Swiss round cylinders, with built-in battery, Wi-Fi and Matter over Thread.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lock'
JOIN public.brands br ON br.slug = 'nuki'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Hub 2', 'Hub 2', 'switchbot-hub-2', 'Matter bridge hub with temperature and humidity sensing.', 'Wi-Fi hub bridging compatible SwitchBot Bluetooth devices to Matter, with infrared control and climate sensing.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'switchbot'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Lock Pro', 'Lock Pro', 'switchbot-lock-pro', 'Retrofit smart lock for Euro, UK oval, Swiss round and knob cylinders.', 'Retrofit lock whose Matter and voice integrations depend on the variant and hub used.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lock'
JOIN public.brands br ON br.slug = 'switchbot'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Thermostat Premium', 'Smart Thermostat Premium', 'ecobee-smart-thermostat-premium', 'Flagship thermostat for 24V North American HVAC systems.', 'Thermostat for most 24-volt residential heating and cooling systems, with radar occupancy sensing and air quality monitoring.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-thermostat'
JOIN public.brands br ON br.slug = 'ecobee'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Thermostat Enhanced', 'Smart Thermostat Enhanced', 'ecobee-smart-thermostat-enhanced', 'Thermostat for 24V North American HVAC systems.', 'Thermostat for most 24-volt residential heating and cooling systems, with radar occupancy sensing.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-thermostat'
JOIN public.brands br ON br.slug = 'ecobee'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Thermostat X (2nd gen)', 'Smart Thermostat X (2nd gen)', 'tado-smart-thermostat-x-2nd-gen', 'Matter over Thread room thermostat for boiler, zone valve or underfloor heating.', 'Wired room thermostat using Matter over Thread, requiring a Thread border router for app communication.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-thermostat'
JOIN public.brands br ON br.slug = 'tado'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Radiator Thermostat X', 'Smart Radiator Thermostat X', 'tado-smart-radiator-thermostat-x', 'Matter over Thread thermostatic radiator valve head.', 'Battery radiator thermostat replacing a thermostatic radiator valve head, using Matter over Thread.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-thermostat'
JOIN public.brands br ON br.slug = 'tado'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Wireless Thermostat ORIGINAL', 'Wireless Thermostat ORIGINAL', 'netatmo-wireless-thermostat-original', 'Wireless thermostat with Thermo Link receiver for individual boilers.', 'Wireless thermostat for most individual boilers and air-water heat pumps, Matter via the certified Thermo Hub.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-thermostat'
JOIN public.brands br ON br.slug = 'netatmo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Outdoor Camera with Siren', 'Smart Outdoor Camera with Siren', 'netatmo-smart-outdoor-camera-with-siren', 'Outdoor camera with floodlight and 105 dB siren.', 'Mains outdoor camera with motion detection, floodlight, siren and local microSD storage.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'netatmo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Pro Security Camera 2K (6th Gen)', 'Pro Security Camera 2K (6th Gen) VMC4070', 'arlo-pro-security-camera-2k-6th-gen', 'Wire-free 2K HDR security camera, direct Wi-Fi or via SmartHub.', 'Battery indoor/outdoor camera recording 2K HDR, connecting directly to Wi-Fi or through an optional Arlo SmartHub.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'arlo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Essential Security Camera 2K (3rd Gen)', 'Essential Security Camera 2K (3rd Gen) VMC3080', 'arlo-essential-security-camera-2k-3rd-gen', 'Wire-free 2K security camera, direct Wi-Fi or via SmartHub.', 'Battery camera recording up to 2K, connecting directly to Wi-Fi or through an optional Arlo SmartHub.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'arlo'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'SoloCam S340', 'SoloCam S340', 'eufy-solocam-s340', 'Dual-lens battery and solar pan-and-tilt outdoor camera.', 'Battery outdoor camera with wide-angle and telephoto lenses, pan and tilt, solar panel and local storage.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'eufy'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Floodlight Cam E340', 'Floodlight Cam E340', 'eufy-floodlight-cam-e340', 'Hardwired dual-lens floodlight camera with pan and tilt.', 'Hardwired outdoor camera with dual lenses, floodlight panels, pan and tilt and local microSD storage.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'eufy'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'TrackMix (Battery)', 'TrackMix (Battery)', 'reolink-trackmix-battery', 'Dual-lens 4K battery pan-and-tilt camera.', 'Battery and solar camera with wide-angle and telephoto lenses on one pan-and-tilt head and dual-band Wi-Fi 6.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'reolink'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Argus PT Ultra', 'Argus PT Ultra', 'reolink-argus-pt-ultra', '4K battery pan-and-tilt camera with solar panel.', 'Battery camera with 4K recording, 355 degree pan, 140 degree tilt and dual-band Wi-Fi.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'security-camera'
JOIN public.brands br ON br.slug = 'reolink'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Home Controller II', 'Smart Home Controller II', 'bosch-smart-home-controller-ii', 'Bosch Smart Home control centre using Zigbee.', 'Control centre for the Bosch Smart Home system, communicating with Bosch devices over Zigbee.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'bosch-smart-home'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Plug Compact [+M]', 'Smart Plug Compact [+M]', 'bosch-smart-plug-compact-m', 'Zigbee and Matter smart plug with energy metering.', 'Plug usable in the Bosch Smart Home system via Controller II or individually in a Matter system, with energy metering.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-switch'
JOIN public.brands br ON br.slug = 'bosch-smart-home'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Home Center 3', 'Home Center 3 (FGHC3)', 'fibaro-home-center-3', 'Z-Wave gateway also supporting Zigbee, Wi-Fi and Nice protocols.', 'Home automation gateway controlling Z-Wave devices, with Zigbee, Wi-Fi, Bluetooth and Nice radio support.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'fibaro'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Motion Sensor', 'Motion Sensor (Z-Wave)', 'fibaro-motion-sensor-z-wave', 'Battery motion, light and temperature sensor for Z-Wave controllers.', 'Battery multisensor measuring motion, light and temperature for the FIBARO system or other Z-Wave controllers.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-sensor'
JOIN public.brands br ON br.slug = 'fibaro'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'NSPanel Pro Gen2', 'NSPanel Pro Gen2 (NSPanel86PB-Relay / NSPanel86PW-Relay)', 'sonoff-nspanel-pro-gen2', 'Wall control panel with Zigbee gateway, Matter bridge and dual relays.', '86-type wall panel with touchscreen, Zigbee 3.0 gateway, Matter bridge and hub, and two relay channels.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-controller'
JOIN public.brands br ON br.slug = 'sonoff'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Zigbee 3.0 USB Dongle Plus (ZBDongle-P)', 'ZBDongle-P', 'sonoff-zigbee-dongle-plus-zbdongle-p', 'USB Zigbee coordinator for Home Assistant ZHA and Zigbee2MQTT.', 'USB Zigbee coordinator stick pre-flashed with Z-Stack firmware for use with a host system such as Home Assistant.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'home-automation-device'
JOIN public.brands br ON br.slug = 'sonoff'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Matter Smart Plug MSS315', 'MSS315', 'meross-matter-smart-plug-mss315', 'Matter over Wi-Fi smart plug with energy monitoring.', 'Wi-Fi smart plug supporting Matter multi-admin and energy monitoring, requiring a Matter-compatible hub for the chosen platform.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-switch'
JOIN public.brands br ON br.slug = 'meross'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Garage Door Opener MSG200', 'MSG200', 'meross-smart-garage-door-opener-msg200', 'Wi-Fi garage door controller for up to three doors.', 'Wi-Fi controller wired to existing garage door openers, supporting up to three doors with external antenna.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'home-automation-device'
JOIN public.brands br ON br.slug = 'meross'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'LED Strip Light M1 (Matter Compatible)', 'LED Strip Light M1 Matter Compatible', 'govee-led-strip-light-m1-matter', 'Matter-compatible RGBIC LED strip light.', 'LED strip light supporting Matter pairing with Apple HomeKit, Google Home, Amazon Alexa and Samsung SmartThings.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lighting'
JOIN public.brands br ON br.slug = 'govee'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Permanent Outdoor Lights 2', 'Permanent Outdoor Lights 2 (H705D / H705E / H705F)', 'govee-permanent-outdoor-lights-2', 'Matter permanent roofline outdoor lights, IP67 light string.', 'Permanent outdoor light string supporting Matter, with IP67 lights and IP65 control box.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-lighting'
JOIN public.brands br ON br.slug = 'govee'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'Smart Home Hub 2', 'Smart Home Hub 2 (GP-AEOHUBV4EU)', 'aeotec-smart-home-hub-2', 'SmartThings hub with Matter and Zigbee support.', 'SmartThings-powered hub supporting Matter and Zigbee devices, with BLE onboarding and USB-C power.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-hub'
JOIN public.brands br ON br.slug = 'aeotec'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'TriSensor 8', 'TriSensor 8 (ZWA045)', 'aeotec-trisensor-8', 'Z-Wave 800 motion, temperature and light sensor.', 'Battery Z-Wave sensor measuring motion, temperature and light, with Long Range support in the US.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-sensor'
JOIN public.brands br ON br.slug = 'aeotec'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'ZEN77 S2 Dimmer (800LR)', 'ZEN77 800LR', 'zooz-zen77-s2-dimmer-800lr', 'Z-Wave dimmer for 120 VAC North American wiring, neutral required.', 'In-wall Z-Wave dimmer for LED and incandescent loads on 120 VAC, 60 Hz wiring in the US, Canada and Mexico Z-Wave region.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-switch'
JOIN public.brands br ON br.slug = 'zooz'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
INSERT INTO public.products (category_id, product_type_id, brand_id, name, model, slug, tagline, description, release_date, status, verification_status, price_position, primary_media_id)
SELECT c.id, pt.id, br.id, 'ZSE42 Water Leak XS Sensor (800LR)', 'ZSE42 800LR', 'zooz-zse42-water-leak-xs-sensor-800lr', 'Battery Z-Wave water leak sensor, IP66.', 'Battery Z-Wave leak sensor reporting water detection to a compatible hub, with Long Range support where the hub supports it.', NULL, 'draft', 'unverified', NULL, NULL
FROM public.categories c
JOIN public.product_types pt ON pt.category_id = c.id AND pt.slug = 'smart-sensor'
JOIN public.brands br ON br.slug = 'zooz'
WHERE c.slug = 'smart-home'
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, model = EXCLUDED.model,
  tagline = EXCLUDED.tagline, description = EXCLUDED.description;
-- NOTE: status/verification/primary_media_id are insert-only defaults above and are
-- deliberately NOT overwritten on re-run, so a later publish is never reverted.
COMMIT;
