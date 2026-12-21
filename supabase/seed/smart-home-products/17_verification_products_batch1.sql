-- Verification: products phase batch 1 (Aqara, Philips Hue, Ring, Google Nest, Tapo).
-- Expect: 90 basic-approved products (18 per brand), all noindex with approver;
-- each brand then shows 20 products on site (2 detailed flagships + 18 basic).
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('aqara','philips-hue','ring','google-nest','tapo')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
