-- Verification: products phase batch 15 (FIBARO, Aeotec, Zooz, Twinkly, Sengled).
-- Expect basic-approved rows: fibaro 17, aeotec 17, zooz 17, twinkly 17, sengled 17
-- (including detailed flagship rows and pre-existing seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('fibaro', 'aeotec', 'zooz', 'twinkly', 'sengled') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
