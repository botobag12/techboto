-- Verification: products phase batch 16 (Treatlife, Gosund, BN-Link, Emporia, Niko).
-- Expect basic-approved rows: treatlife 17, gosund 16, bn-link 16, emporia 8, niko 17
-- (including detailed flagship rows and pre-existing seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('treatlife', 'gosund', 'bn-link', 'emporia', 'niko') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
