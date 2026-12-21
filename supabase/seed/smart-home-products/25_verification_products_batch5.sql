-- Verification: products phase batch 5 (Xiaomi, Wyze, Blink, Hive, Honeywell Home).
-- Expect: 20 basic-approved rows per brand (2 flagship rows now graduated to detailed Sanity + 18 new), Hive 10 (2 + 8 honest shortfall), all noindex with approver.
select brand_slug, count(*) as basic_products,
       bool_and(not is_indexable) as all_noindex,
       bool_and(approved_by is not null) as all_have_approver
from public.directory_basic_listings
where entity_type = 'product' and status = 'basic-approved'
  and brand_slug in ('blink','hive','honeywell-home','wyze','xiaomi')
group by brand_slug order by brand_slug;

select slug, count(*) as duplicates
from public.directory_basic_listings
where entity_type = 'product'
group by slug having count(*) > 1;
