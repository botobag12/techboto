-- Verification for 03_basic_listings_batch2.sql — read-only, run after it.
-- Expected after batches 1+2: 90 staging candidates basic-approved
-- (30 brand + 60 product), 90 approved basic listings, all noindex,
-- all with approver recorded. Duplicate checks return zero rows.
select entity_type, status, count(*) as candidates
from public.directory_staging_candidates
where source_id like 'manual-tier%-seed-2026-12-21'
group by entity_type, status
order by entity_type, status;

select entity_type, count(*) as approved_basic_listings,
       bool_and(is_indexable = false) as all_noindex,
       bool_and(approved_by is not null and approved_at is not null)
         as all_have_approver
from public.directory_basic_listings
where status = 'basic-approved'
group by entity_type
order by entity_type;

-- Batch-2 brands visible as basic listings (filter check: UK/US/intl)
select slug, name, countries, ecosystems
from public.directory_basic_listings
where entity_type = 'brand' and status = 'basic-approved'
order by name;

select identity_key, count(*) from public.directory_staging_candidates
group by identity_key having count(*) > 1;
select entity_type, slug, count(*) from public.directory_basic_listings
group by entity_type, slug having count(*) > 1;
