-- Verification: products phase batch 12 (Yeelight, Imou, ADT, Abode, Cove).
-- Expect basic-approved rows: yeelight 15, imou 15, adt 17, abode 17, cove 15
-- (including detailed flagship rows and ADT's pre-existing seed sensor; honest totals, no variant padding).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('yeelight','imou','adt','abode','cove') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
