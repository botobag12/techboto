-- Verification: products phase batch 8 (Schlage, August, Nuki, Drayton Wiser, Homey).
-- Expect basic-approved rows: schlage 6, august 5, nuki 12, drayton-wiser 19, homey 5
-- (Schlage/August/Drayton Wiser/Homey counts include their 2 flagship rows now graduated
-- to detailed Sanity; Nuki flagships are catalogue products. Honest totals 6/5/14/19/5,
-- none padded to 20 with colours, bundles or discontinued models).
-- All noindex with approver.
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('schlage','august','nuki','drayton-wiser','homey')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
