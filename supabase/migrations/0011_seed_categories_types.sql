-- ============================================================================
-- TechBoto migration 0011 — seed categories and product types
-- ============================================================================
-- Purpose:
--   Seed the five launch categories and their product types. No
--   products, no prices, no specification values are seeded here.
-- Creates:
--   * 5 rows in public.categories
--   * 37 rows in public.product_types
-- Depends on:
--   * 0002 (categories, product_types).
-- Notes:
--   * IDs are fixed, explicit UUIDs (not gen_random_uuid()) so that
--     0012 can reference the product types when seeding specification
--     definitions. These UUIDs are stable seed identifiers; they are
--     not secrets.
--   * Slugs match the public routes in ARCHITECTURE.md
--     (/categories/photography, /categories/computer-accessories,
--     /categories/nas-storage, /categories/assistive-technology,
--     /categories/smart-home).
--   * New categories and product types are added by admin after
--     launch; nothing here requires a code change.
--   * The audit triggers from 0008 fire on these inserts (the seed
--     runs as the table owner, so actor_id is NULL). That is expected:
--     the audit log records that the seed happened, without attributing
--     it to a person.
-- Source:
--   DATABASE_SCHEMA.md §2.1, §2.2, §5 (0011 scope); user specification
--   §4 (the five categories and their contents).
-- ============================================================================

INSERT INTO public.categories
  (id, name, slug, short_name, description, icon_key, sort_order, is_active)
VALUES
  ('265500a3-ca06-43d3-863c-d3debd363ada',
   'Photography and Camera Equipment', 'photography', 'Photography',
   'Cameras, lenses and photography equipment — compare specs and check compatibility with your existing kit.',
   'camera', 10, true),
  ('8c722a1c-00e4-4824-a807-211040a47410',
   'Computer Accessories and Connectivity', 'computer-accessories', 'Computer Accessories',
   'USB-C hubs, Thunderbolt docks, chargers, cables, adapters and connectivity accessories.',
   'usb', 20, true),
  ('56914546-8745-458f-8543-bace21f1784f',
   'NAS, Storage and Home Servers', 'nas-storage', 'NAS & Storage',
   'NAS devices, drives, SSDs and home servers — compare bays, interfaces and RAID support.',
   'hard-drive', 30, true),
  ('e59c2835-0cf0-49ff-9f7d-a7f444ef26db',
   'Assistive Technology', 'assistive-technology', 'Assistive Tech',
   'Communication devices, specialist input devices and accessibility equipment.',
   'accessibility', 40, true),
  ('5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart Home Technology', 'smart-home', 'Smart Home',
   'Sensors, switches, hubs and lighting — check protocols, Matter support and ecosystem fit.',
   'home', 50, true);

INSERT INTO public.product_types
  (id, category_id, name, slug, description, sort_order, is_active)
VALUES
  -- Photography and Camera Equipment
  ('77140770-17ce-424b-9106-626708297980', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Digital camera', 'digital-camera', 'Compact and bridge digital cameras.', 10, true),
  ('5c84bd0e-4cf2-413c-afa7-e3b233097e75', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Mirrorless camera', 'mirrorless-camera', 'Interchangeable-lens mirrorless cameras.', 20, true),
  ('227e1334-65d0-47bc-a573-6034963a9b8f', '265500a3-ca06-43d3-863c-d3debd363ada',
   'DSLR camera', 'dslr-camera', 'Digital single-lens reflex cameras.', 30, true),
  ('409518d7-2714-4224-b77d-ec06675b5574', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Camera lens', 'camera-lens', 'Interchangeable lenses for mirrorless and DSLR cameras.', 40, true),
  ('faf913f4-e2e9-4518-9eda-0f906f5d4c0f', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Camera accessory', 'camera-accessory', 'Bags, tripods, grips and other camera accessories.', 50, true),
  ('0bb8a0c0-ffa8-4983-ae62-4d1568c52fda', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Memory card', 'memory-card', 'SD, CFexpress and other camera memory cards.', 60, true),
  ('f19a882f-1480-46dd-bfc0-03e1222aaa28', '265500a3-ca06-43d3-863c-d3debd363ada',
   'Camera battery', 'camera-battery', 'Manufacturer and third-party camera batteries.', 70, true),

  -- Computer Accessories and Connectivity
  ('aec82c6f-1879-4f36-84a1-5602e21f348e', '8c722a1c-00e4-4824-a807-211040a47410',
   'USB-C hub', 'usb-c-hub', 'USB-C hubs and multi-port adapters.', 10, true),
  ('c1592b03-30ba-4adb-938c-5fb5b8ae9dc9', '8c722a1c-00e4-4824-a807-211040a47410',
   'Thunderbolt dock', 'thunderbolt-dock', 'Thunderbolt docking stations.', 20, true),
  ('fbf37f87-a448-4a92-af18-d3142ed13fec', '8c722a1c-00e4-4824-a807-211040a47410',
   'USB hub', 'usb-hub', 'USB-A and USB-C hubs.', 30, true),
  ('8c79d73e-2584-43dc-96a4-2651c65ceaca', '8c722a1c-00e4-4824-a807-211040a47410',
   'Charger', 'charger', 'Wall, GaN and multi-port chargers.', 40, true),
  ('c97b918a-6088-4926-a315-64a41b1b437b', '8c722a1c-00e4-4824-a807-211040a47410',
   'Power bank', 'power-bank', 'Portable batteries and power banks.', 50, true),
  ('5e7ef65b-2b8c-4a68-88e9-9002ebe0863b', '8c722a1c-00e4-4824-a807-211040a47410',
   'Cable', 'cable', 'USB, Thunderbolt, HDMI and other cables.', 60, true),
  ('72a672e6-978e-4539-8f66-bc111f5a25e9', '8c722a1c-00e4-4824-a807-211040a47410',
   'Adapter', 'adapter', 'Port, video and power adapters.', 70, true),
  ('f99006fb-3dc0-46de-a7bb-d0334a5c4c63', '8c722a1c-00e4-4824-a807-211040a47410',
   'KVM switch', 'kvm-switch', 'Keyboard, video and mouse switches.', 80, true),
  ('468252d3-9c55-4c59-9c99-d5bc16711cef', '8c722a1c-00e4-4824-a807-211040a47410',
   'Networking adapter', 'networking-adapter', 'Ethernet, Wi-Fi and other networking adapters.', 90, true),

  -- NAS, Storage and Home Servers
  ('026374a8-585b-48fb-8152-88f101f4afbb', '56914546-8745-458f-8543-bace21f1784f',
   'NAS device', 'nas-device', 'Network-attached storage devices.', 10, true),
  ('0cef8302-2447-4f87-aa02-18152871f68c', '56914546-8745-458f-8543-bace21f1784f',
   'Internal HDD', 'internal-hdd', 'Internal hard disk drives.', 20, true),
  ('194c3575-f021-41c0-ad9f-d673c6908852', '56914546-8745-458f-8543-bace21f1784f',
   'External HDD', 'external-hdd', 'External hard disk drives.', 30, true),
  ('dbfd5f2d-fe34-47d6-b0a7-1eb1c97885fb', '56914546-8745-458f-8543-bace21f1784f',
   'SATA SSD', 'sata-ssd', 'SATA solid-state drives.', 40, true),
  ('afddd830-6b47-44d5-9be5-ee428479dc43', '56914546-8745-458f-8543-bace21f1784f',
   'NVMe SSD', 'nvme-ssd', 'NVMe solid-state drives.', 50, true),
  ('f9a50457-dee3-4f36-ab9f-57bd718445ef', '56914546-8745-458f-8543-bace21f1784f',
   'NAS hard drive', 'nas-hard-drive', 'Hard drives rated for NAS use.', 60, true),
  ('c6ffba2c-2fbc-404f-818a-62c031d16511', '56914546-8745-458f-8543-bace21f1784f',
   'Storage expansion unit', 'storage-expansion-unit', 'Expansion units for NAS devices.', 70, true),
  ('96b83e60-a849-43d5-bd5f-ce0f6972bd25', '56914546-8745-458f-8543-bace21f1784f',
   'Network card', 'network-card', 'Network interface cards for NAS and servers.', 80, true),
  ('896a4ef4-b42c-41b5-b9b1-9ff56466aa8b', '56914546-8745-458f-8543-bace21f1784f',
   'Home server', 'home-server', 'Home servers and mini PCs for storage.', 90, true),
  ('c97360a8-7edd-4755-969d-eca1597354f5', '56914546-8745-458f-8543-bace21f1784f',
   'Backup system', 'backup-system', 'Dedicated backup appliances and systems.', 100, true),

  -- Assistive Technology
  ('e0becaa5-fc20-4fb7-9f9f-67f458523a75', 'e59c2835-0cf0-49ff-9f7d-a7f444ef26db',
   'Assistive communication device', 'assistive-communication-device', 'AAC and communication devices.', 10, true),
  ('efe098d1-53ca-460b-897a-eedc95ff8689', 'e59c2835-0cf0-49ff-9f7d-a7f444ef26db',
   'Specialist input device', 'specialist-input-device', 'Switches, eye trackers and alternative input devices.', 20, true),
  ('c9cec90d-85c2-4ccd-81c8-dd26fb82bd18', 'e59c2835-0cf0-49ff-9f7d-a7f444ef26db',
   'Accessibility equipment', 'accessibility-equipment', 'General accessibility equipment.', 30, true),
  ('e4df0a59-2e38-430a-a4bd-0bffa7cc360e', 'e59c2835-0cf0-49ff-9f7d-a7f444ef26db',
   'Assistive technology accessory', 'assistive-technology-accessory', 'Mounts, cases and accessories for assistive devices.', 40, true),

  -- Smart Home Technology
  ('97c8d618-856a-480b-9126-2ba675cb554b', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart sensor', 'smart-sensor', 'Motion, contact, temperature and other sensors.', 10, true),
  ('195da09d-abcb-4249-9cd0-935a3fe50208', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart switch', 'smart-switch', 'Smart switches, dimmers and plugs.', 20, true),
  ('ce5a93df-6066-414e-a2c1-5d9ae3eba993', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart hub', 'smart-hub', 'Smart home hubs and controllers.', 30, true),
  ('bd5b5983-d89b-4277-b776-537c8480b862', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart controller', 'smart-controller', 'Remotes and scene controllers.', 40, true),
  ('8b807819-b74a-4702-851a-197be7450489', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart lighting', 'smart-lighting', 'Smart bulbs, strips and luminaires.', 50, true),
  ('c14ef754-8dc8-4be9-b481-9b84d90e0785', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Home automation device', 'home-automation-device', 'Automation controllers and bridges.', 60, true),
  ('dcb48675-e2cf-4aa5-8cac-63e8b7e2782e', '5ff12626-4a18-4e04-b8a8-7c03d243745c',
   'Smart security accessory', 'smart-security-accessory', 'Smart locks, cameras and security sensors.', 70, true);
