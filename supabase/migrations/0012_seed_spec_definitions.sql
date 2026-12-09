-- ============================================================================
-- TechBoto migration 0012 — seed specification definitions
-- ============================================================================
-- Purpose:
--   Seed the specification definitions of DATABASE_SCHEMA.md §3 for the
--   product types created in 0011. Definitions only — no product
--   values, no prices, no invented products.
-- Creates:
--   * 120 rows in public.specification_definitions:
--       - 15 for Mirrorless camera (§3.1)
--       - 12 for NAS device (§3.2)
--       - 13 each for USB-C hub and Thunderbolt dock (§3.3)
--       - 9 each for Assistive communication device and Specialist
--         input device (§3.4 core keys)
--       - 7 each for the seven Smart Home product types (§3.4 core keys)
-- Depends on:
--   * 0003 (specification_definitions, definition CHECKs)
--   * 0011 (categories and product types with fixed UUIDs).
-- Notes:
--   * §3.1 splits the doc's "ISO range" row into iso_min and iso_max;
--     §3.3 is seeded for both USB-C hub and Thunderbolt dock, which
--     share the same definition set.
--   * lens_mount enum values are seeded as a general list of real
--     mounts. The doc notes they are brand-specific and seeded per
--     brand during content population; the admin can extend the list
--     (enum_values is editable) as brands are added.
--   * difference_threshold_pct is seeded only where the schema doc
--     gives an example (5.00 for battery capacity); all other
--     thresholds are NULL for the admin to set per spec.
--   * §3.4 keys are the doc's core keys; exact definitions are refined
--     with the category's product types in Phase 2. Definitions for
--     the remaining product types (DSLR, lenses, drives, chargers,
--     etc.) are a Phase 2 content task — the table structure already
--     supports them.
--   * The audit trigger from 0008 fires on these inserts (seed runs as
--     the table owner, so actor_id is NULL). That is expected.
-- Source:
--   DATABASE_SCHEMA.md §3 (category-specific specification definitions).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Mirrorless camera (§3.1)
-- product_type_id: 5c84bd0e-4cf2-413c-afa7-e3b233097e75
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'sensor_size', 'Sensor size', 'Imaging', 'enum', NULL,
   '["Full-frame", "APS-C", "Micro Four Thirds", "Medium format", "1-inch"]'::jsonb, NULL,
   true, true, NULL, NULL, 10,
   'Physical size of the image sensor; larger sensors generally capture more light.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'sensor_resolution_mp', 'Resolution', 'Imaging', 'number', 'MP',
   NULL, NULL, true, true, true, 5.00, 20,
   'Still-image resolution in megapixels.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'lens_mount', 'Lens mount', 'Imaging', 'enum', NULL,
   '["Canon RF", "Canon EF", "Nikon Z", "Nikon F", "Sony E", "Sony A", "Fujifilm X", "Fujifilm G", "Micro Four Thirds", "Leica L", "Pentax K"]'::jsonb, NULL,
   true, true, NULL, NULL, 30,
   'Lens mount standard; determines which lenses fit the camera.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'iso_min', 'Minimum ISO', 'Imaging', 'number', NULL,
   NULL, NULL, true, false, NULL, NULL, 40,
   'Lowest native ISO sensitivity.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'iso_max', 'Maximum ISO', 'Imaging', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 50,
   'Highest native ISO sensitivity.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'max_video_resolution', 'Max video resolution', 'Video', 'enum', NULL,
   '["8K", "6K", "4K", "1080p", "720p"]'::jsonb, NULL,
   true, true, NULL, NULL, 60,
   'Highest video resolution the camera records.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'max_video_fps_4k', 'Max frame rate at 4K', 'Video', 'number', 'fps',
   NULL, NULL, true, false, true, NULL, 70,
   'Highest frame rate available when recording 4K video.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'has_ibis', 'In-body stabilisation', 'Imaging', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 80,
   'Whether the camera body stabilises the sensor to reduce shake.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'autofocus_points', 'Autofocus points', 'Imaging', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 90,
   'Number of autofocus points.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'continuous_fps', 'Continuous shooting', 'Imaging', 'number', 'fps',
   NULL, NULL, true, false, true, NULL, 100,
   'Fastest continuous stills shooting speed.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'battery_life_shots', 'Battery life (CIPA)', 'Power', 'number', 'shots',
   NULL, NULL, true, false, true, 5.00, 110,
   'Rated shots per charge under the CIPA test standard.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'weight_g', 'Weight', 'Design', 'number', 'g',
   NULL, NULL, true, false, false, NULL, 120,
   'Body weight in grams, without lens or battery unless stated.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'weather_sealed', 'Weather sealing', 'Design', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 130,
   'Whether the body is sealed against dust and moisture.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'memory_card_slots', 'Memory card slots', 'Storage', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 140,
   'Memory card formats the camera accepts.'),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', 'evf_resolution', 'EVF resolution', 'Design', 'number', 'dots',
   NULL, NULL, true, false, true, NULL, 150,
   'Resolution of the electronic viewfinder in dots.');

-- ---------------------------------------------------------------------------
-- NAS device (§3.2)
-- product_type_id: 026374a8-585b-48fb-8152-88f101f4afbb
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'drive_bays', 'Drive bays', 'Storage', 'number', NULL,
   NULL, NULL, true, true, true, NULL, 10,
   'Number of drive bays.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'supported_drive_types', 'Supported drive types', 'Storage', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 20,
   'Drive form factors and types the device accepts.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'drive_interface', 'Drive interface', 'Storage', 'enum', NULL,
   '["SATA", "NVMe", "SATA + NVMe", "SAS"]'::jsonb, NULL,
   true, true, NULL, NULL, 30,
   'Storage interface used by the drive bays.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'max_memory_gb', 'Maximum memory', 'Hardware', 'number', 'GB',
   NULL, NULL, true, false, true, NULL, 40,
   'Maximum installable system memory.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'cpu_model', 'Processor', 'Hardware', 'text', NULL,
   NULL, NULL, false, false, NULL, NULL, 50,
   'Processor model fitted in the device.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'network_ports', 'Network ports', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 60,
   'Network ports fitted, by speed.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'max_network_speed_gbps', 'Max network speed', 'Connectivity', 'number', 'GbE',
   NULL, NULL, true, false, true, NULL, 70,
   'Fastest single network link speed.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'supported_raid', 'Supported RAID', 'Storage', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 80,
   'RAID levels the device supports.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'max_raw_capacity_tb', 'Max raw capacity', 'Storage', 'number', 'TB',
   NULL, NULL, true, false, true, NULL, 90,
   'Maximum raw storage capacity with all bays filled.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'usb_ports', 'USB ports', 'Connectivity', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 100,
   'USB ports fitted, by type and speed.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'pcie_slots', 'PCIe expansion slots', 'Hardware', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 110,
   'Number of PCIe expansion slots.'),
  ('026374a8-585b-48fb-8152-88f101f4afbb', 'noise_level_db', 'Noise level', 'Design', 'number', 'dB',
   NULL, NULL, true, false, false, NULL, 120,
   'Rated operating noise in decibels; lower is quieter.');

-- ---------------------------------------------------------------------------
-- USB-C hub (§3.3) — product_type_id: aec82c6f-1879-4f36-84a1-5602e21f348e
-- Thunderbolt dock (§3.3) — product_type_id: c1592b03-30ba-4adb-938c-5fb5b8ae9dc9
-- Both types share the §3.3 definition set.
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'host_connection', 'Host connection', 'Connectivity', 'enum', NULL,
   '["USB-C", "USB-C (Thunderbolt 3)", "USB-C (Thunderbolt 4)", "USB-A", "USB-C / USB-A"]'::jsonb, NULL,
   true, true, NULL, NULL, 10,
   'How the dock connects to the host computer.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'usb_standard', 'USB standard', 'Connectivity', 'enum', NULL,
   '["USB 3.2 Gen 1 (5 Gbps)", "USB 3.2 Gen 2 (10 Gbps)", "USB4 (40 Gbps)", "Thunderbolt 3 (40 Gbps)", "Thunderbolt 4 (40 Gbps)"]'::jsonb, NULL,
   true, true, NULL, NULL, 20,
   'Fastest USB standard the dock supports.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'thunderbolt_version', 'Thunderbolt version', 'Connectivity', 'enum', NULL,
   '["None", "Thunderbolt 3", "Thunderbolt 4"]'::jsonb, NULL,
   true, true, NULL, NULL, 30,
   'Thunderbolt version supported, if any.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'display_outputs', 'Display outputs', 'Display', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 40,
   'Video output connectors on the dock.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'max_displays', 'Max external displays', 'Display', 'number', NULL,
   NULL, NULL, true, true, true, NULL, 50,
   'Maximum number of external displays supported at once.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'max_display_resolution', 'Max display resolution', 'Display', 'enum', NULL,
   '["1080p", "1440p", "4K", "5K", "8K"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Highest resolution supported on a single display.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'power_delivery_w', 'Power delivery', 'Power', 'number', 'W',
   NULL, NULL, true, true, true, NULL, 70,
   'Maximum power the dock can deliver to the host over USB-C.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'usb_a_ports', 'USB-A ports', 'Connectivity', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 80,
   'Number of USB-A ports.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'usb_c_ports', 'USB-C ports', 'Connectivity', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 90,
   'Number of USB-C ports.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'ethernet_speed', 'Ethernet', 'Connectivity', 'enum', NULL,
   '["None", "1 GbE", "2.5 GbE", "10 GbE"]'::jsonb, NULL,
   true, false, NULL, NULL, 100,
   'Wired network speed of the dock.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'sd_card_reader', 'SD card reader', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 110,
   'Whether the dock has a built-in SD card reader.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'os_support', 'Operating-system support', 'Compatibility', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 120,
   'Operating systems the dock officially supports.'),
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', 'requires_driver', 'Requires driver install', 'Compatibility', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 130,
   'Whether a driver must be installed before the dock works.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'host_connection', 'Host connection', 'Connectivity', 'enum', NULL,
   '["USB-C", "USB-C (Thunderbolt 3)", "USB-C (Thunderbolt 4)", "USB-A", "USB-C / USB-A"]'::jsonb, NULL,
   true, true, NULL, NULL, 10,
   'How the dock connects to the host computer.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'usb_standard', 'USB standard', 'Connectivity', 'enum', NULL,
   '["USB 3.2 Gen 1 (5 Gbps)", "USB 3.2 Gen 2 (10 Gbps)", "USB4 (40 Gbps)", "Thunderbolt 3 (40 Gbps)", "Thunderbolt 4 (40 Gbps)"]'::jsonb, NULL,
   true, true, NULL, NULL, 20,
   'Fastest USB standard the dock supports.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'thunderbolt_version', 'Thunderbolt version', 'Connectivity', 'enum', NULL,
   '["None", "Thunderbolt 3", "Thunderbolt 4"]'::jsonb, NULL,
   true, true, NULL, NULL, 30,
   'Thunderbolt version supported, if any.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'display_outputs', 'Display outputs', 'Display', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 40,
   'Video output connectors on the dock.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'max_displays', 'Max external displays', 'Display', 'number', NULL,
   NULL, NULL, true, true, true, NULL, 50,
   'Maximum number of external displays supported at once.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'max_display_resolution', 'Max display resolution', 'Display', 'enum', NULL,
   '["1080p", "1440p", "4K", "5K", "8K"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Highest resolution supported on a single display.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'power_delivery_w', 'Power delivery', 'Power', 'number', 'W',
   NULL, NULL, true, true, true, NULL, 70,
   'Maximum power the dock can deliver to the host over USB-C.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'usb_a_ports', 'USB-A ports', 'Connectivity', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 80,
   'Number of USB-A ports.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'usb_c_ports', 'USB-C ports', 'Connectivity', 'number', NULL,
   NULL, NULL, true, false, true, NULL, 90,
   'Number of USB-C ports.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'ethernet_speed', 'Ethernet', 'Connectivity', 'enum', NULL,
   '["None", "1 GbE", "2.5 GbE", "10 GbE"]'::jsonb, NULL,
   true, false, NULL, NULL, 100,
   'Wired network speed of the dock.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'sd_card_reader', 'SD card reader', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 110,
   'Whether the dock has a built-in SD card reader.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'os_support', 'Operating-system support', 'Compatibility', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 120,
   'Operating systems the dock officially supports.'),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', 'requires_driver', 'Requires driver install', 'Compatibility', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 130,
   'Whether a driver must be installed before the dock works.');

-- ---------------------------------------------------------------------------
-- Assistive technology, §3.4 core keys
-- Assistive communication device: e0becaa5-fc20-4fb7-9f9f-67f458523a75
-- Specialist input device:        efe098d1-53ca-460b-897a-eedc95ff8689
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'connection_type', 'Connection type', 'Connectivity', 'enum', NULL,
   '["USB", "USB-C", "Bluetooth", "Wi-Fi", "3.5mm", "Switch interface"]'::jsonb, NULL,
   true, true, NULL, NULL, 10,
   'How the device connects to a computer or tablet.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'os_support', 'Operating-system support', 'Compatibility', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 20,
   'Operating systems the device officially supports.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'input_methods', 'Input methods', 'Input', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 30,
   'Ways the user can provide input.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'output_methods', 'Output methods', 'Output', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 40,
   'Ways the device presents output.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'switch_access', 'Switch access', 'Input', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 50,
   'Whether the device works with switch access.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'eye_tracking', 'Eye tracking', 'Input', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 60,
   'Whether the device supports eye-tracking input.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'battery_life_hours', 'Battery life', 'Power', 'number', 'hours',
   NULL, NULL, true, false, true, NULL, 70,
   'Rated battery life in hours.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'weight_g', 'Weight', 'Design', 'number', 'g',
   NULL, NULL, true, false, false, NULL, 80,
   'Weight in grams.'),
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'mounting_options', 'Mounting options', 'Design', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 90,
   'How the device can be mounted or fixed in place.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'connection_type', 'Connection type', 'Connectivity', 'enum', NULL,
   '["USB", "USB-C", "Bluetooth", "Wi-Fi", "3.5mm", "Switch interface"]'::jsonb, NULL,
   true, true, NULL, NULL, 10,
   'How the device connects to a computer or tablet.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'os_support', 'Operating-system support', 'Compatibility', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 20,
   'Operating systems the device officially supports.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'input_methods', 'Input methods', 'Input', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 30,
   'Ways the user can provide input.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'output_methods', 'Output methods', 'Output', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 40,
   'Ways the device presents output.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'switch_access', 'Switch access', 'Input', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 50,
   'Whether the device works with switch access.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'eye_tracking', 'Eye tracking', 'Input', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 60,
   'Whether the device supports eye-tracking input.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'battery_life_hours', 'Battery life', 'Power', 'number', 'hours',
   NULL, NULL, true, false, true, NULL, 70,
   'Rated battery life in hours.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'weight_g', 'Weight', 'Design', 'number', 'g',
   NULL, NULL, true, false, false, NULL, 80,
   'Weight in grams.'),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'mounting_options', 'Mounting options', 'Design', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 90,
   'How the device can be mounted or fixed in place.');

-- ---------------------------------------------------------------------------
-- Smart home, §3.4 core keys — same 7 keys for each of the seven
-- Smart Home product types:
--   Smart sensor:                97c8d618-856a-480b-9126-2ba675cb554b
--   Smart switch:                195da09d-abcb-4249-9cd0-935a3fe50208
--   Smart hub:                   ce5a93df-6066-414e-a2c1-5d9ae3eba993
--   Smart controller:            bd5b5983-d89b-4277-b776-537c8480b862
--   Smart lighting:              8b807819-b74a-4702-851a-197be7450489
--   Home automation device:      c14ef754-8dc8-4be9-b481-9b84d90e0785
--   Smart security accessory:    dcb48675-e2cf-4aa5-8cac-63e8b7e2782e
-- ---------------------------------------------------------------------------
INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('97c8d618-856a-480b-9126-2ba675cb554b', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('bd5b5983-d89b-4277-b776-537c8480b862', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('8b807819-b74a-4702-851a-197be7450489', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('8b807819-b74a-4702-851a-197be7450489', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values, list_element_type,
   is_comparable, is_key_spec, higher_is_better, difference_threshold_pct, display_order, help_text)
VALUES
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'protocols', 'Communication protocols', 'Connectivity', 'list', NULL,
   NULL, 'text', true, true, NULL, NULL, 10,
   'Wireless protocols the device speaks.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'hub_required', 'Hub required', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, false, NULL, NULL, 20,
   'Whether a hub is required for the device to work.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'matter_support', 'Matter support', 'Connectivity', 'boolean', NULL,
   NULL, NULL, true, true, NULL, NULL, 30,
   'Whether the device supports the Matter standard.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'voice_assistants', 'Voice assistants', 'Compatibility', 'list', NULL,
   NULL, 'text', true, false, NULL, NULL, 40,
   'Voice assistants the device works with.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'power_source', 'Power source', 'Power', 'enum', NULL,
   '["Mains", "Battery", "USB", "PoE", "Solar"]'::jsonb, NULL,
   true, false, NULL, NULL, 50,
   'How the device is powered.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'ip_rating', 'IP rating', 'Design', 'enum', NULL,
   '["None", "IP20", "IP44", "IP54", "IP65", "IP67"]'::jsonb, NULL,
   true, false, NULL, NULL, 60,
   'Ingress protection rating against dust and water.'),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', 'operating_temperature_range', 'Operating temperature range', 'Design', 'text', NULL,
   NULL, NULL, true, false, NULL, NULL, 70,
   'Temperature range the device is rated to operate in.');
