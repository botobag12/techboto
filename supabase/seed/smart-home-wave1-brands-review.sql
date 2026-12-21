-- REVIEW ONLY. Requires migration 0017. Brands only; products/specs in later batches.
-- Unverified HQ/foundation intentionally null.
insert into public.brands(name,slug,description,website_url,foundation_year,headquarters,is_active) values
('Amazon Echo','amazon-echo','Alexa speakers and smart home controllers.','https://www.amazon.com',1994,'Seattle, Washington, USA',true),
('Apple HomePod','apple-homepod','Apple Home speakers and home hubs.','https://www.apple.com/homepod/',1976,'Cupertino, California, USA',true),
('Samsung SmartThings','samsung-smartthings','SmartThings platform, hubs and controllers.','https://www.samsung.com/smartthings/',2012,null,true),
('Yale','yale','Smart locks and home security.','https://www.yalehome.com',1840,null,true),
('Nuki','nuki','Retrofit smart locks.','https://nuki.io',2014,'Graz, Austria',true),
('SwitchBot','switchbot','Retrofit smart home hubs, locks and devices.','https://www.switch-bot.com',2015,null,true),
('ecobee','ecobee','Smart thermostats and sensors.','https://www.ecobee.com',2007,'Toronto, Ontario, Canada',true),
('tado','tado','Home climate management.','https://www.tado.com',2011,'Munich, Germany',true),
('Netatmo','netatmo','Heating, security and weather products.','https://www.netatmo.com',2011,'Boulogne-Billancourt, France',true),
('Arlo','arlo','Smart security cameras and doorbells.','https://www.arlo.com',null,'Carlsbad, California, USA',true),
('eufy','eufy','Smart security and home devices.','https://www.eufy.com',null,null,true),
('Reolink','reolink','Smart security cameras.','https://reolink.com',2009,null,true),
('Bosch Smart Home','bosch-smart-home','Connected home system and devices.','https://www.bosch-smarthome.com',2016,'Stuttgart-Vaihingen, Germany',true),
('FIBARO','fibaro','Home automation controllers and sensors.','https://www.fibaro.com',2010,'Poznan, Poland',true),
('SONOFF','sonoff','Smart switches, panels, sensors and Zigbee devices.','https://sonoff.tech',2016,'Shenzhen, China',true),
('Meross','meross','Smart plugs, switches and garage control.','https://www.meross.com',2016,null,true),
('Govee','govee','Smart lighting and home products.','https://us.govee.com',2017,null,true),
('Aeotec','aeotec','SmartThings, Z-Wave, Zigbee and Matter devices.','https://aeotec.com',2006,'Hamburg, Germany',true),
('Zooz','zooz','Z-Wave switches and sensors.','https://www.getzooz.com',null,null,true)
on conflict(slug) do update set description=excluded.description,website_url=excluded.website_url,foundation_year=excluded.foundation_year,headquarters=excluded.headquarters,is_active=true;
