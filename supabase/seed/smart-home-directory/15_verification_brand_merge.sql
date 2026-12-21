-- Verification: why /brands showed 92 not 100 (2026-12-21).
-- Detailed universe = catalogue brands with published smart-home
-- products UNION Sanity brandProfiles (72, checked in Studio/API)
-- = 100. Basic brand listings (71) are the same slugs as Sanity
-- profiles, so deduped visible = 100 detailed + 0 basic-only.
-- Old listing merged catalogue+basic only: 29 + 63 = 92.
select
  (select count(distinct p.brand_id) from public.products p
     join public.categories c on c.id=p.category_id
    where c.slug='smart-home' and p.status='published') as catalogue_brands,
  (select count(*) from public.directory_basic_listings
    where entity_type='brand' and status='basic-approved') as basic_brands,
  (select count(*) from public.directory_basic_listings
    where entity_type='product' and status='basic-approved') as basic_products,
  (select count(*) from public.brands where is_active) as active_brand_rows;
-- Expect after batches 1-6: catalogue 29, basic brands 71, basic products 142.
-- Sanity brandProfile count (72) is verified via the directory API, not SQL.
