-- Verification graduation residual 5: expect graduated 5, still_basic 0.
select
  count(*) filter (where status = 'graduated') as graduated,
  count(*) filter (where status = 'basic-approved') as still_basic
from public.directory_basic_listings
where entity_type = 'product'
  and slug in (
  'yolink-water-leak-sensor-4',
  'feit-electric-indoor-smart-wifi-plug',
  'wiz-spot-50w-par16-gu10',
  'treatlife-ds02-3-way-smart-dimmer-switch',
  'emporia-smart-plug'
  );
