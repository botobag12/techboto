-- ============================================================================
-- TechBoto NAS SQL pack — 09 archive legacy NAS extras
-- Site key / category slug: 'nas-storage' (one database, one admin;
-- Smart Home rows are untouched by this pack).
-- Catalogue: 20 brands / 225 products.
-- Manifest hash: fb5d376fcc0c7a7a0288f04078ef26e60a303230704e4a742919d2d31c02a7cb
-- Run files in exact order (see README.md). If any statement errors,
-- STOP: do not run the next file; report the exact error.
-- ============================================================================

-- Archive only the four confirmed legacy rows outside the catalogue:
-- two Buffalo duplicates superseded by terastation slugs and two
-- ZimaCube rows superseded by the Zima catalogue entries. Nothing is
-- deleted; specs, sources, media and history remain for audit.
BEGIN;

DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count
  FROM public.products p
  JOIN public.categories c ON c.id = p.category_id
  WHERE c.slug = 'nas-storage'
    AND p.slug IN (
      'buffalo-ts5420dn',
      'buffalo-ts5820dn',
      'zimacube-2-standard',
      'zimacube-2-pro'
    );
  IF v_count <> 4 THEN
    RAISE EXCEPTION 'expected exactly 4 legacy NAS extras, found %. Stop.', v_count;
  END IF;
END $$;

UPDATE public.products p
SET status = 'archived'
FROM public.categories c
WHERE c.id = p.category_id
  AND c.slug = 'nas-storage'
  AND p.slug IN (
    'buffalo-ts5420dn',
    'buffalo-ts5820dn',
    'zimacube-2-standard',
    'zimacube-2-pro'
  );

-- ZimaCube was the legacy brand identity; the catalogue brand is Zima.
UPDATE public.brands
SET is_active = FALSE
WHERE slug = 'zimacube';

SELECT
  count(*) FILTER (WHERE p.status = 'published') AS published_products,
  count(DISTINCT p.brand_id) FILTER (WHERE p.status = 'published')
    AS published_brands,
  count(*) FILTER (WHERE p.status = 'archived') AS archived_products
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE c.slug = 'nas-storage';

COMMIT;
