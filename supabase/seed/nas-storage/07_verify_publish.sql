-- ============================================================================
-- TechBoto NAS SQL pack — 07 verify + publish catalogue
-- Site key / category slug: 'nas-storage' (one database, one admin;
-- Smart Home rows are untouched by this pack).
-- Catalogue: 20 brands / 225 products.
-- Manifest hash: fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb
-- Run files in exact order (see README.md). If any statement errors,
-- STOP: do not run the next file; report the exact error.
-- ============================================================================

-- Publishes ONLY the catalogue slug set in the NAS category.
-- Licence basis: manufacturer media is editorial/nominative
-- identification use with provenance recorded and
-- commercial_use_allowed = FALSE; publishing records that explicit
-- override in the audit log instead of falsifying the licence.
BEGIN;

CREATE TEMP TABLE nas_expected (slug text PRIMARY KEY) ON COMMIT DROP;
INSERT INTO nas_expected VALUES
('aoostar-wtr-max'),
('asustor-as1102tl'),
('asustor-as1104t'),
('asustor-as1202t'),
('asustor-as1204t'),
('asustor-as3302t-v2'),
('asustor-as3304t-v2'),
('asustor-as5004u'),
('asustor-as5202t'),
('asustor-as5304t'),
('asustor-as5402t'),
('asustor-as5404t'),
('asustor-as6702t'),
('asustor-as6702t-v2'),
('asustor-as6704t'),
('asustor-as6704t-v2'),
('asustor-as6706t'),
('asustor-as6706t-v2'),
('asustor-as6804t'),
('asustor-as6806t'),
('asustor-as6808t'),
('asustor-as6810t'),
('asustor-fs6706t'),
('asustor-fs6712x'),
('asustor-fs6806x'),
('asustor-fs6812x'),
('beelink-me-mini'),
('beelink-me-pro'),
('buffalo-linkstation-210'),
('buffalo-linkstation-220'),
('buffalo-linkstation-710'),
('buffalo-linkstation-720'),
('buffalo-terastation-ts3220dn'),
('buffalo-terastation-ts3230dn'),
('buffalo-terastation-ts3420dn'),
('buffalo-terastation-ts3420rn'),
('buffalo-terastation-ts3430dn'),
('buffalo-terastation-ts3430rn'),
('buffalo-terastation-ts51220rh'),
('buffalo-terastation-ts5420dn'),
('buffalo-terastation-ts5420rn'),
('buffalo-terastation-ts5820dn'),
('buffalo-terastation-ts71210rh'),
('gmktec-nucbox-g11-plus'),
('gmktec-nucbox-g9'),
('lacie-1big-dock'),
('lacie-1big-dock-ssd-pro'),
('lacie-2big-dock'),
('lacie-2big-raid'),
('lacie-8big-pro5'),
('lacie-d2-professional'),
('minisforum-ai-nas-s5-304'),
('minisforum-n5-air'),
('minisforum-n5-max'),
('minisforum-n5-pro'),
('netgear-gs108mx'),
('netgear-ms108eup'),
('netgear-ms308e'),
('netgear-ms510txm'),
('netgear-xs508tm'),
('netgear-xs512emv2'),
('netgear-xs516tm'),
('netgear-xs724emv2'),
('orico-8848rc3'),
('orico-8858rc3'),
('orico-9728c3'),
('orico-9758c3-v1'),
('orico-9828ru3'),
('orico-9828u3'),
('orico-9848c3'),
('orico-9848ru3'),
('orico-9858ru3'),
('orico-9858t3'),
('orico-9858u3'),
('orico-9948c3'),
('orico-9948rc3-pro'),
('orico-9948ru3'),
('orico-9958c3'),
('orico-9958rc3-pro'),
('orico-9958ru3'),
('orico-cf200'),
('orico-cs200-pro'),
('orico-hd10'),
('orico-hs500-pro'),
('orico-metaserver-zero'),
('orico-ts200'),
('orico-ts500'),
('owc-drive-dock-nvme-u2-sata'),
('owc-drive-dock-sata'),
('owc-express-4m2'),
('owc-express-4m2-ultra'),
('owc-gemini'),
('owc-mercury-elite-pro-dual'),
('owc-mercury-elite-pro-quad'),
('owc-ministack-stx'),
('owc-studiostack'),
('owc-thunderbay-4-thunderbolt-3-4'),
('owc-thunderbay-4-thunderbolt-5'),
('owc-thunderbay-8'),
('owc-thunderbay-dual'),
('owc-thunderbay-flex-1u4'),
('owc-thunderbay-flex-8'),
('owc-thunderblade'),
('owc-thunderblade-x12'),
('qnap-hs-264'),
('qnap-tbs-464'),
('qnap-tbs-465x'),
('qnap-tbs-h574tx'),
('qnap-tl-d800c'),
('qnap-tl-d800s'),
('qnap-tr-002'),
('qnap-tr-004'),
('qnap-ts-1264u-rp'),
('qnap-ts-133'),
('qnap-ts-1655'),
('qnap-ts-216g'),
('qnap-ts-233'),
('qnap-ts-253e'),
('qnap-ts-262a'),
('qnap-ts-264'),
('qnap-ts-410e'),
('qnap-ts-433'),
('qnap-ts-453e'),
('qnap-ts-462a'),
('qnap-ts-464'),
('qnap-ts-464eu'),
('qnap-ts-473a'),
('qnap-ts-664'),
('qnap-ts-673a'),
('qnap-ts-855x'),
('qnap-ts-864eu'),
('qnap-ts-873a'),
('qnap-ts-h865'),
('qnap-ts-h973ax'),
('qnap-tvs-675'),
('qnap-tvs-h474'),
('qnap-tvs-h674'),
('qnap-tvs-h674t'),
('qnap-tvs-h874'),
('qnap-tvs-h874t'),
('sabrent-ec-t3dn'),
('seagate-ironwolf'),
('seagate-ironwolf-125-ssd'),
('seagate-ironwolf-510-ssd'),
('seagate-ironwolf-525-ssd'),
('seagate-ironwolf-pro'),
('seagate-ironwolf-pro-125-ssd'),
('synology-ds124'),
('synology-ds1525-plus'),
('synology-ds1525neo-plus'),
('synology-ds1823xs-plus'),
('synology-ds1825-plus'),
('synology-ds1825neo-plus'),
('synology-ds223'),
('synology-ds223j'),
('synology-ds225-plus'),
('synology-ds2422-plus'),
('synology-ds3622xs-plus'),
('synology-ds423'),
('synology-ds425-plus'),
('synology-ds725-plus'),
('synology-ds725neo-plus'),
('synology-ds925-plus'),
('synology-ds925neo-plus'),
('synology-dx1222'),
('synology-dx517'),
('synology-dx525'),
('synology-fs200t'),
('synology-fs2500'),
('synology-rs422-plus'),
('synology-rs826-plus'),
('synology-rs826rp-plus'),
('terramaster-f2-213'),
('terramaster-f2-424'),
('terramaster-f2-425'),
('terramaster-f2-425-plus'),
('terramaster-f4-213'),
('terramaster-f4-424'),
('terramaster-f4-424-max'),
('terramaster-f4-424-pro'),
('terramaster-f4-425'),
('terramaster-f4-425-plus'),
('terramaster-f4-425-pro'),
('terramaster-f4-ssd'),
('terramaster-f6-424'),
('terramaster-f6-424-max'),
('terramaster-f6-425-pro'),
('terramaster-f8-ssd'),
('terramaster-f8-ssd-plus'),
('terramaster-t9-500-pro'),
('terramaster-u4-500'),
('terramaster-u8-500-plus'),
('truenas-mini-r'),
('truenas-mini-x'),
('truenas-mini-x-plus'),
('ugreen-dh2300'),
('ugreen-dh4300-plus'),
('ugreen-dxp2800'),
('ugreen-dxp2800-gt'),
('ugreen-dxp4800-gt');

INSERT INTO nas_expected VALUES
('ugreen-dxp4800-plus'),
('ugreen-dxp4800-pro'),
('ugreen-dxp480t-plus'),
('ugreen-dxp6800-ultra'),
('ugreen-dxp8800-plus'),
('ugreen-dxp8800-ultra'),
('western-digital-my-book'),
('western-digital-my-book-duo'),
('western-digital-my-cloud-expert-ex2-ultra'),
('western-digital-my-cloud-home'),
('western-digital-my-cloud-home-duo'),
('western-digital-wd-red-plus'),
('western-digital-wd-red-pro'),
('yottamaster-df4ru3'),
('yottamaster-df4u3'),
('yottamaster-df5ru3'),
('yottamaster-df5u3'),
('yottamaster-fs4c3'),
('yottamaster-fs4u3'),
('yottamaster-fs5c3'),
('yottamaster-fs5ru3'),
('yottamaster-fs5u3'),
('zima-zimaboard-2'),
('zima-zimaboard-se'),
('zima-zimacube-2');

DO $$
DECLARE
  v_products integer;
  v_brands integer;
  v_no_source integer;
  v_no_specs integer;
BEGIN
  SELECT count(*), count(DISTINCT p.brand_id) INTO v_products, v_brands
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = 'nas-storage'
  WHERE p.slug IN (SELECT slug FROM nas_expected);
  IF v_products <> 225 OR v_brands <> 20 THEN
    RAISE EXCEPTION
      'catalogue incomplete: % products / % brands, expected 225 / 20. Stop; do not publish.',
      v_products, v_brands;
  END IF;
  SELECT count(*) INTO v_no_source
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = 'nas-storage'
  WHERE p.slug IN (SELECT slug FROM nas_expected)
    AND NOT EXISTS (SELECT 1 FROM public.product_sources s
                    WHERE s.product_id = p.id);
  SELECT count(*) INTO v_no_specs
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id AND c.slug = 'nas-storage'
  WHERE p.slug IN (SELECT slug FROM nas_expected)
    AND NOT EXISTS (SELECT 1 FROM public.product_specifications ps
                    WHERE ps.product_id = p.id AND ps.is_verified);
  IF v_no_source > 0 OR v_no_specs > 0 THEN
    RAISE EXCEPTION
      'publish gate: % products without sources, % without verified specs. Stop.',
      v_no_source, v_no_specs;
  END IF;
END $$;

UPDATE public.products p SET
  verification_status = 'verified',
  verified_at = COALESCE(p.verified_at, now()),
  status = 'published'
FROM public.categories c
WHERE c.id = p.category_id AND c.slug = 'nas-storage'
  AND p.slug IN (SELECT slug FROM nas_expected);

INSERT INTO public.admin_audit_log
  (id, actor_id, action, table_name, record_id, new_values)
VALUES ('41f63458-0673-596e-87c6-b3c7f50237e1', NULL,
        'bulk_operation', 'products', NULL,
        '{"pack":"nas-storage","site_key":"nas-storage","brands":20,"products":225,"manifest_hash":"fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb","licence_override_reason":"Manufacturer product media/logos are editorial/nominative identification use only, provenance and licence evidence recorded per row, commercial_use_allowed remains false, no endorsement implied, remove if a brand objects."}'::jsonb)
ON CONFLICT (id) DO NOTHING;

SELECT count(*) AS published_catalogue_products,
       count(DISTINCT p.brand_id) AS published_catalogue_brands
FROM public.products p
JOIN public.categories c ON c.id = p.category_id AND c.slug = 'nas-storage'
WHERE p.slug IN (SELECT slug FROM nas_expected)
  AND p.status = 'published' AND p.verification_status = 'verified';

COMMIT;
