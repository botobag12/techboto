-- ============================================================================
-- TechBoto NAS SQL pack — 03 specification definitions
-- Site key / category slug: 'nas-storage' (one database, one admin;
-- Smart Home rows are untouched by this pack).
-- Catalogue: 20 brands / 225 products.
-- Manifest hash: fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb
-- Run files in exact order (see README.md). If any statement errors,
-- STOP: do not run the next file; report the exact error.
-- ============================================================================

-- Legacy typed NAS-device keys (migration 0012) keep their type; the
-- catalogue's exact descriptive text uses '<key>_detail' definitions.
BEGIN;

CREATE TEMP TABLE nas_defs (product_type_slug text, key text,
  label text, area text, data_type text, unit text, enum_values jsonb,
  list_element_type text, is_comparable boolean, is_key_spec boolean,
  display_order integer) ON COMMIT DROP;
INSERT INTO nas_defs VALUES
('home-server', 'drive_bays', 'Drive bays', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 1),
('home-server', 'cpu_model', 'Processor', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 3),
('home-server', 'max_memory_gb', 'Maximum memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 5),
('home-server', 'network_ports', 'Network', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 7),
('home-server', 'host_connection', 'Expansion ports', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 17),
('home-server', 'usb_ports', 'USB', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 23),
('home-server', 'supported_raid', 'RAID', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 15),
('home-server', 'operating_system', 'Operating system', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 13),
('nas-device', 'cpu_model', 'Processor', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 3),
('nas-device', 'memory_gb', 'Memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 4),
('nas-device', 'drive_bays_detail', 'Drive bays', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 1),
('nas-device', 'm2_slots', 'M.2 slots', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 9),
('nas-device', 'network_ports_detail', 'Network', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 7),
('nas-device', 'usb_ports_detail', 'USB ports', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 23),
('nas-device', 'display_output', 'Display output', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 24),
('nas-device', 'supported_raid_detail', 'Supported RAID', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 15),
('nas-device', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('nas-device', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('nas-device', 'power_consumption_w', 'Power consumption', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('nas-device', 'transcoding', 'Hardware transcoding', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 26),
('nas-device', 'pcie_slots_detail', 'PCIe expansion', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 10),
('storage-expansion-unit', 'drive_bays', 'Drive bays', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 1),
('storage-expansion-unit', 'host_connection', 'Host interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 17),
('storage-expansion-unit', 'supported_raid', 'Supported RAID', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 15),
('storage-expansion-unit', 'features', 'Features', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 27),
('storage-expansion-unit', 'flash', 'Flash memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 28),
('storage-expansion-unit', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('home-server', 'memory_gb', 'Memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 4),
('home-server', 'drive_interface', 'Drive interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 46),
('home-server', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('nas-device', 'capacity_variants', 'Capacity variants', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('nas-device', 'file_services', 'File services', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 33),
('nas-device', 'filesystem', 'Filesystem', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 14),
('nas-device', 'ssd_cache', 'SSD cache', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 34),
('nas-device', 'expansion', 'Expansion', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 35),
('external-hdd', 'drive_bays', 'Drive bays', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 1),
('external-hdd', 'host_connection', 'Host connection', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 17),
('external-hdd', 'supported_raid', 'RAID', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 15),
('external-hdd', 'usb_ports', 'Docking', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 23),
('external-hdd', 'network_ports', 'Network', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 7),
('external-hdd', 'capacity_variants', 'Capacity variants', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('storage-expansion-unit', 'capacity_variants', 'Capacity variants', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('storage-expansion-unit', 'usb_ports', 'Docking', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 23),
('storage-expansion-unit', 'network_ports', 'Network', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 7),
('storage-expansion-unit', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('external-hdd', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('home-server', 'form_factor', 'Form factor', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('home-server', 'power_consumption_w', 'Power', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('network-card', 'network_ports', 'Ports', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 7),
('network-card', 'management', 'Management', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 37),
('network-card', 'mac_table', 'MAC table / buffer', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 54),
('network-card', 'power_consumption_w', 'Power', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('network-card', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('network-card', 'operating_temp', 'Operating temperature', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 45),
('network-card', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('network-card', 'poe', 'PoE', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 55),
('network-card', 'jumbo', 'Jumbo frames', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 53),
('network-card', 'bandwidth', 'Bandwidth', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 56),
('storage-expansion-unit', 'drive_interface', 'Drive interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 46),
('nas-device', 'operating_system', 'Operating system', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 13),
('storage-expansion-unit', 'form_factor', 'Form factor', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('nas-device', 'supported_drive_types_detail', 'Supported drive types', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 2),
('nas-device', 'max_memory_gb_detail', 'Maximum memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 5),
('nas-device', 'ecc_memory', 'ECC memory', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 6),
('nas-device', 'max_network_speed_gbps', 'Max built-in network speed', 'Specifications', 'number', NULL, NULL, NULL, TRUE, TRUE, 8),
('nas-device', 'other_ports', 'Other ports', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 11),
('nas-device', 'form_factor', 'Form factor', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('storage-expansion-unit', 'supported_drive_types', 'Supported drive types', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 2),
('storage-expansion-unit', 'weight', 'Weight', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 19),
('storage-expansion-unit', 'power_supply', 'Power supply', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 20),
('storage-expansion-unit', 'raid_management', 'RAID management', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 21),
('storage-expansion-unit', 'power_consumption_w', 'Power', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('nas-hard-drive', 'recording_technology', 'Recording technology', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 39),
('nas-hard-drive', 'capacity_variants', 'Capacity', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('nas-hard-drive', 'workload', 'Workload rating', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 42),
('nas-hard-drive', 'rpm', 'Spindle speed', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 48),
('nas-hard-drive', 'transfer', 'Transfer rate', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 41),
('nas-hard-drive', 'features', 'NAS features', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 27),
('nas-hard-drive', 'rescue', 'Rescue Data Recovery', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 49),
('nas-hard-drive', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('sata-ssd', 'form_factor', 'Form factor / interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('sata-ssd', 'capacity_variants', 'Capacity variants', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('sata-ssd', 'sequential', 'Sequential speed (max, FOB)', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 50),
('sata-ssd', 'random', 'Random IOPS (max)', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 51),
('sata-ssd', 'endurance_tbw', 'Endurance (TBW)', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 52),
('sata-ssd', 'mtbf', 'MTBF', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 43),
('sata-ssd', 'power_consumption_w', 'Power', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('sata-ssd', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('sata-ssd', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('nvme-ssd', 'form_factor', 'Form factor / interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('nvme-ssd', 'capacity_variants', 'Capacity variants', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 32),
('nvme-ssd', 'sequential', 'Sequential speed (sustained)', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 50),
('nvme-ssd', 'endurance_tbw', 'Endurance', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 52),
('nvme-ssd', 'mtbf', 'MTBF', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 43),
('nvme-ssd', 'power_consumption_w', 'Power', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('nvme-ssd', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('nvme-ssd', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('nas-hard-drive', 'drive_interface', 'Interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 46),
('nas-hard-drive', 'mtbf', 'MTBF', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 43),
('sata-ssd', 'features', 'Protection', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 27),
('storage-expansion-unit', 'noise_level_db', 'Noise level', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 22),
('nas-device', 'max_raw_capacity_tb_detail', 'Maximum raw capacity', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 29),
('nas-device', 'noise_level_db_detail', 'Noise level', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 22),
('nas-device', 'thunderbolt', 'Thunderbolt', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 30),
('home-server', 'capacity_tb', 'Max raw capacity', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 57),
('home-server', 'expansion', 'PCIe', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 35),
('home-server', 'filesystem', 'Filesystem / RAID', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 14),
('home-server', 'warranty_years', 'Warranty', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 16),
('nas-device', 'app_support', 'App support', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 31),
('external-hdd', 'drive_interface', 'Interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 46),
('external-hdd', 'encryption', 'Encryption', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 38),
('external-hdd', 'dimensions', 'Dimensions', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 18),
('external-hdd', 'power_consumption_w', 'Power adapter', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 25),
('external-hdd', 'operating_temp', 'Operating temperature', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 45),
('external-hdd', 'usb_hub', 'USB hub', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 47),
('nas-device', 'encryption', 'Encryption', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 38),
('nas-device', 'support_window', 'Planned software support', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 36),
('nas-device', 'management', 'Management', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 37),
('nas-hard-drive', 'form_factor', 'Form factor / interface', 'Specifications', 'text', NULL, NULL, NULL, TRUE, TRUE, 12),
('nas-hard-drive', 'rpm_cache', 'RPM / cache', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 40),
('nas-hard-drive', 'bay_rating', 'Bay rating', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 44),
('nas-hard-drive', 'operating_temp', 'Operating temperature', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 45),
('home-server', 'pcie_slots', 'PCIe', 'Specifications', 'text', NULL, NULL, NULL, TRUE, FALSE, 10),
('home-server', 'supported_drive_types', 'Supported drive types', 'Storage', 'list', NULL, NULL, 'text', TRUE, FALSE, 901),
('home-server', 'max_raw_capacity_tb', 'Maximum raw capacity', 'Storage', 'number', 'TB', NULL, NULL, TRUE, FALSE, 902),
('home-server', 'max_network_speed_gbps', 'Maximum network speed', 'Connectivity', 'number', 'GbE', NULL, NULL, TRUE, FALSE, 904),
('home-server', 'noise_level_db', 'Noise level', 'Hardware', 'number', 'dB', NULL, NULL, TRUE, FALSE, 903);

DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(n.product_type_slug || '.' || n.key || ': existing ' ||
                    d.data_type || ' vs pack ' || n.data_type, '; ')
    INTO v_bad
  FROM nas_defs n
  JOIN public.categories c ON c.slug = 'nas-storage'
  JOIN public.product_types pt
    ON pt.category_id = c.id AND pt.slug = n.product_type_slug
  JOIN public.specification_definitions d
    ON d.product_type_id = pt.id AND d.key = n.key
  WHERE d.data_type <> n.data_type;
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'spec definition type mismatch, stop and decide: %', v_bad;
  END IF;
END $$;

INSERT INTO public.specification_definitions
  (product_type_id, key, label, area, data_type, unit, enum_values,
   list_element_type, is_comparable, is_key_spec, display_order)
SELECT pt.id, n.key, n.label, n.area, n.data_type, n.unit,
       n.enum_values, n.list_element_type, n.is_comparable,
       n.is_key_spec, n.display_order
FROM nas_defs n
JOIN public.categories c ON c.slug = 'nas-storage'
JOIN public.product_types pt
  ON pt.category_id = c.id AND pt.slug = n.product_type_slug
ON CONFLICT (product_type_id, key) DO UPDATE SET
  label = EXCLUDED.label,
  area = EXCLUDED.area,
  unit = EXCLUDED.unit,
  is_comparable = EXCLUDED.is_comparable,
  is_key_spec = EXCLUDED.is_key_spec,
  display_order = EXCLUDED.display_order;
-- data_type is never changed by this pack.

SELECT count(*) AS pack_definitions_present
FROM nas_defs n
JOIN public.categories c ON c.slug = 'nas-storage'
JOIN public.product_types pt
  ON pt.category_id = c.id AND pt.slug = n.product_type_slug
JOIN public.specification_definitions d
  ON d.product_type_id = pt.id AND d.key = n.key;

COMMIT;
