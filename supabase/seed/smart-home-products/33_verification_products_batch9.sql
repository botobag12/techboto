-- Verification: products phase batch 9 (Lightwave, Heatmiser, SALUS, ERA, Homematic IP).
-- Expect basic-approved rows: lightwave 17, heatmiser 20, salus 20, era 13, homematic-ip 20
-- (counts include each brand's 2 flagship rows now graduated to detailed Sanity;
-- honest totals lightwave 17, heatmiser 20, salus 20, era 13, homematic-ip 20, shortfalls not padded with colours, bundles or discontinued models).
-- All noindex with approver.
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('lightwave', 'heatmiser', 'salus', 'era', 'homematic-ip')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
