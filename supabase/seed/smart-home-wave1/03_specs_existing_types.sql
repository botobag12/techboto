-- TechBoto Smart Home Wave 1 seed preparation (REVIEW ONLY, do not apply without approval)
-- Prepared 2026-12-21. Official manufacturer sources only. No prices, ratings,
-- reviews or testing claims. Products are draft/unverified, primary_media_id NULL:
-- image licensing is unclear for all 19 brands, no AI product photos.
-- Prerequisites: migration 0017 applied AND supabase/seed/smart-home-wave1-brands-review.sql run.
-- Idempotent: slug-keyed ON CONFLICT / NOT EXISTS guards; safe to re-run. No deletes.

-- 03: product_specifications for EXISTING product types only (21 products).
-- smart-lock / smart-thermostat / security-camera (migration 0017) have NO
-- specification_definitions, so their 17 products get NO spec rows here.
-- Specs are DEFERRED for them, not invented. See README.md.
-- Only keys from supabase/seed/reference.json are used. Unverified = omitted.
-- matter_support omitted means Unknown, never Incompatible.
BEGIN;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Bluetooth", "Zigbee", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6'
WHERE p.slug = 'amazon-echo-4th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6'
WHERE p.slug = 'amazon-echo-4th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6'
WHERE p.slug = 'amazon-echo-4th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Amazon Alexa"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6'
WHERE p.slug = 'amazon-echo-4th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B085HK4KL6'
WHERE p.slug = 'amazon-echo-4th-gen'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Bluetooth", "Zigbee", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ'
WHERE p.slug = 'amazon-echo-dot-max'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ'
WHERE p.slug = 'amazon-echo-dot-max'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ'
WHERE p.slug = 'amazon-echo-dot-max'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Amazon Alexa"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ'
WHERE p.slug = 'amazon-echo-dot-max'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.amazon.com/dp/B0D6SX8VLQ'
WHERE p.slug = 'amazon-echo-dot-max'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Bluetooth", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Siri"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 35°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.apple.com/uk/homepod-2nd-generation/specs/'
WHERE p.slug = 'apple-homepod-2nd-generation'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Bluetooth", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Siri"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 35°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://support.apple.com/en-us/111914'
WHERE p.slug = 'apple-homepod-mini'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Zigbee", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://downloadcenter.samsung.com/content/UM/202301/20230126114319458/EP-P9500_UM_GLOBAL_Type_Rev.1.0_230117.pdf'
WHERE p.slug = 'samsung-smartthings-station'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://downloadcenter.samsung.com/content/UM/202301/20230126114319458/EP-P9500_UM_GLOBAL_Type_Rev.1.0_230117.pdf'
WHERE p.slug = 'samsung-smartthings-station'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://downloadcenter.samsung.com/content/UM/202301/20230126114319458/EP-P9500_UM_GLOBAL_Type_Rev.1.0_230117.pdf'
WHERE p.slug = 'samsung-smartthings-station'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Zigbee", "Thread"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.samsung.com/us/tv-accessories/smartthings-hub-dongle-sku-vg-stdb10a-za/'
WHERE p.slug = 'samsung-smartthings-dongle-vg-stdb10a'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.samsung.com/us/tv-accessories/smartthings-hub-dongle-sku-vg-stdb10a-za/'
WHERE p.slug = 'samsung-smartthings-dongle-vg-stdb10a'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'USB', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.samsung.com/us/tv-accessories/smartthings-hub-dongle-sku-vg-stdb10a-za/'
WHERE p.slug = 'samsung-smartthings-dongle-vg-stdb10a'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Bluetooth", "Infrared", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2'
WHERE p.slug = 'switchbot-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2'
WHERE p.slug = 'switchbot-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2'
WHERE p.slug = 'switchbot-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'USB', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2'
WHERE p.slug = 'switchbot-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '-20°C to 40°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.switch-bot.com/products/switchbot-hub-2'
WHERE p.slug = 'switchbot-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Zigbee"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/smart-home-controller-2-help/'
WHERE p.slug = 'bosch-smart-home-controller-ii'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/smart-home-controller-2-help/'
WHERE p.slug = 'bosch-smart-home-controller-ii'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/smart-home-controller-2-help/'
WHERE p.slug = 'bosch-smart-home-controller-ii'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Zigbee", "Thread", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/'
WHERE p.slug = 'bosch-smart-plug-compact-m'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/'
WHERE p.slug = 'bosch-smart-plug-compact-m'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Amazon Alexa", "Google Assistant", "Apple HomeKit"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/'
WHERE p.slug = 'bosch-smart-plug-compact-m'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.bosch-smarthome.com/gb/en/support/help/product-help/plug-compact-m-help/'
WHERE p.slug = 'bosch-smart-plug-compact-m'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Z-Wave", "Zigbee", "Wi-Fi", "Bluetooth"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://newsroom.fibaro.com/en/ces-2020-home-center-3-the-most-advanced-smart-home-gateway-on-the-market/'
WHERE p.slug = 'fibaro-home-center-3'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://newsroom.fibaro.com/en/ces-2020-home-center-3-the-most-advanced-smart-home-gateway-on-the-market/'
WHERE p.slug = 'fibaro-home-center-3'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://newsroom.fibaro.com/en/ces-2020-home-center-3-the-most-advanced-smart-home-gateway-on-the-market/'
WHERE p.slug = 'fibaro-home-center-3'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Z-Wave"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.fibaro.com/en/products/motion-sensor/'
WHERE p.slug = 'fibaro-motion-sensor-z-wave'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.fibaro.com/en/products/motion-sensor/'
WHERE p.slug = 'fibaro-motion-sensor-z-wave'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Battery', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.fibaro.com/en/products/motion-sensor/'
WHERE p.slug = 'fibaro-motion-sensor-z-wave'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Zigbee", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Siri", "Amazon Alexa", "Google Assistant"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '-10°C to 40°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://help.sonoff.tech/docs/nspanel-pro-gen2'
WHERE p.slug = 'sonoff-nspanel-pro-gen2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Zigbee"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://sonoff.tech/products/sonoff-zigbee-3-0-usb-dongle-plus-zbdongle-p'
WHERE p.slug = 'sonoff-zigbee-dongle-plus-zbdongle-p'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://sonoff.tech/products/sonoff-zigbee-3-0-usb-dongle-plus-zbdongle-p'
WHERE p.slug = 'sonoff-zigbee-dongle-plus-zbdongle-p'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'USB', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://sonoff.tech/products/sonoff-zigbee-3-0-usb-dongle-plus-zbdongle-p'
WHERE p.slug = 'sonoff-zigbee-dongle-plus-zbdongle-p'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi", "Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://shop.meross.com/products/matter-smart-plug-mss315-us'
WHERE p.slug = 'meross-matter-smart-plug-mss315'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://shop.meross.com/products/matter-smart-plug-mss315-us'
WHERE p.slug = 'meross-matter-smart-plug-mss315'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://shop.meross.com/products/matter-smart-plug-mss315-us'
WHERE p.slug = 'meross-matter-smart-plug-mss315'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://shop.meross.com/products/matter-smart-plug-mss315-us'
WHERE p.slug = 'meross-matter-smart-plug-mss315'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Wi-Fi"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68'
WHERE p.slug = 'meross-smart-garage-door-opener-msg200'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68'
WHERE p.slug = 'meross-smart-garage-door-opener-msg200'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'USB', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68'
WHERE p.slug = 'meross-smart-garage-door-opener-msg200'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 40°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://meross-official-dev.meross.com/Smart%20Garage%20Door%20Opener/homekit-garage-door-opener/68'
WHERE p.slug = 'meross-smart-garage-door-opener-msg200'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available'
WHERE p.slug = 'govee-led-strip-light-m1-matter'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available'
WHERE p.slug = 'govee-led-strip-light-m1-matter'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available'
WHERE p.slug = 'govee-led-strip-light-m1-matter'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Apple HomeKit", "Google Assistant", "Amazon Alexa"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://us.govee.com/blogs/news-list/govees-first-matter-compatible-led-strip-light-m1-6-56ft-is-now-available'
WHERE p.slug = 'govee-led-strip-light-m1-matter'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Matter"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Amazon Alexa"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'IP67', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'ip_rating'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.govee.com/products/govee-permanent-outdoor-lights-2'
WHERE p.slug = 'govee-permanent-outdoor-lights-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Matter", "Zigbee", "Bluetooth"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/'
WHERE p.slug = 'aeotec-smart-home-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, false, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/'
WHERE p.slug = 'aeotec-smart-home-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'matter_support'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/'
WHERE p.slug = 'aeotec-smart-home-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Amazon Alexa", "Google Assistant"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'voice_assistants'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/'
WHERE p.slug = 'aeotec-smart-home-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'USB', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://aeotec.com/products/smartthings-smart-home-hub-2/'
WHERE p.slug = 'aeotec-smart-home-hub-2'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Z-Wave"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045'
WHERE p.slug = 'aeotec-trisensor-8'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045'
WHERE p.slug = 'aeotec-trisensor-8'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Battery', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045'
WHERE p.slug = 'aeotec-trisensor-8'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'IP20', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'ip_rating'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045'
WHERE p.slug = 'aeotec-trisensor-8'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 70°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://store.aeotec.com/products/trisensor-8-zwa045'
WHERE p.slug = 'aeotec-trisensor-8'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Z-Wave"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/'
WHERE p.slug = 'zooz-zen77-s2-dimmer-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/'
WHERE p.slug = 'zooz-zen77-s2-dimmer-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Mains', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/'
WHERE p.slug = 'zooz-zen77-s2-dimmer-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 40°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2448-zen77-dimmer-product-manual/'
WHERE p.slug = 'zooz-zen77-s2-dimmer-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_json, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '["Z-Wave"]'::jsonb, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'protocols'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/'
WHERE p.slug = 'zooz-zse42-water-leak-xs-sensor-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_json = EXCLUDED.value_json, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_boolean, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, true, s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'hub_required'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/'
WHERE p.slug = 'zooz-zse42-water-leak-xs-sensor-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_boolean = EXCLUDED.value_boolean, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, 'Battery', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'power_source'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/'
WHERE p.slug = 'zooz-zse42-water-leak-xs-sensor-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
INSERT INTO public.product_specifications (product_id, product_type_id, spec_definition_id, value_text, source_id, is_verified)
SELECT p.id, p.product_type_id, d.id, '0°C to 40°C', s.id, false
FROM public.products p
JOIN public.specification_definitions d ON d.product_type_id = p.product_type_id AND d.key = 'operating_temperature_range'
LEFT JOIN public.product_sources s ON s.product_id = p.id AND s.url = 'https://www.support.getzooz.com/kb/article/2240-zse42-water-leak-xs-sensor-user-manual/'
WHERE p.slug = 'zooz-zse42-water-leak-xs-sensor-800lr'
ON CONFLICT (product_id, spec_definition_id) DO UPDATE SET value_text = EXCLUDED.value_text, source_id = EXCLUDED.source_id;
COMMIT;
