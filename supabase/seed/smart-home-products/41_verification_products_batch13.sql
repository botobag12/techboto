-- Verification: products phase batch 13 (Kangaroo, Frontpoint, Scout Alarm, Deep Sentinel, Ooma).
-- Expect basic-approved rows: kangaroo 8, frontpoint 18, scout-alarm 12, deep-sentinel 11, ooma 12
-- (including each brand's 2 detailed flagship rows; honest totals, no variant padding).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('kangaroo','frontpoint','scout-alarm','deep-sentinel','ooma') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
