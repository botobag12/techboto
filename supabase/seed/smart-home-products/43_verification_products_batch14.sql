-- Verification: products phase batch 14 (Notion, YoLink, Inovelli, Feit Electric, WiZ).
-- Expect basic-approved rows: notion 3, yolink 17, inovelli 13, feit-electric 18, wiz 17
-- (including detailed flagship rows and pre-existing YoLink/Feit/WiZ seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('notion','yolink','inovelli','feit-electric','wiz') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
