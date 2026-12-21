-- Verification: products phase batch 20 (Tedee, Glue, igloohome, Ultraloq, Lockly).
-- Expect basic-approved rows: tedee 12, glue 2, igloohome 18, ultraloq 15, lockly 15
-- (including detailed flagship rows and pre-existing seed rows; honest totals, Glue/Tedee shortfalls).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('tedee', 'glue', 'igloohome', 'ultraloq', 'lockly') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
