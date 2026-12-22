-- TechBoto Smart Home graduation wave 13 (2026-12-22)
-- kangaroo, frontpoint, scout-alarm, deep-sentinel, ooma: 51 basic products published as detailed Sanity
-- productProfiles with official-source specifications, compatibility
-- notes and official product images. Idempotent and reversible: marks
-- only these basic rows graduated; no deletes.

update public.directory_basic_listings
set status = 'graduated',
    graduated_to_slug = slug,
    updated_at = now()
where entity_type = 'product'
  and slug in (
  'kangaroo-doorbell-camera',
  'kangaroo-indoor-outdoor-camera',
  'kangaroo-water-climate-sensor',
  'kangaroo-siren-keypad',
  'kangaroo-motion-sensor',
  'kangaroo-roo-tag',
  'frontpoint-hub',
  'frontpoint-keypad',
  'frontpoint-door-window-sensor',
  'frontpoint-motion-sensor',
  'frontpoint-smoke-heat-sensor',
  'frontpoint-glass-break-sensor',
  'frontpoint-carbon-monoxide-sensor',
  'frontpoint-water-flood-sensor',
  'frontpoint-garage-door-sensor',
  'frontpoint-keychain-remote',
  'frontpoint-indoor-camera',
  'frontpoint-wired-outdoor-camera',
  'frontpoint-premium-floodlight-camera',
  'frontpoint-wireless-doorbell-camera',
  'frontpoint-wired-doorbell-camera',
  'frontpoint-smart-door-lock',
  'scout-access-sensor',
  'scout-motion-sensor',
  'scout-video-doorbell',
  'scout-hd-camera',
  'scout-keypad',
  'scout-water-sensor',
  'scout-glass-break-sensor',
  'scout-door-lock',
  'scout-remote-control',
  'scout-key-fob',
  'deep-sentinel-ds2-wireless-camera',
  'deep-sentinel-smart-hub',
  'deep-sentinel-2k-poe-dome-camera',
  'deep-sentinel-2k-poe-bullet-camera',
  'deep-sentinel-poe-mini-hub',
  'deep-sentinel-poe-plus-hub',
  'deep-sentinel-flashbang-pepper-spray',
  'deep-sentinel-flashbang-smoke-bomb',
  'deep-sentinel-sentinelnow-button',
  'ooma-motion-sensor',
  'ooma-garage-door-sensor',
  'ooma-water-sensor',
  'ooma-siren',
  'ooma-keypad',
  'ooma-smoke-detector',
  'ooma-smart-cam',
  'ooma-telo-air',
  'ooma-telo-lte',
  'ooma-telo-battery-backup'
  );
