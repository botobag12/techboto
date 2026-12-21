-- Verification: products phase batch 19 (Flair, Keen Home, Sensibo, Ambi Climate, Bold).
-- Expect basic-approved rows: flair 8, keen-home 7, sensibo 7, ambi-climate 3, bold 4
-- (including detailed flagship rows and pre-existing seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('flair', 'keen-home', 'sensibo', 'ambi-climate', 'bold') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
