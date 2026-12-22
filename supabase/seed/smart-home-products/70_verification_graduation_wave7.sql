-- Verification graduation wave 7: expect graduated 35, still_basic 0.
select
  count(*) filter (where status = 'graduated') as graduated,
  count(*) filter (where status = 'basic-approved') as still_basic
from public.directory_basic_listings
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
