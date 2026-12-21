-- Verification: products phase batch 17 (Gira, JUNG, Busch-Jaeger, Legrand, Schneider Electric Wiser).
-- Expect basic-approved rows: gira 17, jung 17, busch-jaeger 17, legrand 17, schneider-electric-wiser 17
-- (including detailed flagship rows and pre-existing seed rows; honest totals).
select brand_slug, count(*) as basic_products, bool_and(not is_indexable) as all_noindex, bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings where entity_type='product' and status='basic-approved'
and brand_slug in ('gira', 'jung', 'busch-jaeger', 'legrand', 'schneider-electric-wiser') group by brand_slug order by brand_slug;
select slug, count(*) as duplicates from public.directory_basic_listings where entity_type='product' group by slug having count(*)>1;
