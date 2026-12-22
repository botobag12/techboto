-- TechBoto Smart Home graduation wave 8 (2026-12-22)
-- schlage, august, nuki, drayton-wiser, homey: 39 basic products published as detailed Sanity
-- productProfiles with official-source specifications, compatibility
-- notes and official product images. Idempotent and reversible: marks
-- only these basic rows graduated; no deletes.

update public.directory_basic_listings
set status = 'graduated',
    graduated_to_slug = slug,
    updated_at = now()
where entity_type = 'product'
  and slug in (
  'schlage-encode-lever',
  'schlage-arrive',
  'schlage-sense-pro',
  'schlage-connect',
  'august-smart-lock',
  'august-smart-keypad',
  'august-connect-wi-fi-bridge',
  'nuki-smart-lock-go',
  'nuki-opener',
  'nuki-keypad',
  'nuki-keypad-2',
  'nuki-keypad-2-pro',
  'nuki-keypad-2-nfc',
  'nuki-fob',
  'nuki-door-sensor',
  'nuki-bridge',
  'nuki-power-pack',
  'nuki-universal-cylinder',
  'nuki-smart-module',
  'drayton-wiser-smart-room-thermostat',
  'drayton-wiser-hubr-1-channel-2nd-generation',
  'drayton-wiser-hubr-2-channel-2nd-generation',
  'drayton-wiser-hubr-3-channel-2nd-generation',
  'drayton-wiser-non-relay-hub-2nd-generation',
  'drayton-wiser-smart-plug',
  'drayton-wiser-electrical-heat-switch',
  'drayton-wiser-underfloor-heating-controller',
  'drayton-wiser-temperature-humidity-sensor',
  'drayton-wiser-motion-sensor',
  'drayton-wiser-window-door-sensor',
  'drayton-wiser-water-leakage-sensor',
  'drayton-wiser-battery-smoke-alarm',
  'drayton-wiser-power-micro-module',
  'drayton-wiser-dimmer-micro-module',
  'drayton-wiser-shades-control-micro-module',
  'drayton-wiser-remote-floor-sensor',
  'homey-pro-mini',
  'homey-energy-dongle',
  'homey-pro-ethernet-adapter'
  );
