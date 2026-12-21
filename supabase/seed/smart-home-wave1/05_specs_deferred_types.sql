-- TechBoto Smart Home Wave 1 deferred specs (REVIEW ONLY, do not apply
-- without approval). Prepared 2026-12-21 from official manufacturer sources
-- only. No prices, ratings, reviews or testing claims.
-- Prerequisites, in order: migration 0017, brands review file, 01_products,
-- 02_sources, migration 0018 (spec definitions for smart-lock /
-- smart-thermostat / security-camera). 03 may run before or after this file.
-- Contents: additional official source rows (idempotent NOT EXISTS) and
-- 310 product_specifications rows for the 17 deferred products
-- (locks 75, thermostats 68, cameras 167), is_verified=false.
-- Idempotent: ON CONFLICT (product_id, spec_definition_id) updates the value
-- and source only, so a later manual verification flag is never reverted.
-- Re-running does overwrite values with the values below; review diffs first.
-- No deletes. Products stay draft/unverified; this file publishes nothing.
-- Omitted = unverified or officially inconsistent = Unknown, never
-- Incompatible. In particular, deliberately NOT seeded: eufy S340/E340
-- pan/coverage figures, Reolink TrackMix/Argus IP rating and max storage,
-- Arlo Essential dimensions, Assure Lock 2 battery life and key backup
-- (variant-dependent), and any Matter claim the official source did not
-- state (ecobee, Arlo, eufy, Reolink, Netatmo camera).
-- Value encoding in each block: (key, kind, value) where kind is
-- t=text/enum, b=boolean, n=number, j=JSON list of text.
BEGIN;

DO $$
DECLARE missing text;
BEGIN
  SELECT string_agg(slug, ', ') INTO missing FROM (VALUES
    ('yale-linus-smart-lock-l2'),('yale-assure-lock-2'),('nuki-smart-lock-ultra'),
    ('nuki-smart-lock-pro'),('switchbot-lock-pro'),
    ('ecobee-smart-thermostat-premium'),('ecobee-smart-thermostat-enhanced'),
    ('tado-smart-thermostat-x-2nd-gen'),('tado-smart-radiator-thermostat-x'),
    ('netatmo-wireless-thermostat-original'),
    ('netatmo-smart-outdoor-camera-with-siren'),
    ('arlo-pro-security-camera-2k-6th-gen'),
    ('arlo-essential-security-camera-2k-3rd-gen'),('eufy-solocam-s340'),
    ('eufy-floodlight-cam-e340'),('reolink-trackmix-battery'),
    ('reolink-argus-pt-ultra')
  ) AS v(slug) WHERE NOT EXISTS (SELECT 1 FROM public.products p WHERE p.slug = v.slug);
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Deferred Wave 1 products missing (run 01_products first): %', missing;
  END IF;
  SELECT string_agg(slug, ', ') INTO missing FROM (VALUES
    ('smart-lock'),('smart-thermostat'),('security-camera')
  ) AS v(slug) WHERE NOT EXISTS (
    SELECT 1 FROM public.specification_definitions d
    JOIN public.product_types pt ON pt.id = d.product_type_id
    JOIN public.categories c ON c.id = pt.category_id
    WHERE c.slug = 'smart-home' AND pt.slug = v.slug AND d.key = 'protocols');
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Spec definitions missing (apply migration 0018 first): %', missing;
  END IF;
END $$;

-- Additional official sources consulted for the values below (02_sources
-- already holds one primary source per product). Accessed 2026-12-21.
INSERT INTO public.product_sources (product_id, source_type, title, url, publisher, accessed_at, notes)
SELECT p.id, v.source_type, v.title, v.url, v.publisher, DATE '2026-12-21', v.notes
FROM (VALUES
  ('yale-linus-smart-lock-l2','manufacturer_website','Yale Linus Smart Lock L2 connectivity and cylinder fit','https://www.yalehome.com/ae/en/stories/blogs/say-goodbye-to-keys--the-convenience-of-remote-control-door-lock-types','Yale','Regional Yale page: built-in Wi-Fi and Bluetooth, Matter, fits most Euro profile cylinders. Matter was firmware-delivered per the 2024 launch release; reverify current firmware before publish.'),
  ('yale-assure-lock-2','manufacturer_website','Pre-installation FAQ for Yale Assure Lock 2','https://support.shopyalehome.com/en_us/pre-installation-faqs-for-yale-assure-lock-2-B1z803ba9','Yale','Door prep/backset, 4 AA batteries, Wi-Fi/Z-Wave module options. Connectivity is module-variant dependent.'),
  ('ecobee-smart-thermostat-premium','manufacturer_website','What types of HVAC systems are ecobee thermostats compatible with?','https://support.ecobee.com/s/articles/What-types-of-HVAC-systems-are-ecobee-thermostats-compatible-with','ecobee','24V North American systems, C wire or included Power Extender Kit, dual-transformer caveat. Not for high-voltage systems.'),
  ('ecobee-smart-thermostat-enhanced','manufacturer_website','What types of HVAC systems are ecobee thermostats compatible with?','https://support.ecobee.com/s/articles/What-types-of-HVAC-systems-are-ecobee-thermostats-compatible-with','ecobee','24V North American systems, C wire or included Power Extender Kit. Not for high-voltage systems.'),
  ('tado-smart-thermostat-x-2nd-gen','manufacturer_website','Smart thermostats for boilers and heated floors','https://www.tado.com/en/products/boilers-underfloor-heating','tado','Wired version replaces wired room thermostats; Relay/OpenTherm; Thread border router needed if none present; V3+ bridge incompatible. Wireless version is a separate variant.'),
  ('tado-smart-radiator-thermostat-x','manufacturer_website','Which radiator valves are compatible with the Smart Radiator Thermostat X?','https://help.tado.com/en/articles/8949334-which-radiator-valves-are-compatible-with-the-smart-radiator-thermostat-x','tado','M30x1.5 direct fit or included adapters; do not use at flow temperatures of 85C or more.'),
  ('netatmo-wireless-thermostat-original','manufacturer_website','New Thermostat and Radiator Valve ORIGINAL','https://www.netatmo.com/blog/new-thermostat-and-smart-radiator-valve-original','Netatmo','Thermo Hub is the Matter bridge (Apple Home, Google Home, Alexa, SmartThings); Thermo Link is the wireless dry-contact receiver. Matter is via hub, not native to the thermostat alone.'),
  ('netatmo-wireless-thermostat-original','manual','Thermostat ORIGINAL user guide (Feb 2026)','https://netatmostatic.blob.core.windows.net/helpcenter/ENERGY_User_guide_Thermostat_Original_feb26_EN.pdf','Netatmo','Architecture: Thermo Hub Wi-Fi/Zigbee mains, Thermostat Zigbee on 3 AA batteries, Thermo Link Zigbee dry contact mains.'),
  ('netatmo-smart-outdoor-camera-with-siren','manufacturer_website','Can the Smart Outdoor Camera work on Ethernet/PoE?','https://helpcenter.netatmo.com/hc/en-us/articles/360021432051-Can-the-Smart-Outdoor-Camera-work-on-Ethernet-PoE','Netatmo','No Ethernet/PoE; Wi-Fi only; mains powered 100-240V like a light fixture.'),
  ('netatmo-smart-outdoor-camera-with-siren','manufacturer_website','I cannot setup the Smart Outdoor Camera. What should I do?','https://helpcenter.netatmo.com/hc/en-us/articles/360021432131-I-can-t-setup-the-Smart-Outdoor-Camera-What-should-I-do','Netatmo','Camera requires a 2.4 GHz network; not compatible with other frequencies. MicroSD card required to operate.'),
  ('eufy-solocam-s340','manufacturer_website','eufy SoloCam S340 specifications (Ireland store)','https://www.eufy.com/ie/products/t81703w1','eufy','Regional SKU of same model used for Wi-Fi 2.4 GHz only, built-in 8GB eMMC, field of view and temperature range. Pan figures on official pages disagree (344/355/360) and are not seeded. Reverify regional SKU equivalence before publish.')
) AS v(slug, source_type, title, url, publisher, notes)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM public.product_sources s
                  WHERE s.product_id = p.id AND s.url = v.url);

-- ===========================================================================
-- LOCKS (75 rows)
-- ===========================================================================

-- Yale Linus Smart Lock L2 (16). Matter over Wi-Fi was firmware-delivered
-- after the 2024 launch release; reverify current firmware before publish.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi","Bluetooth","Matter"]'),
  ('hub_required','b','false'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Home","Apple Home"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for remote access (built-in Wi-Fi); a Matter controller is required for Matter ecosystems'),
  ('lock_form_factor','t','Retrofit over existing cylinder'),
  ('compatible_cylinder_types','j','["Euro profile"]'),
  ('physical_key_backup','b','true'),
  ('unlock_methods','j','["Smartphone app","Virtual keys","Auto-unlock","Voice assistant"]'),
  ('auto_lock','b','true'),
  ('battery_type','t','Rechargeable battery pack'),
  ('battery_life_months_max','n','6'),
  ('remote_access_requirement','t','Built-in Wi-Fi'),
  ('variant_dependent_connectivity','b','false')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.yalehome.com/it/en/stories/news/introducing-the-yale-linus-smart-lock-l2'
WHERE p.slug = 'yale-linus-smart-lock-l2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Yale Assure Lock 2 (13), seeded as the Bluetooth base lock. Wi-Fi, Matter
-- and Z-Wave exist only via interchangeable Smart Modules; voice/platform
-- claims, battery life and key backup are variant-dependent and omitted.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Bluetooth"]'),
  ('hub_required','b','false'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for Bluetooth/keypad use; Wi-Fi, Matter or Z-Wave Smart Module (sold separately or bundled by variant) for remote and smart-home control; Yale Connect Bridge optional'),
  ('lock_form_factor','t','Full deadbolt replacement'),
  ('compatible_cylinder_types','j','["North American deadbolt bore"]'),
  ('backset_options','j','["2-3/8 in","2-3/4 in"]'),
  ('unlock_methods','j','["Keypad code","Smartphone app","Auto-unlock"]'),
  ('auto_lock','b','true'),
  ('battery_type','t','4 AA'),
  ('remote_access_requirement','t','Optional module'),
  ('smart_module_options','j','["Wi-Fi Smart Module","Matter Smart Module","Z-Wave Smart Module"]'),
  ('variant_dependent_connectivity','b','true')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://support.shopyalehome.com/yale-assure-lock-2-with-wi-fi-faq-B1q1o8M5q'
WHERE p.slug = 'yale-assure-lock-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Nuki Smart Lock Ultra (15), standard version with included Universal
-- Cylinder. A separate Nordics cylinder variant exists. Battery life is
-- only stated as months, so no numeric claim is seeded.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi","Thread","Matter"]'),
  ('hub_required','b','false'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Home","Apple Home","Samsung SmartThings"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for Wi-Fi remote access (not compatible with Nuki Bridge); a Thread border router / Matter controller is required for Matter over Thread'),
  ('lock_form_factor','t','Retrofit with replacement cylinder'),
  ('compatible_cylinder_types','j','["Nuki Universal Cylinder replacement (included)"]'),
  ('installation_requires_drilling','b','false'),
  ('physical_key_backup','b','true'),
  ('unlock_methods','j','["Smartphone app","Auto-unlock","Voice assistant","Physical key"]'),
  ('battery_type','t','Built-in rechargeable lithium-polymer'),
  ('remote_access_requirement','t','Built-in Wi-Fi'),
  ('variant_dependent_connectivity','b','false')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://nuki.io/en-gb/products/smart-lock-ultra'
WHERE p.slug = 'nuki-smart-lock-ultra'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Nuki Smart Lock Pro (14). Official page is the 5th generation; confirm
-- generation labelling on the product page before publish. Key backup
-- depends on the existing cylinder emergency function, so it is omitted.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi","Thread","Matter"]'),
  ('hub_required','b','false'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Home","Apple Home","Samsung SmartThings"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for Wi-Fi remote access; a Thread border router / Matter controller is required for Matter over Thread'),
  ('lock_form_factor','t','Retrofit over existing cylinder'),
  ('compatible_cylinder_types','j','["Euro profile","Swiss round (selected)"]'),
  ('installation_requires_drilling','b','false'),
  ('unlock_methods','j','["Smartphone app","Auto-unlock","Voice assistant"]'),
  ('battery_type','t','Built-in rechargeable lithium-ion'),
  ('remote_access_requirement','t','Built-in Wi-Fi'),
  ('variant_dependent_connectivity','b','false')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://nuki.io/products/smart-lock-pro-5th-gen'
WHERE p.slug = 'nuki-smart-lock-pro'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- SwitchBot Lock Pro (17), original hub-dependent version. Lock Pro Matter
-- Enabled (built-in Wi-Fi, Matter over Wi-Fi, no hub) is a separate variant
-- and must not inherit these values, nor vice versa. Fingerprint/passcode
-- need the separate Keypad Touch and are excluded from unlock_methods.
-- Auto-lock is not compatible with multipoint locks.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Bluetooth"]'),
  ('hub_required','b','false'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant","Siri"]'),
  ('smart_home_platforms','j','["Apple Home","Amazon Alexa","Google Home"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','SwitchBot Hub 2 (sold separately) required for Matter, voice control and remote access; local Bluetooth/app use works without it'),
  ('lock_form_factor','t','Retrofit over existing cylinder'),
  ('compatible_cylinder_types','j','["Euro profile","UK oval","Swiss round","Knob cylinder"]'),
  ('installation_requires_drilling','b','false'),
  ('physical_key_backup','b','true'),
  ('unlock_methods','j','["Smartphone app","Auto-unlock"]'),
  ('auto_lock','b','true'),
  ('battery_type','t','4 AA'),
  ('battery_life_months_max','n','9'),
  ('remote_access_requirement','t','Hub/bridge required'),
  ('variant_dependent_connectivity','b','true')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://uk.switch-bot.com/products/switchbot-lock-pro'
WHERE p.slug = 'switchbot-lock-pro'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- ===========================================================================
-- THERMOSTATS (68 rows)
-- ===========================================================================

-- ecobee Smart Thermostat Premium (14). 24V North American HVAC only; not
-- for UK/EU boiler wiring or high-voltage systems. Matter is not stated by
-- the official sources checked, so matter_support is omitted (Unknown).
-- Siri needs a compatible Apple home hub; security features need a
-- subscription. Neither blocks core heating control.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi","Bluetooth"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Siri"]'),
  ('smart_home_platforms','j','["Apple HomeKit","Amazon Alexa","Google Home","Samsung SmartThings"]'),
  ('power_source','t','HVAC wiring (24V)'),
  ('hub_or_bridge_requirement','t','None for thermostat control; a compatible Apple home hub (HomePod/HomePod mini) is required to enable Siri'),
  ('thermostat_form_factor','t','HVAC wall thermostat'),
  ('heating_system_types','j','["24V conventional furnace and air conditioning","24V heat pump","Dual-fuel","Dual transformer (boiler and air conditioning)"]'),
  ('heating_interface_types','j','["24V thermostat terminals (Rc, Rh, W1, W2, Y1, Y2, C, O/B, PEK+, G, ACC+, ACC-)"]'),
  ('wiring_requirement','t','C wire or Power Extender Kit (PEK)'),
  ('sensors_included','j','["Temperature","Humidity","Radar occupancy","Indoor air quality"]'),
  ('remote_sensor_included','b','true'),
  ('remote_sensor_support','b','true'),
  ('subscription_dependent_features','b','true')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/'
WHERE p.slug = 'ecobee-smart-thermostat-premium'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- ecobee Smart Thermostat Enhanced (13). Same 24V caveats as Premium.
-- No built-in voice assistant and no included SmartSensor; dual-transformer
-- support is not seeded for Enhanced (official table differentiates it).
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('smart_home_platforms','j','["Apple HomeKit","Amazon Alexa","Google Home","Samsung SmartThings"]'),
  ('power_source','t','HVAC wiring (24V)'),
  ('hub_or_bridge_requirement','t','None for thermostat control'),
  ('thermostat_form_factor','t','HVAC wall thermostat'),
  ('heating_system_types','j','["24V conventional furnace and air conditioning","24V heat pump","Dual-fuel"]'),
  ('heating_interface_types','j','["24V thermostat terminals (R, W1, W2/OB, Y1, Y2, C, PEK+, G)"]'),
  ('wiring_requirement','t','C wire or Power Extender Kit (PEK)'),
  ('sensors_included','j','["Temperature","Humidity","Radar occupancy"]'),
  ('remote_sensor_included','b','false'),
  ('remote_sensor_support','b','true'),
  ('subscription_dependent_features','b','true')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.ecobee.com/en-ca/contractors/compare-thermostats/'
WHERE p.slug = 'ecobee-smart-thermostat-enhanced'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- tado Smart Thermostat X (2nd gen) (13), wired version. The wireless
-- version with Wireless Receiver X (UK hot-water programmer variant) is a
-- separate variant; hot_water_control is therefore omitted. Not for
-- electric underfloor heating or standalone electric heaters. tado X is
-- not compatible with V3+ bridges/devices.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Thread","Matter"]'),
  ('hub_required','b','true'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Apple Home","Google Home","Amazon Alexa","Samsung SmartThings"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','Thread border router required for app communication (tado Bridge X, Heat Pump Optimizer X, Wireless Receiver X or a compatible third-party border router)'),
  ('thermostat_form_factor','t','Wired room thermostat'),
  ('heating_system_types','j','["Combi boiler","System boiler","Conventional boiler","Heat pump","Water-based underfloor heating","Zone valve"]'),
  ('heating_interface_types','j','["Relay (on/off)","OpenTherm"]'),
  ('wiring_requirement','t','Existing wired room thermostat wiring'),
  ('sensors_included','j','["Temperature","Humidity"]'),
  ('battery_type','t','Rechargeable via USB-C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for'
WHERE p.slug = 'tado-smart-thermostat-x-2nd-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- tado Smart Radiator Thermostat X (15). Replaces a TRV head only; it does
-- not control a boiler by itself. Flow temperatures of 85C or more are
-- excluded by tado guidance.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Thread","Matter"]'),
  ('hub_required','b','true'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Apple Home","Google Home","Amazon Alexa","Samsung SmartThings"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','Thread border router required for app communication (tado Bridge X or a compatible third-party border router)'),
  ('thermostat_form_factor','t','Radiator thermostat (TRV head)'),
  ('heating_system_types','j','["Hot-water radiator with thermostatic valve"]'),
  ('heating_interface_types','j','["Thermostatic radiator valve head (M30 x 1.5 mm or adapter)"]'),
  ('wiring_requirement','t','No wiring (TRV head)'),
  ('sensors_included','j','["Temperature"]'),
  ('battery_type','t','Removable rechargeable battery, USB-C charging'),
  ('valve_thread','t','M30 x 1.5 mm'),
  ('included_adapter_count','n','6')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://help.tado.com/en/articles/8925897-what-are-the-individual-tado-x-devices-used-for'
WHERE p.slug = 'tado-smart-radiator-thermostat-x'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Netatmo Wireless Thermostat ORIGINAL (13). Three-part system: thermostat
-- (Zigbee, 3 AA), Thermo Hub gateway (Wi-Fi/Zigbee, Matter bridge) and
-- Thermo Link receiver (dry contact at the boiler/heat pump). Matter is
-- via the certified Thermo Hub, never native to the thermostat alone.
-- Switching limits (max 120VA, cos phi > 0.8) must be checked per system.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Zigbee","Matter"]'),
  ('hub_required','b','true'),
  ('matter_support','b','true'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Apple Home","Google Home","Amazon Alexa","Samsung SmartThings"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','Thermo Hub gateway (included, Matter bridge) plus Thermo Link wireless receiver wired to the heating system'),
  ('thermostat_form_factor','t','Wireless room thermostat with receiver'),
  ('heating_system_types','j','["Individual boiler (gas/oil)","Air-water heat pump","Wood/pellet stove"]'),
  ('heating_interface_types','j','["2-wire dry contact (ON/OFF)"]'),
  ('wiring_requirement','t','No room-thermostat wiring; receiver wired to heating system'),
  ('sensors_included','j','["Temperature"]'),
  ('battery_type','t','3 AA alkaline')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.netatmo.com/wireless-thermostat-original'
WHERE p.slug = 'netatmo-wireless-thermostat-original'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- ===========================================================================
-- CAMERAS (167 rows)
-- ===========================================================================

-- Netatmo Smart Outdoor Camera with Siren (21). Hardwired mains like a
-- light fixture, Wi-Fi 2.4 GHz only, no Ethernet/PoE, microSD required.
-- No IP rating is seeded (HZO weatherproofing is not an IP code) and no
-- Matter claim is made. Two-way audio and continuous recording were not
-- confirmed in the official sources checked, so both are omitted.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Apple HomeKit","Amazon Alexa","Google Assistant"]'),
  ('power_source','t','Hardwired mains'),
  ('hub_or_bridge_requirement','t','None; connects directly to Wi-Fi (no Ethernet or PoE)'),
  ('camera_form_factor','t','Fixed outdoor'),
  ('installation_location','t','Outdoor'),
  ('max_video_resolution','t','1080p'),
  ('video_resolution_pixels','t','Full HD 1080p'),
  ('lens_count','n','1'),
  ('field_of_view','t','100 degrees (basis not stated)'),
  ('pan_tilt','b','false'),
  ('night_vision_types','j','["Infrared","Floodlight"]'),
  ('local_storage_types','j','["microSD card in camera"]'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','false'),
  ('wifi_bands','j','["2.4 GHz"]'),
  ('detection_types','j','["Person","Vehicle","Animal"]'),
  ('siren_included','b','true'),
  ('spotlight_or_floodlight','b','true')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.netatmo.com/smart-outdoor-camera-with-siren'
WHERE p.slug = 'netatmo-smart-outdoor-camera-with-siren'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Arlo Pro Security Camera 2K (6th Gen) VMC4070 (23). Direct Wi-Fi or
-- optional SmartHub (VMB5000/VMB4540). Cloud recording and AI detection
-- require an Arlo Secure plan; local storage requires the SmartHub.
-- No IP rating is seeded (weather-resistant only). Not SecureLink
-- compatible. Minimum 2 Mbps up/down per camera per Arlo.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Apple Home","Google Home","Samsung SmartThings","IFTTT"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for direct Wi-Fi; optional Arlo SmartHub/Base Station (VMB5000 or VMB4540) for local storage'),
  ('camera_form_factor','t','Fixed indoor/outdoor'),
  ('installation_location','t','Indoor/outdoor'),
  ('max_video_resolution','t','2K'),
  ('video_resolution_pixels','t','2560 x 1440'),
  ('lens_count','n','1'),
  ('field_of_view','t','160 degrees diagonal'),
  ('pan_tilt','b','false'),
  ('night_vision_types','j','["Colour night vision","Infrared","Spotlight"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["Arlo SmartHub/Base Station local storage"]'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','true'),
  ('wifi_bands','j','["2.4 GHz","5 GHz"]'),
  ('detection_types','j','["Person","Vehicle","Animal","Package"]'),
  ('siren_included','b','true'),
  ('spotlight_or_floodlight','b','true'),
  ('operating_temperature_range','t','-20°C to 45°C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://kb.arlo.com/000063719/Arlo-Pro-Security-Camera-2K-6th-Gen-Spec-Sheet-VMC4070'
WHERE p.slug = 'arlo-pro-security-camera-2k-6th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Arlo Essential Security Camera 2K (3rd Gen) VMC3080 (23). The HD
-- VMC2080 sibling is a different variant. No Apple Home in the official
-- Works With list, unlike Pro. Dimension line in the official spec sheet
-- contains an apparent typo and no dimensions are seeded anywhere.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Assistant","Samsung SmartThings","IFTTT"]'),
  ('power_source','t','Battery'),
  ('hub_or_bridge_requirement','t','None for direct Wi-Fi; optional Arlo SmartHub/Base Station (VMB5000 or VMB4540) for local storage'),
  ('camera_form_factor','t','Fixed indoor/outdoor'),
  ('installation_location','t','Indoor/outdoor'),
  ('max_video_resolution','t','2K'),
  ('video_resolution_pixels','t','2560 x 1440'),
  ('lens_count','n','1'),
  ('field_of_view','t','130 degrees diagonal'),
  ('pan_tilt','b','false'),
  ('night_vision_types','j','["Colour night vision","Infrared","Spotlight"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["Arlo SmartHub/Base Station local storage"]'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','true'),
  ('wifi_bands','j','["2.4 GHz","5 GHz"]'),
  ('detection_types','j','["Person","Vehicle","Animal","Package"]'),
  ('siren_included','b','true'),
  ('spotlight_or_floodlight','b','true'),
  ('operating_temperature_range','t','-20°C to 45°C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://kb.arlo.com/000063729'
WHERE p.slug = 'arlo-essential-security-camera-2k-3rd-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- eufy SoloCam S340 (26). Dual lens, battery + removable solar panel,
-- built-in 8GB eMMC, Wi-Fi 2.4 GHz only, optional HomeBase S380.
-- Pan/tilt ranges are NOT seeded: official eufy pages state 344, 355 and
-- 360 degrees in different places. No 24/7 recording (battery camera).
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Assistant"]'),
  ('power_source','t','Battery + solar'),
  ('hub_or_bridge_requirement','t','None for standalone use; optional HomeBase S380 (firmware V3.3.2.6 or above) for expanded storage and recognition features'),
  ('camera_form_factor','t','Pan-and-tilt outdoor'),
  ('installation_location','t','Outdoor'),
  ('max_video_resolution','t','3K'),
  ('video_resolution_pixels','t','Wide-angle 2880 x 1620; telephoto 2304 x 1296'),
  ('lens_count','n','2'),
  ('field_of_view','t','135 degrees (basis not stated)'),
  ('pan_tilt','b','true'),
  ('night_vision_types','j','["Colour night vision","Spotlight"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["Built-in eMMC","HomeBase S380 storage"]'),
  ('max_local_storage_gb','n','8'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','false'),
  ('continuous_recording_24_7','b','false'),
  ('wifi_bands','j','["2.4 GHz"]'),
  ('detection_types','j','["Human","Vehicle"]'),
  ('siren_included','b','true'),
  ('spotlight_or_floodlight','b','true'),
  ('ip_rating','t','IP65'),
  ('operating_temperature_range','t','-20°C to 50°C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.eufy.com/products/t81701w1'
WHERE p.slug = 'eufy-solocam-s340'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- eufy Floodlight Cam E340 (24). Hardwired AC 100-240V; installation and
-- wiring rules vary by country (licensed electrician outside North
-- America per eufy). 24/7 recording requires a microSD card (up to 128GB)
-- or HomeBase S380. Coverage/pan figures are NOT seeded (355 vs 360
-- degrees on official pages). HomeKit and Google Home are explicitly not
-- supported; Google Assistant smart-display streaming is.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa"]'),
  ('power_source','t','Hardwired mains'),
  ('hub_or_bridge_requirement','t','None for standalone use; microSD card or HomeBase S380 required for 24/7 continuous recording'),
  ('camera_form_factor','t','Floodlight pan-and-tilt'),
  ('installation_location','t','Outdoor'),
  ('max_video_resolution','t','3K'),
  ('video_resolution_pixels','t','3K wide-angle + 2K telephoto (dual lens)'),
  ('lens_count','n','2'),
  ('pan_tilt','b','true'),
  ('night_vision_types','j','["Floodlight illumination"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["microSD card","HomeBase S380 storage"]'),
  ('max_local_storage_gb','n','128'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','false'),
  ('continuous_recording_24_7','b','true'),
  ('wifi_bands','j','["2.4 GHz","5 GHz"]'),
  ('detection_types','j','["Human","Vehicle","Pet"]'),
  ('siren_included','b','true'),
  ('spotlight_or_floodlight','b','true'),
  ('ip_rating','t','IP65')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://www.eufy.com/eu-en/products/t8425321'
WHERE p.slug = 'eufy-floodlight-cam-e340'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Reolink TrackMix (Battery) (25). Dual lens, dual-band Wi-Fi 6, triggered
-- recording. IP rating is NOT seeded (IP65 in the spec table, IP66 in FAQ
-- copy on the same official page) and max microSD is NOT seeded (512GB in
-- specs, 128GB in FAQ/cloud copy; CA version differs). Solar panel is a
-- bundle/accessory variant: check the box contents for the seeded SKU.
-- RTSP requires a Reolink Home Hub; cloud is selected-countries only.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Assistant"]'),
  ('power_source','t','Battery + solar'),
  ('hub_or_bridge_requirement','t','None for standalone use; optional Reolink Home Hub (required for RTSP)'),
  ('camera_form_factor','t','Pan-and-tilt outdoor'),
  ('installation_location','t','Indoor/outdoor'),
  ('max_video_resolution','t','4K'),
  ('video_resolution_pixels','t','3840 x 2160 wide-angle; 1920 x 1080 telephoto'),
  ('lens_count','n','2'),
  ('field_of_view','t','Horizontal 108.4 degrees (wide) to 38 degrees (telephoto)'),
  ('pan_tilt','b','true'),
  ('pan_range_degrees','n','355'),
  ('tilt_range_degrees','n','90'),
  ('night_vision_types','j','["Infrared","Colour night vision","Spotlight"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["microSD card"]'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','false'),
  ('continuous_recording_24_7','b','false'),
  ('wifi_bands','j','["2.4 GHz","5 GHz"]'),
  ('detection_types','j','["Person","Vehicle","Animal","PIR motion"]'),
  ('spotlight_or_floodlight','b','true'),
  ('operating_temperature_range','t','-10°C to 55°C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://business.reolink.com/product/reolink-trackmix/'
WHERE p.slug = 'reolink-trackmix-battery'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

-- Reolink Argus PT Ultra (25). Motion-triggered battery camera, dual-band
-- Wi-Fi. Max microSD is NOT seeded (128GB in support specs, 512GB in
-- store/FAQ copy) and IP rating is NOT seeded (IP65 in support specs,
-- IP64 in a Home Hub bundle spec). Solar panel is a bundle/accessory
-- variant. Cloud is selected-countries only.
INSERT INTO public.product_specifications
  (product_id, product_type_id, spec_definition_id, value_text, value_number,
   value_boolean, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id,
  CASE WHEN v.kind = 't' THEN v.value END,
  CASE WHEN v.kind = 'n' THEN v.value::numeric END,
  CASE WHEN v.kind = 'b' THEN v.value::boolean END,
  CASE WHEN v.kind = 'j' THEN v.value::jsonb END,
  s.id, false
FROM public.products p
JOIN (VALUES
  ('protocols','j','["Wi-Fi"]'),
  ('hub_required','b','false'),
  ('voice_assistants','j','["Amazon Alexa","Google Assistant"]'),
  ('smart_home_platforms','j','["Amazon Alexa","Google Assistant"]'),
  ('power_source','t','Battery + solar'),
  ('hub_or_bridge_requirement','t','None for standalone use; optional Reolink Home Hub'),
  ('camera_form_factor','t','Pan-and-tilt outdoor'),
  ('installation_location','t','Outdoor'),
  ('max_video_resolution','t','4K'),
  ('video_resolution_pixels','t','3840 x 2160'),
  ('lens_count','n','1'),
  ('field_of_view','t','110 degrees diagonal (90 horizontal, 47 vertical)'),
  ('pan_tilt','b','true'),
  ('pan_range_degrees','n','355'),
  ('tilt_range_degrees','n','140'),
  ('night_vision_types','j','["Infrared","Colour spotlight"]'),
  ('two_way_audio','b','true'),
  ('local_storage_types','j','["microSD card"]'),
  ('cloud_storage_available','b','true'),
  ('subscription_required_for_recording','b','false'),
  ('continuous_recording_24_7','b','false'),
  ('wifi_bands','j','["2.4 GHz","5 GHz"]'),
  ('detection_types','j','["Person","Vehicle","Pet","PIR motion"]'),
  ('spotlight_or_floodlight','b','true'),
  ('operating_temperature_range','t','-10°C to 55°C')
) AS v(key, kind, value) ON true
JOIN public.specification_definitions d
  ON d.product_type_id = p.product_type_id AND d.key = v.key
LEFT JOIN public.product_sources s ON s.product_id = p.id
  AND s.url = 'https://support.reolink.com/c/argus-pt-ultra/'
WHERE p.slug = 'reolink-argus-pt-ultra'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET
  value_text = EXCLUDED.value_text, value_number = EXCLUDED.value_number,
  value_boolean = EXCLUDED.value_boolean, value_json = EXCLUDED.value_json,
  source_id = EXCLUDED.source_id;

COMMIT;
