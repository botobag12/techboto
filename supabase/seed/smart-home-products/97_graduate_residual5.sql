-- TechBoto Smart Home graduation residual 5 (2026-12-22)
-- Last 5 basic-only rows (yolink, feit-electric, wiz, treatlife, emporia)
-- published as detailed Sanity productProfiles. Idempotent and reversible:
-- marks only these basic rows graduated; no deletes.

update public.directory_basic_listings
set status = 'graduated',
    graduated_to_slug = slug,
    updated_at = now()
where entity_type = 'product'
  and slug in (
  'yolink-water-leak-sensor-4',
  'feit-electric-indoor-smart-wifi-plug',
  'wiz-spot-50w-par16-gu10',
  'treatlife-ds02-3-way-smart-dimmer-switch',
  'emporia-smart-plug'
  );
