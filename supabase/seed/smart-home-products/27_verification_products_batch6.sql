-- Verification: products phase batch 6 (Sonos, LIFX, Kasa, EZVIZ, Somfy).
-- Expect: 20 basic-approved rows per brand (2 flagship rows now graduated to detailed Sanity + 18 new), all noindex with approver.
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('ezviz','kasa','lifx','somfy','sonos')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
