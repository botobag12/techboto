-- Verification graduation wave 19: expect graduated 19, still_basic 0.
select
  count(*) filter (where status = 'graduated') as graduated,
  count(*) filter (where status = 'basic-approved') as still_basic
from public.directory_basic_listings
where entity_type = 'product'
  and slug in (
  'flair-bridge',
  'flair-bridge-pro',
  'flair-puck-2-pro',
  'flair-puck-pro',
  'flair-puck',
  'flair-static-pressure-kit',
  'keen-home-smart-bridge',
  'keen-home-ecovent-smart-vent',
  'keen-home-ecovent-temperature-sensor',
  'keen-home-ecovent-hub',
  'keen-home-ecovent-thermostat',
  'sensibo-elements',
  'sensibo-pure',
  'sensibo-room-sensor',
  'sensibo-smart-window-door-sensor',
  'sensibo-sky',
  'ambi-climate-original',
  'bold-classic',
  'bold-clicker'
  );
