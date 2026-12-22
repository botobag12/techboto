-- TechBoto Smart Home graduation wave 19 (2026-12-22)
-- flair, keen-home, sensibo, ambi-climate, bold: 19 basic products published as detailed Sanity
-- productProfiles with specifications, compatibility notes and product
-- images. Idempotent and reversible: marks only these basic rows
-- graduated; no deletes.

update public.directory_basic_listings
set status = 'graduated',
    graduated_to_slug = slug,
    updated_at = now()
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
