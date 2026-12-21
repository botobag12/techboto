-- Verification: products phase batch 4 (Meross, Eve, Nanoleaf, Yale, Bosch Smart Home).
-- Expect: 90 basic-approved products (18 per brand), all noindex with approver;
-- each brand then shows 20 products on site (2 detailed flagships + 18 basic).
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('bosch-smart-home','eve','meross','nanoleaf','yale')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
