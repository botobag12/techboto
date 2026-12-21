-- Verification: products phase batch 18 (Hager, Theben, Steinel, DoorBird, Mysa).
-- Expect basic-approved rows: hager 17, theben 17, steinel 17, doorbird 17, mysa 4
-- (including detailed flagship rows, which are the pre-existing seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('hager', 'theben', 'steinel', 'doorbird', 'mysa') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
