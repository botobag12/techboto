# TechBoto basic-product graduation waves 15-16

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, specifications, compatibility notes, setup
requirements, FAQs, sources and product images with provenance.
Missing compatibility information remains Unknown; no prices,
ratings or first-hand testing claims.

## Counts

- Wave 15: FIBARO 15, Aeotec 15, Zooz 15, Twinkly 15,
  Sengled 15 — 75 total.
- Wave 16: Treatlife 14, Gosund 14, BN-Link 14, Emporia 5,
  Niko 15 — 62 total.
- Detailed Sanity product profiles: 1,184 before, 1,321 after.
- New profiles with featured image: 137/137.
- New profiles with at least five specifications: 137/137.
- Remaining basic-only products from the 1,534 distinct total: 213.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/85_graduate_wave15_fibaro_aeotec_zooz_twinkly_sengled.sql`
2. `86_verification_graduation_wave15.sql` — expect graduated 75, still_basic 0.
3. `87_graduate_wave16_treatlife_gosund_bn-link_emporia_niko.sql`
4. `88_verification_graduation_wave16.sql` — expect graduated 62, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Twenty-one insufficient-evidence stances: all 15 Sengled legacy
  products (cloud/app support unreliable, do not buy new; local
  Zigbee hub pairing only where evidenced) and Gosund SP111, EP2,
  EP8, SB1, SW2 and IPC2, where exact SKU, rating or current
  support could not be verified from official Gosund sources.
- Z-Wave brands (FIBARO, Aeotec, Zooz): regional frequency SKU must
  match the controller; Long Range, scene and parameter support
  depend on the exact hub. In-wall modules need neutral/load/box
  checks; smoke and CO sensors are not substitutes for certified
  alarms where local code requires them.
- Twinkly size, LED count, plug and IP rating are SKU variants;
  Matter/HomeKit only where stated for the exact model. Treatlife
  and Gosund are app/cloud dependent with exact-SKU Matter/HomeKit
  Unknown unless stated (Treatlife SS02SH HomeKit stated).
- BN-Link mechanical, digital and RF timers are honestly not smart:
  no app or ecosystem claims. Emporia EV charger, battery and CT
  accessories need electrical/professional installation checks and
  Vue/utility programme dependence. Niko bus-wiring DIN-rail modules
  are professional-install; Zigbee connected devices need the Niko
  wireless hub/smart hub route stated per model.
- Some images are honestly labelled range or illustrative images
  where no exact downloadable official packshot was available:
  Sengled legacy and Gosund WB4 use a licensed Pexels illustrative
  smart-home image (not the exact product), several Twinkly models
  share the official Twinkly range image, BN-Link U160WT and Gosund
  SP111 use brand range images, Emporia CT/battery use official kit
  or app images, and some Gosund images come from retailer listings
  because Gosund's official site renders almost no catalogue imagery.
  Provenance records the actual source host in every case.

## Image basis

Product and range images are used editorially to identify each
product, with source URL and attribution recorded in Sanity. No
express licence is claimed except the Pexels illustrative image;
commercial use is recorded as not confirmed for manufacturer and
retailer images, which should be removed on rights-holder objection.
