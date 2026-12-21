-- ============================================================================
-- Verification for 01_basic_listings_batch1.sql — read-only, run after it.
-- Expected after batch 1: 30 staging candidates (10 brand + 20 product,
-- all basic-approved), 30 approved basic listings (10 brand + 20
-- product, all is_indexable = false, approved_by set), coverage rows
-- for every one of the 29 brands that exists in public.brands.
-- ============================================================================

-- Staging candidates by entity/status
select entity_type, status, count(*) as candidates
from public.directory_staging_candidates
group by entity_type, status
order by entity_type, status;

-- Approved basic listings by entity (what /brands + /products show)
select entity_type, count(*) as approved_basic_listings,
       bool_and(is_indexable = false) as all_noindex,
       bool_and(approved_by is not null and approved_at is not null)
         as all_have_approver
from public.directory_basic_listings
where status = 'basic-approved'
group by entity_type
order by entity_type;

-- The listings themselves, with their public basic-detail path
select entity_type, slug, name, brand_name,
       case entity_type
         when 'brand' then '/brands/basic/' || slug
         else '/products/basic/' || slug
       end as basic_detail_path,
       approved_by, approved_at
from public.directory_basic_listings
where status = 'basic-approved'
order by entity_type, name;

-- Any basic listing whose slug already has a detailed catalogue entry
-- (these are de-duplicated out of the listing UI automatically; a row
-- here means it is ready to graduate, not that anything is broken)
select 'brand' as entity_type, bl.slug
from public.directory_basic_listings bl
join public.brands b on b.slug = bl.slug and b.is_active
where bl.entity_type = 'brand' and bl.status = 'basic-approved'
union all
select 'product', bl.slug
from public.directory_basic_listings bl
join public.products p on p.slug = bl.slug and p.status = 'published'
where bl.entity_type = 'product' and bl.status = 'basic-approved';

-- Internal coverage (never public): audited vs approximate estimates
select brand_slug, brand_name, completeness_status,
       expected_current_models, published_models, draft_models,
       published_coverage_pct
from public.brand_coverage_summary
order by brand_name;

-- Duplicate identity keys / slugs must return zero rows
select identity_key, count(*) from public.directory_staging_candidates
group by identity_key having count(*) > 1;
select entity_type, slug, count(*) from public.directory_basic_listings
group by entity_type, slug having count(*) > 1;
