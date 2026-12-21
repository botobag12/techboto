-- ============================================================================
-- TechBoto migration 0018 — specification definitions for smart-lock,
-- smart-thermostat and security-camera (Wave 1 deferred types)
-- ============================================================================
-- REVIEW ONLY: prepared 2026-12-21, not applied by Muse. Rahat reviews and
-- runs this himself in Supabase after migration 0017.
-- Purpose:
--   * Add specification_definitions.is_mandatory_compatibility. A mandatory
--     field must be present (and source-linked) before a product of that
--     type may be published as comparison/compatibility-ready. A missing
--     mandatory value means compatibility is Unknown and the product must
--     not be recommended; it never means Incompatible. A mandatory failure
--     against a user's setup is expressed by compatibility_rules
--     (is_mandatory), not by this column.
--   * Seed 72 definitions: 22 smart-lock, 21 smart-thermostat,
--     29 security-camera. Each type repeats the 7 smart-home core keys from
--     migration 0012 (protocols, hub_required, matter_support,
--     voice_assistants, power_source, ip_rating,
--     operating_temperature_range) so same-type comparison and the
--     compatibility engine see identical core keys, plus
--     smart_home_platforms and hub_or_bridge_requirement.
--   * power_source / ip_rating enums are wider than the 0012 core for these
--     types only (Battery + solar, Hardwired mains, HVAC wiring (24V);
--     IP64/IP66 included so a real rating is never forced into a wrong
--     value). Existing types and values are untouched.
-- Depends on: 0003 (specification_definitions), 0017 (the three product
-- types under category smart-home). Fails loudly if 0017 is missing.
-- Idempotent: ON CONFLICT (product_type_id, key) DO UPDATE. No deletes, no
-- product values, no prices. Re-running updates definition metadata only.
-- Design/caveats: docs/smart-home/SPEC_DEFINITIONS_0018_2026-12-21.md
-- ============================================================================
BEGIN;

DO $$
DECLARE missing text;
BEGIN
  SELECT string_agg(slug, ', ') INTO missing FROM (VALUES
    ('smart-lock'), ('smart-thermostat'), ('security-camera')
  ) AS v(slug) WHERE NOT EXISTS (
    SELECT 1 FROM public.product_types pt
    JOIN public.categories c ON c.id = pt.category_id
    WHERE c.slug = 'smart-home' AND pt.slug = v.slug);
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Product types missing (apply migration 0017 first): %', missing;
  END IF;
END $$;

ALTER TABLE public.specification_definitions
  ADD COLUMN IF NOT EXISTS is_mandatory_compatibility boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.specification_definitions.is_mandatory_compatibility IS
  'True = value must exist and be source-linked before the product is published as comparison/compatibility-ready. Missing means Unknown, never Incompatible, and the product must not be recommended.';

-- ---------------------------------------------------------------------------
-- smart-lock (22 definitions, 8 mandatory)
-- Mandatory: protocols, hub_required, power_source,
-- hub_or_bridge_requirement, lock_form_factor, compatible_cylinder_types,
-- remote_access_requirement, variant_dependent_connectivity.
-- Cylinder/door fit and variant-level connectivity decide whether a lock
-- can be used at all, so they are mandatory; matter_support is not, because
-- an unstated Matter claim must stay Unknown rather than block or imply.
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order,
   help_text, is_mandatory_compatibility)
SELECT pt.id, v.key, v.label, v.area, v.data_type, v.unit, v.enum_values::jsonb,
       v.list_element_type, v.is_comparable, v.is_key_spec, v.higher_is_better,
       NULL, v.display_order, v.help_text, v.is_mandatory
FROM public.product_types pt
JOIN public.categories c ON c.id = pt.category_id AND c.slug = 'smart-home'
CROSS JOIN (VALUES
  ('protocols','Communication protocols','Connectivity','list',NULL,NULL,'text',true,true,NULL,10,'Wireless protocols the lock itself speaks in the seeded variant. Module/hub-only protocols belong in smart_module_options / hub_or_bridge_requirement, not here.',true),
  ('hub_required','Hub required','Connectivity','boolean',NULL,NULL,NULL,true,false,NULL,20,'Whether a hub/bridge/border router is required for app or remote control. Local keypad/key use may still work without one; see hub_or_bridge_requirement.',true),
  ('matter_support','Matter support','Connectivity','boolean',NULL,NULL,NULL,true,true,NULL,30,'Whether Matter is supported in the seeded variant, natively or via the named hub/module. Omit when the official source does not state it: omitted means Unknown, never Incompatible.',false),
  ('voice_assistants','Voice assistants','Compatibility','list',NULL,NULL,'text',true,false,NULL,40,'Voice assistants the lock works with in the seeded variant/configuration.',false),
  ('smart_home_platforms','Smart home platforms','Compatibility','list',NULL,NULL,'text',true,true,NULL,45,'Smart home platforms/ecosystems the lock works with in the seeded variant/configuration (for example Apple Home, Google Home, SmartThings).',false),
  ('power_source','Power source','Power','enum',NULL,'["Mains","Hardwired mains","Battery","Battery + solar","USB","PoE","Solar","HVAC wiring (24V)"]',NULL,true,false,NULL,50,'How the lock is powered.',true),
  ('ip_rating','IP rating','Design','enum',NULL,'["None","IP20","IP44","IP54","IP64","IP65","IP66","IP67"]',NULL,true,false,NULL,60,'Ingress protection rating. Omit when no IP rating is officially stated or official pages disagree; weather-resistant is not an IP rating.',false),
  ('operating_temperature_range','Operating temperature range','Design','text',NULL,NULL,NULL,true,false,NULL,70,'Temperature range the lock is rated to operate in, as officially stated.',false),
  ('hub_or_bridge_requirement','Hub / bridge requirement','Compatibility','text',NULL,NULL,NULL,false,true,NULL,80,'Exact hub, bridge, border router or module needed (or none), including what it is needed for. Free text because included, optional and sold-separately differ.',true),
  ('lock_form_factor','Lock form factor','Fit','enum',NULL,'["Retrofit over existing cylinder","Retrofit with replacement cylinder","Full deadbolt replacement","Mortise replacement","Lever replacement"]',NULL,true,true,NULL,90,'How the lock fits the door. Retrofit and full-replacement locks are not interchangeable.',true),
  ('compatible_cylinder_types','Compatible cylinder / door types','Fit','list',NULL,NULL,'text',true,true,NULL,100,'Cylinder or door-preparation types the lock fits (for example Euro profile, Swiss round, UK oval, knob, North American deadbolt bore). Fit must still be checked per door.',true),
  ('door_thickness_range','Door thickness range','Fit','text',NULL,NULL,NULL,false,false,NULL,110,'Door thickness range as officially stated, preserving the original units/basis.',false),
  ('backset_options','Backset options','Fit','list',NULL,NULL,'text',true,false,NULL,120,'Supported backset measurements for deadbolt locks, as officially stated.',false),
  ('installation_requires_drilling','Drilling required','Fit','boolean',NULL,NULL,NULL,true,false,NULL,130,'Whether installation on a compatible, already-prepared door requires drilling.',false),
  ('physical_key_backup','Physical key backup','Access','boolean',NULL,NULL,NULL,true,false,NULL,140,'Whether a physical key can still open the door. Omit when it depends on the keyed/key-free variant or on the existing cylinder emergency function.',false),
  ('unlock_methods','Unlock methods','Access','list',NULL,NULL,'text',true,false,NULL,150,'Unlock methods available with the lock itself in the seeded variant. Accessory-only methods (separate keypad/fob) are excluded.',false),
  ('auto_lock','Auto-lock','Access','boolean',NULL,NULL,NULL,true,false,NULL,160,'Whether the lock can lock automatically. Note exclusions such as multipoint doors in the product copy, not here.',false),
  ('battery_type','Battery type','Power','text',NULL,NULL,NULL,false,false,NULL,170,'Battery type as officially stated (for example 4 AA, rechargeable pack).',false),
  ('battery_life_months_max','Battery life (up to)','Power','number','months',NULL,NULL,true,false,true,180,'Manufacturer up-to battery life in months. Conditions vary (use, door friction, signal); omit when the claim is variant-dependent or only stated vaguely.',false),
  ('remote_access_requirement','Remote access requirement','Connectivity','enum',NULL,'["Built-in Wi-Fi","Hub/bridge required","Optional module","Thread border router required","Bluetooth only"]',NULL,true,true,NULL,190,'What remote (away-from-home) control requires in the seeded variant.',true),
  ('smart_module_options','Smart module options','Connectivity','list',NULL,NULL,'text',true,false,NULL,200,'Interchangeable smart modules available for this lock, where connectivity is module-dependent. Omit for locks without modules.',false),
  ('variant_dependent_connectivity','Connectivity depends on variant/module','Compatibility','boolean',NULL,NULL,NULL,true,true,NULL,210,'True when Wi-Fi/Matter/Z-Wave/voice claims change by SKU, module or hub. Such products must never be published with one blanket connectivity claim.',true)
) AS v(key,label,area,data_type,unit,enum_values,list_element_type,is_comparable,
       is_key_spec,higher_is_better,display_order,help_text,is_mandatory)
WHERE pt.slug = 'smart-lock'
ON CONFLICT (product_type_id, key) DO UPDATE SET
  label = EXCLUDED.label, area = EXCLUDED.area, data_type = EXCLUDED.data_type,
  unit = EXCLUDED.unit, enum_values = EXCLUDED.enum_values,
  list_element_type = EXCLUDED.list_element_type,
  is_comparable = EXCLUDED.is_comparable, is_key_spec = EXCLUDED.is_key_spec,
  higher_is_better = EXCLUDED.higher_is_better,
  display_order = EXCLUDED.display_order, help_text = EXCLUDED.help_text,
  is_mandatory_compatibility = EXCLUDED.is_mandatory_compatibility;

-- ---------------------------------------------------------------------------
-- smart-thermostat (21 definitions, 8 mandatory + 1 conditional)
-- Mandatory: protocols, hub_required, power_source,
-- hub_or_bridge_requirement, thermostat_form_factor, heating_system_types,
-- heating_interface_types, wiring_requirement.
-- Conditional: valve_thread is additionally required by the publish gate
-- when thermostat_form_factor is a radiator thermostat (TRV head).
-- A 24V HVAC thermostat, a relay/OpenTherm boiler thermostat and a TRV head
-- solve different problems; form factor + interface prevent false compares.
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order,
   help_text, is_mandatory_compatibility)
SELECT pt.id, v.key, v.label, v.area, v.data_type, v.unit, v.enum_values::jsonb,
       v.list_element_type, v.is_comparable, v.is_key_spec, v.higher_is_better,
       NULL, v.display_order, v.help_text, v.is_mandatory
FROM public.product_types pt
JOIN public.categories c ON c.id = pt.category_id AND c.slug = 'smart-home'
CROSS JOIN (VALUES
  ('protocols','Communication protocols','Connectivity','list',NULL,NULL,'text',true,true,NULL,10,'Wireless protocols the thermostat itself speaks. A hub speaking Wi-Fi/Matter for it is recorded in hub_or_bridge_requirement, not implied here.',true),
  ('hub_required','Hub required','Connectivity','boolean',NULL,NULL,NULL,true,false,NULL,20,'Whether a hub, gateway or Thread border router is required for app/remote control.',true),
  ('matter_support','Matter support','Connectivity','boolean',NULL,NULL,NULL,true,true,NULL,30,'Whether Matter is supported, natively or via the named hub. Omit when unstated: omitted means Unknown, never Incompatible.',false),
  ('voice_assistants','Voice assistants','Compatibility','list',NULL,NULL,'text',true,false,NULL,40,'Voice assistants the thermostat works with.',false),
  ('smart_home_platforms','Smart home platforms','Compatibility','list',NULL,NULL,'text',true,true,NULL,45,'Smart home platforms/ecosystems the thermostat works with.',false),
  ('power_source','Power source','Power','enum',NULL,'["Mains","Hardwired mains","Battery","Battery + solar","USB","PoE","Solar","HVAC wiring (24V)"]',NULL,true,false,NULL,50,'How the thermostat unit itself is powered. Receiver/hub power is described in hub_or_bridge_requirement.',true),
  ('ip_rating','IP rating','Design','enum',NULL,'["None","IP20","IP44","IP54","IP64","IP65","IP66","IP67"]',NULL,true,false,NULL,60,'Ingress protection rating, only when officially stated.',false),
  ('operating_temperature_range','Operating temperature range','Design','text',NULL,NULL,NULL,true,false,NULL,70,'Temperature range the thermostat is rated to operate in, as officially stated. This is not the setpoint range.',false),
  ('hub_or_bridge_requirement','Hub / bridge requirement','Compatibility','text',NULL,NULL,NULL,false,true,NULL,80,'Exact hub, gateway, receiver or Thread border router needed (or none), and whether it is included.',true),
  ('thermostat_form_factor','Thermostat form factor','Fit','enum',NULL,'["HVAC wall thermostat","Wired room thermostat","Wireless room thermostat with receiver","Radiator thermostat (TRV head)"]',NULL,true,true,NULL,90,'What the product replaces or controls. Different form factors are not direct substitutes.',true),
  ('heating_system_types','Heating / cooling system types','Compatibility','list',NULL,NULL,'text',true,true,NULL,100,'System types officially supported (for example 24V conventional, heat pump, combi/system/conventional boiler, water-based underfloor heating, hot-water radiator). Regional system norms differ; check per home.',true),
  ('heating_interface_types','Heating interface types','Compatibility','list',NULL,NULL,'text',true,true,NULL,110,'Electrical/control interface to the heating system (for example 24V terminals, relay on/off, OpenTherm, 2-wire dry contact, TRV valve thread).',true),
  ('wiring_requirement','Wiring requirement','Fit','enum',NULL,'["C wire or Power Extender Kit (PEK)","Existing wired room thermostat wiring","No room-thermostat wiring; receiver wired to heating system","No wiring (TRV head)"]',NULL,true,true,NULL,120,'Wiring the installation depends on. High-voltage (120/240V) systems are a different product class and must never be implied compatible.',true),
  ('sensors_included','Sensors included','Features','list',NULL,NULL,'text',true,false,NULL,130,'Sensors built into the thermostat unit (for example temperature, humidity, radar occupancy, indoor air quality).',false),
  ('remote_sensor_included','Remote sensor included','Features','boolean',NULL,NULL,NULL,true,false,NULL,140,'Whether a remote room sensor is included in the box for the seeded variant.',false),
  ('remote_sensor_support','Remote sensor support','Features','boolean',NULL,NULL,NULL,true,false,NULL,150,'Whether compatible remote room sensors can be added.',false),
  ('hot_water_control','Hot water control','Features','boolean',NULL,NULL,NULL,true,false,NULL,160,'Whether this seeded variant controls domestic hot water. Omit when it depends on a regional receiver/programmer variant.',false),
  ('subscription_dependent_features','Subscription-dependent features','Features','boolean',NULL,NULL,NULL,true,false,NULL,170,'True when advertised smart/security features require a paid subscription. Core heating control must be described separately; never imply the subscription is required to heat.',false),
  ('battery_type','Battery type','Power','text',NULL,NULL,NULL,false,false,NULL,180,'Battery type as officially stated, for battery-powered thermostats.',false),
  ('valve_thread','Valve thread','Fit','text',NULL,NULL,NULL,false,true,NULL,190,'Radiator valve thread the TRV head mounts on directly (for example M30 x 1.5 mm). Required by the publish gate for TRV-head form factor.',false),
  ('included_adapter_count','Included valve adapters','Fit','number',NULL,NULL,NULL,true,false,true,200,'Number of radiator valve adapters included in the box, where officially stated.',false)
) AS v(key,label,area,data_type,unit,enum_values,list_element_type,is_comparable,
       is_key_spec,higher_is_better,display_order,help_text,is_mandatory)
WHERE pt.slug = 'smart-thermostat'
ON CONFLICT (product_type_id, key) DO UPDATE SET
  label = EXCLUDED.label, area = EXCLUDED.area, data_type = EXCLUDED.data_type,
  unit = EXCLUDED.unit, enum_values = EXCLUDED.enum_values,
  list_element_type = EXCLUDED.list_element_type,
  is_comparable = EXCLUDED.is_comparable, is_key_spec = EXCLUDED.is_key_spec,
  higher_is_better = EXCLUDED.higher_is_better,
  display_order = EXCLUDED.display_order, help_text = EXCLUDED.help_text,
  is_mandatory_compatibility = EXCLUDED.is_mandatory_compatibility;

-- ---------------------------------------------------------------------------
-- security-camera (29 definitions, 10 mandatory)
-- Mandatory: protocols, hub_required, power_source,
-- hub_or_bridge_requirement, camera_form_factor, installation_location,
-- max_video_resolution, local_storage_types,
-- subscription_required_for_recording, wifi_bands.
-- Recording economics (local vs subscription cloud) and Wi-Fi band/power
-- decide whether a camera works in a given home, so they are mandatory.
-- Pan/tilt ranges and IP/storage maxima are deliberately not mandatory:
-- official pages sometimes disagree, and a disputed figure must be omitted,
-- not forced.
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order,
   help_text, is_mandatory_compatibility)
SELECT pt.id, v.key, v.label, v.area, v.data_type, v.unit, v.enum_values::jsonb,
       v.list_element_type, v.is_comparable, v.is_key_spec, v.higher_is_better,
       NULL, v.display_order, v.help_text, v.is_mandatory
FROM public.product_types pt
JOIN public.categories c ON c.id = pt.category_id AND c.slug = 'smart-home'
CROSS JOIN (VALUES
  ('protocols','Communication protocols','Connectivity','list',NULL,NULL,'text',true,true,NULL,10,'Wireless protocols the camera itself uses for operation. Setup-only Bluetooth is excluded.',true),
  ('hub_required','Hub required','Connectivity','boolean',NULL,NULL,NULL,true,false,NULL,20,'Whether a hub/base station is required for core operation. Optional hubs for local storage are described in hub_or_bridge_requirement.',true),
  ('matter_support','Matter support','Connectivity','boolean',NULL,NULL,NULL,true,true,NULL,30,'Whether Matter is supported. Omit when unstated: omitted means Unknown, never Incompatible. HomeKit support is not Matter support.',false),
  ('voice_assistants','Voice assistants','Compatibility','list',NULL,NULL,'text',true,false,NULL,40,'Voice assistants the camera works with, including smart-display streaming where that is the stated scope.',false),
  ('smart_home_platforms','Smart home platforms','Compatibility','list',NULL,NULL,'text',true,true,NULL,45,'Smart home platforms/ecosystems the camera works with. A voice-assistant display integration does not imply the full platform (for example Google Assistant without Google Home).',false),
  ('power_source','Power source','Power','enum',NULL,'["Mains","Hardwired mains","Battery","Battery + solar","USB","PoE","Solar","HVAC wiring (24V)"]',NULL,true,true,NULL,50,'How the camera is powered. Battery + solar means a solar panel is included or officially supported; check whether it is in the box for the seeded variant.',true),
  ('ip_rating','IP rating','Design','enum',NULL,'["None","IP20","IP44","IP54","IP64","IP65","IP66","IP67"]',NULL,true,false,NULL,60,'Ingress protection rating. Omit when unstated or when official pages disagree; weather-resistant/HZO is not an IP rating.',false),
  ('operating_temperature_range','Operating temperature range','Design','text',NULL,NULL,NULL,true,false,NULL,70,'Temperature range the camera is rated to operate in, as officially stated.',false),
  ('hub_or_bridge_requirement','Hub / bridge requirement','Compatibility','text',NULL,NULL,NULL,false,true,NULL,80,'Exact hub/base station needed or optional (or none), including what it unlocks such as local storage.',true),
  ('camera_form_factor','Camera form factor','Design','enum',NULL,'["Fixed indoor/outdoor","Fixed outdoor","Pan-and-tilt outdoor","Floodlight pan-and-tilt","Video doorbell"]',NULL,true,true,NULL,90,'Camera shape/mounting class. Fixed and pan-and-tilt cameras cover a scene differently.',true),
  ('installation_location','Installation location','Design','enum',NULL,'["Indoor","Outdoor","Indoor/outdoor"]',NULL,true,true,NULL,100,'Where the camera is officially rated to be installed.',true),
  ('max_video_resolution','Max video resolution','Video','enum',NULL,'["720p","1080p","2K","3K","4K"]',NULL,true,true,NULL,110,'Highest named video resolution of the main/wide lens. Exact pixels are in video_resolution_pixels; marketing K labels vary by brand.',true),
  ('video_resolution_pixels','Video resolution (pixels)','Video','text',NULL,NULL,NULL,false,false,NULL,120,'Exact pixel resolution as officially stated, per lens for dual-lens cameras.',false),
  ('lens_count','Lens count','Video','number',NULL,NULL,NULL,true,false,true,130,'Number of camera lenses.',false),
  ('field_of_view','Field of view','Video','text',NULL,NULL,NULL,false,false,NULL,140,'Field of view as officially stated, preserving its basis (diagonal/horizontal/unspecified, per lens). Bases differ, so this is not numerically comparable.',false),
  ('pan_tilt','Pan and tilt','Video','boolean',NULL,NULL,NULL,true,true,NULL,150,'Whether the camera head pans and tilts under motor control.',false),
  ('pan_range_degrees','Pan range','Video','number','degrees',NULL,NULL,true,false,true,160,'Motorised pan range in degrees. Omit when official pages disagree (for example 344/355/360).',false),
  ('tilt_range_degrees','Tilt range','Video','number','degrees',NULL,NULL,true,false,true,170,'Motorised tilt range in degrees. Omit when official pages disagree.',false),
  ('night_vision_types','Night vision types','Video','list',NULL,NULL,'text',true,false,NULL,180,'Night-vision methods officially stated (infrared, colour spotlight/floodlight).',false),
  ('two_way_audio','Two-way audio','Features','boolean',NULL,NULL,NULL,true,false,NULL,190,'Whether the camera supports two-way talk.',false),
  ('local_storage_types','Local storage types','Storage','list',NULL,NULL,'text',true,true,NULL,200,'Local recording storage officially supported (microSD, built-in eMMC, hub/base-station storage). Empty is not allowed here: use the publish gate to surface a missing value instead.',true),
  ('max_local_storage_gb','Max local storage','Storage','number','GB',NULL,NULL,true,false,true,210,'Maximum local storage capacity in GB for the stated local medium. Omit when official pages disagree or capacity depends on a hub drive.',false),
  ('cloud_storage_available','Cloud storage available','Storage','boolean',NULL,NULL,NULL,true,false,NULL,220,'Whether manufacturer cloud storage is offered, including region-limited services. Availability is not the same as included.',false),
  ('subscription_required_for_recording','Subscription required for recording','Storage','boolean',NULL,NULL,NULL,true,true,NULL,230,'True when recording/AI notifications in normal use require a paid plan (local hub storage may be a conditional alternative). False when local recording works without a plan.',true),
  ('continuous_recording_24_7','24/7 continuous recording','Storage','boolean',NULL,NULL,NULL,true,false,NULL,240,'Whether continuous recording is supported, and only with the storage named in local_storage_types. Battery event cameras are normally false.',false),
  ('wifi_bands','Wi-Fi bands','Connectivity','list',NULL,NULL,'text',true,true,NULL,250,'Wi-Fi bands supported (2.4 GHz and/or 5 GHz). A 2.4 GHz-only camera will not join a 5 GHz-only network.',true),
  ('detection_types','Detection types','Features','list',NULL,NULL,'text',true,false,NULL,260,'Detection types officially stated. Note plan/hub dependence in product copy; do not imply subscription AI is included.',false),
  ('siren_included','Siren included','Features','boolean',NULL,NULL,NULL,true,false,NULL,270,'Whether a built-in siren/alarm is included.',false),
  ('spotlight_or_floodlight','Spotlight / floodlight','Features','boolean',NULL,NULL,NULL,true,false,NULL,280,'Whether a built-in spotlight or floodlight is included.',false)
) AS v(key,label,area,data_type,unit,enum_values,list_element_type,is_comparable,
       is_key_spec,higher_is_better,display_order,help_text,is_mandatory)
WHERE pt.slug = 'security-camera'
ON CONFLICT (product_type_id, key) DO UPDATE SET
  label = EXCLUDED.label, area = EXCLUDED.area, data_type = EXCLUDED.data_type,
  unit = EXCLUDED.unit, enum_values = EXCLUDED.enum_values,
  list_element_type = EXCLUDED.list_element_type,
  is_comparable = EXCLUDED.is_comparable, is_key_spec = EXCLUDED.is_key_spec,
  higher_is_better = EXCLUDED.higher_is_better,
  display_order = EXCLUDED.display_order, help_text = EXCLUDED.help_text,
  is_mandatory_compatibility = EXCLUDED.is_mandatory_compatibility;

COMMIT;
