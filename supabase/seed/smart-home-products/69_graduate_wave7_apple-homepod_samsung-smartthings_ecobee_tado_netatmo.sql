-- TechBoto Smart Home graduation wave 7 (2026-12-22)
-- apple-homepod, samsung-smartthings, ecobee, tado, netatmo: 35 basic products published as detailed Sanity
-- productProfiles with official-source specifications, compatibility
-- notes and official product images. Idempotent and reversible: marks
-- only these basic rows graduated; no deletes.

update public.directory_basic_listings
set status = 'graduated',
    graduated_to_slug = slug,
    updated_at = now()
where entity_type = 'product'
  and slug in (
  'apple-homepod-mini-2',
  'samsung-galaxy-smarttag2',
  'ecobee-smart-thermostat-essential',
  'ecobee-smart-doorbell-camera-wired',
  'ecobee-smartcamera-with-voice-control',
  'ecobee-smartsensor',
  'ecobee-smartsensor-for-doors-and-windows',
  'tado-wireless-smart-thermostat-x-2nd-gen',
  'tado-wired-smart-thermostat-x-1st-gen',
  'tado-wireless-temperature-sensor-x-2nd-gen',
  'tado-bridge-x',
  'tado-wireless-receiver-x',
  'tado-heat-pump-optimizer-x',
  'tado-smart-ac-control',
  'tado-wireless-smart-thermostat-v3-plus',
  'tado-smart-radiator-thermostat-v3-plus',
  'tado-smart-radiator-thermostat-basic-v3-plus',
  'netatmo-indoor-camera-advance',
  'netatmo-outdoor-camera-original',
  'netatmo-wired-thermostat-original',
  'netatmo-radiator-valve-original',
  'netatmo-smart-indoor-camera',
  'netatmo-smart-video-doorbell',
  'netatmo-smart-door-lock-and-keys',
  'netatmo-smart-smoke-alarm',
  'netatmo-smart-carbon-monoxide-alarm',
  'netatmo-smart-indoor-siren',
  'netatmo-smart-door-and-window-sensors',
  'netatmo-weather-station-original-2nd-gen',
  'netatmo-smart-home-weather-station',
  'netatmo-smart-rain-gauge',
  'netatmo-smart-anemometer',
  'netatmo-smart-indoor-air-quality-monitor',
  'netatmo-smart-ac-controller',
  'netatmo-smart-modulating-thermostat'
  );
