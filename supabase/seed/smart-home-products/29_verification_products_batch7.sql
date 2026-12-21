-- Verification: products phase batch 7 (Apple HomePod, Samsung SmartThings, ecobee, tado, Netatmo).
-- Expect basic-approved rows: apple-homepod 1, samsung-smartthings 1, ecobee 5, tado 10, netatmo 18
-- (2 detailed flagship Sanity profiles per brand are catalogue products, not basic rows;
-- honest totals 3/3/7/12/20 — only Netatmo reaches 20 without padding).
-- All noindex with approver.
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('apple-homepod','samsung-smartthings','ecobee','tado','netatmo')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
