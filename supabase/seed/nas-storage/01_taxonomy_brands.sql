-- ============================================================================
-- TechBoto NAS SQL pack — 01 taxonomy + brands
-- Site key / category slug: 'nas-storage' (one database, one admin;
-- Smart Home rows are untouched by this pack).
-- Catalogue: 20 brands / 225 products.
-- Manifest hash: fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb
-- Run files in exact order (see README.md). If any statement errors,
-- STOP: do not run the next file; report the exact error.
-- ============================================================================

BEGIN;

-- Guard: a catalogue brand slug with a different existing name is a
-- human decision (shared identity), never a silent rename.
DO $$
DECLARE v_bad text;
BEGIN
  SELECT string_agg(e.slug || ': catalogue "' || e.name ||
                    '" vs existing "' || b.name || '"', '; ')
    INTO v_bad
  FROM (VALUES
    ('aoostar', 'AOOSTAR'),
    ('asustor', 'ASUSTOR'),
    ('beelink', 'Beelink'),
    ('buffalo', 'Buffalo'),
    ('gmktec', 'GMKtec'),
    ('lacie', 'LaCie'),
    ('minisforum', 'MINISFORUM'),
    ('netgear', 'NETGEAR'),
    ('orico', 'ORICO'),
    ('owc', 'OWC'),
    ('qnap', 'QNAP'),
    ('sabrent', 'Sabrent'),
    ('seagate', 'Seagate'),
    ('synology', 'Synology'),
    ('terramaster', 'TerraMaster'),
    ('truenas', 'TrueNAS'),
    ('ugreen', 'UGREEN'),
    ('western-digital', 'Western Digital'),
    ('yottamaster', 'Yottamaster'),
    ('zima', 'Zima')
  ) AS e(slug, name)
  JOIN public.brands b ON b.slug = e.slug
  WHERE lower(b.name) <> lower(e.name);
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'brand name mismatch, stop and decide: %', v_bad;
  END IF;
END $$;

INSERT INTO public.categories
  (name, slug, short_name, description, icon_key, sort_order, is_active, site_key)
VALUES ('NAS, Storage and Home Servers',
        'nas-storage', 'NAS & Storage',
        'NAS devices, drives, SSDs and home servers — compare bays, interfaces and RAID support.', 'hard-drive',
        60, TRUE, 'nas-storage')
ON CONFLICT (slug) DO UPDATE
  SET is_active = TRUE, site_key = EXCLUDED.site_key;

CREATE TEMP TABLE nas_types (name text, slug text, description text,
  sort_order integer) ON COMMIT DROP;
INSERT INTO nas_types VALUES
('NAS devices', 'nas-device', 'Home, business and all-flash network-attached storage', 10),
('Home servers', 'home-server', 'Mini PCs and servers for Docker, VMs and media', 20),
('DAS & expansion', 'storage-expansion-unit', 'Direct-attached storage and NAS expansion units', 30),
('NAS hard drives', 'nas-hard-drive', 'CMR drives built for RAID and always-on use', 40),
('Internal hard drives', 'internal-hdd', 'SATA and SAS drives for storage systems', 50),
('SATA SSDs', 'sata-ssd', '2.5-inch solid-state storage', 60),
('NVMe SSDs & cache', 'nvme-ssd', 'M.2 storage, cache and all-flash pools', 70),
('External storage', 'external-hdd', 'Portable and desktop backup drives', 80),
('Network cards & switches', 'network-card', '2.5GbE, 10GbE and faster storage networking', 90),
('Backup systems', 'backup-system', 'Backup appliances and surveillance storage', 100);

INSERT INTO public.product_types
  (category_id, name, slug, description, sort_order, is_active, site_key)
SELECT c.id, t.name, t.slug, t.description, t.sort_order, TRUE, 'nas-storage'
FROM nas_types t
JOIN public.categories c ON c.slug = 'nas-storage'
ON CONFLICT (category_id, slug) DO UPDATE
  SET is_active = TRUE, site_key = EXCLUDED.site_key;

CREATE TEMP TABLE nas_brands (id uuid, name text, slug text,
  description text, website_url text, country_of_origin text)
  ON COMMIT DROP;
INSERT INTO nas_brands VALUES
('e0f4fe50-c778-563d-9705-bfbb4fa6f981', 'AOOSTAR', 'aoostar', 'AOOSTAR builds mini PCs and home-server NAS hardware, represented here by the 11-bay WTR MAX with six SATA bays, five NVMe slots and dual 10GbE plus dual 2.5GbE networking. It is enthusiast hardware: software RAID only, bring your own NAS operating system, and specification details such as the RAM ceiling must be verified against AOOSTAR''s own pages and Q&A before buying.', 'https://aoostar.com', NULL),
('4ce6f335-3145-5061-9399-de676cf64070', 'ASUSTOR', 'asustor', 'ASUSTOR, a subsidiary of ASUS, is a Taiwanese manufacturer of network-attached storage devices represented here by home, creator and business NAS models including all-flash FS systems. The range emphasises value hardware, fast networking on newer models and ADM software with Docker support, balanced against a smaller app ecosystem than Synology and QNAP.', 'https://www.asustor.com', 'TW'),
('026ec4c2-6fa4-564f-acaf-72b861fac941', 'Beelink', 'beelink', 'Beelink is a mini PC manufacturer whose ME series applies that expertise to home storage: the all-flash ME mini cube and the modular ME Pro hybrid NAS. Models ship with Windows rather than a NAS operating system, CPU-board options change the specification, and regional availability can be pre-order based, so the exact configuration must be checked before ordering.', 'https://www.bee-link.com', NULL),
('39e68593-e4af-5ce7-ac8d-f37075c6a52e', 'Buffalo', 'buffalo', 'Buffalo is a Japanese manufacturer of populated, pre-configured NAS appliances: LinkStation models for the home and TeraStation systems for SMB and enterprise use. Drives are included with RAID pre-configured and replacement drives follow Buffalo''s OP-series route. The operating system is closed, with no root access, third-party apps, Docker or VM hosting, so these are simple file-storage appliances rather than app servers.', 'https://buffaloamericas.com', 'JP'),
('d5ede84a-fdfa-519e-a4fb-57bdae9c3ee4', 'GMKtec', 'gmktec', 'GMKtec is a mini PC brand represented here by the NucBox G9 four-NVMe NAS mini PC and the dual-LAN NucBox G11 Plus. Neither includes a vendor NAS operating system or vendor RAID, and we say so plainly: they are flexible homelab hardware for users who install and manage their own storage software.', 'https://www.gmktec.com', NULL),
('5e8cf1de-c03e-54de-bdbf-b8f1231457ee', 'LaCie', 'lacie', 'LaCie, Seagate''s creative-professional brand, sells populated desktop storage: the 8big Pro5 Thunderbolt 5 RAID array, 2big Dock and 2big RAID dual-disk models, 1big Dock variants and the d2 Professional single drive. Drives are included, there are no empty enclosures or Ethernet models in this range, and current stock must be confirmed on Seagate''s regional pages.', 'https://www.seagate.com/products/creative-pro/', NULL),
('24c63713-e8f0-5117-9ab3-f48310c8b4e5', 'MINISFORUM', 'minisforum', 'MINISFORUM builds mini PCs and the N5 AI NAS family: N5 Air, N5 Pro with ECC support, the flagship N5 MAX and the fanless all-flash AI NAS S5-304. The range emphasises high-performance AMD and Intel processors, multi-gigabit networking and MinisCloud OS with Windows and Linux options, aimed at self-hosters and small teams rather than sealed-appliance buyers.', 'https://store.minisforum.com', NULL),
('bf0ab229-4ff8-50bd-8a55-584c45ee7d9f', 'NETGEAR', 'netgear', 'NETGEAR is a networking manufacturer represented here by multi-gigabit and 10GbE switches for NAS networking only. NETGEAR has no current NAS in this catalogue: ReadyNAS and ReadyDATA storage is officially end-of-life, so its role is the switch that lets NAS devices and workstations use their fast network ports.', 'https://www.netgear.com', NULL),
('bdb37281-d942-5aa7-97af-c2568cca3654', 'ORICO', 'orico', 'ORICO makes value storage hardware across two families in this catalogue: MetaHome, MetaBox, MetaCube and CyberData NAS models running CyberData OS or Weline OS, and a wide multi-bay DAS enclosure range in the 97, 98 Pro and 99 series plus all-flash models. Exact RAID modes are recorded only where ORICO states them in specification text, never copied from retailers.', 'https://www.orico.cc', NULL),
('95a3ecfb-b086-5120-99ec-822350d26d83', 'OWC', 'owc', 'OWC (Other World Computing) makes professional direct-attached storage: ThunderBay and ThunderBlade RAID enclosures, Express NVMe enclosures, Mercury Elite Pro USB arrays, docks and drive docks. RAID is usually software via OWC SoftRAID, with the Mercury Elite Pro Dual as the hardware-RAID exception. These are workstation storage tools, not network NAS appliances.', 'https://www.owc.com', NULL),
('a0126044-1292-588d-aa4d-181a79a4a2a3', 'QNAP', 'qnap', 'QNAP is a Taiwanese manufacturer of network-attached storage, networking and surveillance products, represented here by QTS and QuTS hero NAS models, all-flash TBS systems and TR/TL expansion enclosures. The range emphasises hardware choice, expansion slots, fast networking and virtualisation, balanced against a more complex software experience than Synology''s.', 'https://www.qnap.com', 'TW'),
('8ef109cf-bda2-5107-8c67-e51a28e4c1a9', 'Sabrent', 'sabrent', 'Sabrent makes storage accessories and enclosures, represented here by the EC-T3DN dual-NVMe Thunderbolt 3 enclosure. Only models verified on sabrent.com are included; wider dock lines that are only marketplace-verified are deferred rather than padded into the catalogue.', 'https://sabrent.com', NULL),
('47f0dd2b-76e1-5bac-b27c-f1195b2fcf20', 'Seagate', 'seagate', 'Seagate''s range here covers IronWolf CMR NAS hard drives and IronWolf SATA and NVMe SSDs for NAS cache, tiered and all-flash roles. No current Seagate NAS enclosure is included in this batch; drive compatibility remains subject to each NAS vendor''s list. IronWolf Pro models add enterprise-class workload ratings for heavier arrays.', 'https://www.seagate.com', NULL),
('a169a3ad-51da-5fd4-a6e4-b92ba8f12c24', 'Synology', 'synology', 'Synology is a Taiwanese manufacturer of network-attached storage devices and data-management software, represented here by DiskStation, RackStation and FlashStation NAS models plus DX expansion units. Its DiskStation Manager software, app ecosystem and long support reputation make it the default recommendation for many homes and small businesses, balanced against premium pricing and drive-compatibility policies that must be checked per model.', 'https://www.synology.com', 'TW'),
('68a02fc0-25c0-5a78-818d-a9e3fc30fe16', 'TerraMaster', 'terramaster', 'TerraMaster is a Chinese manufacturer of network-attached storage and direct-attached storage devices, represented here by home and business NAS models, all-flash systems and DAS enclosures. The range emphasises aggressive hardware value, fast networking and flexible operating-system choices on x86 models, balanced against TOS software polish and support depth versus Synology and QNAP.', 'https://www.terra-master.com', 'CN'),
('57e33645-38c0-5c62-afe2-ca18800d17b0', 'TrueNAS', 'truenas', 'TrueNAS (iXsystems) builds OpenZFS home-server and NAS appliances, represented here by the Mini X, Mini X+ and Mini R with ECC memory, hot-swap SATA bays, Docker apps and KVM virtual machines. Cache is SATA SSD L2ARC/SLOG and no NVMe bay is evidenced on the Mini range, so these suit users who value ZFS data integrity and open software over app-store polish.', 'https://www.truenas.com', 'US'),
('1fe61b98-a7e4-599c-b065-dbdbdb590e98', 'UGREEN', 'ugreen', 'UGREEN is a Chinese manufacturer of consumer electronics and network-attached storage devices, represented here by its NASync home and creator NAS range. The models emphasise modern hardware, fast networking and a clean app experience for home users, balanced against a younger NAS software ecosystem and support track record than Synology and QNAP.', 'https://www.ugreen.com', 'CN'),
('2382ee89-ece2-5103-96fe-e2aa27d92eae', 'Western Digital', 'western-digital', 'Western Digital''s storage range here spans My Cloud home enclosures, CMR WD Red Plus and Red Pro NAS hard drives, and My Book desktop USB storage. Plain WD Red is SMR and must not be treated as equivalent to Red Plus or Red Pro for RAID. My Cloud enclosures are ageing, with planned software support to December 2027 for My Cloud Home models, so drive purchases and enclosure purchases need different thinking.', 'https://www.westerndigital.com', NULL),
('deee1200-1376-5bf5-81a4-8b73728d86b9', 'Yottamaster', 'yottamaster', 'Yottamaster makes value direct-attached enclosures in its Defender and Y-Focus ranges: 4-bay and 5-bay USB 3.0 and USB-C models, RAID and non-RAID variants, including daisy-chain USB-C versions. Official copy contains internal errors on some models, so capacities and RAID modes must be verified in the official manual and unverified fields stay blank.', 'https://yottamaster.com', NULL),
('45c64d83-a7b7-5603-ac8c-877bffeeafbb', 'Zima', 'zima', 'Zima (IceWhale) builds home-server hardware and ZimaOS software: the ZimaCube 2 multi-bay NAS, the fanless ZimaBoard 2 single-board server and the entry ZimaBoard SE. The range suits homelab users who want x86 flexibility, Docker apps and virtual machines with open operating-system choices, and who accept managing their own drives, RAID and backups.', 'https://www.zimaspace.com', NULL);

-- Shared-brand safe: existing profile fields are preserved
-- (COALESCE), only blanks are filled. No brand is renamed.
INSERT INTO public.brands
  (id, name, slug, description, website_url, country_of_origin, is_active)
SELECT id, name, slug, description, website_url, country_of_origin, TRUE
FROM nas_brands
ON CONFLICT (slug) DO UPDATE SET
  description = COALESCE(public.brands.description, EXCLUDED.description),
  website_url = COALESCE(public.brands.website_url, EXCLUDED.website_url),
  country_of_origin = COALESCE(public.brands.country_of_origin,
                                EXCLUDED.country_of_origin),
  is_active = TRUE;

SELECT (SELECT count(*) FROM public.product_types pt
        JOIN public.categories c ON c.id = pt.category_id
        WHERE c.slug = 'nas-storage') AS nas_product_types,
       (SELECT count(*) FROM public.brands
        WHERE slug IN (SELECT slug FROM nas_brands)) AS catalogue_brands_present;

COMMIT;
