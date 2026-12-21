-- Verification: products phase batch 11 (GE Cync, Chamberlain, SimpliSafe, Rachio, Moen).
-- Expect basic-approved rows: ge-cync 20, chamberlain 15, simplisafe 17, rachio 6, moen 8
-- (including each brand's 2 detailed flagship rows; honest shortfalls Rachio/Moen not padded).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('ge-cync','chamberlain','simplisafe','rachio','moen') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
