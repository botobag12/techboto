# TechBoto basic-product graduation waves 11-12

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 11: GE Cync 18, Chamberlain 13, SimpliSafe 15, Rachio 4,
  Moen 6 — 56 total.
- Wave 12: Yeelight 13, Imou 13, ADT 15, Abode 15, Cove 13 —
  69 total.
- Detailed Sanity product profiles: 953 before, 1,078 after.
- New profiles with featured image: 125/125.
- New profiles with at least five specifications: 125/125.
- Remaining basic-only products from the 1,534 distinct total: 456.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/77_graduate_wave11_ge-cync_chamberlain_simplisafe_rachio_moen.sql`
2. `78_verification_graduation_wave11.sql` — expect graduated 56, still_basic 0.
3. `79_graduate_wave12_yeelight_imou_adt_abode_cove.sql`
4. `80_verification_graduation_wave12.sql` — expect graduated 69, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Two insufficient-evidence stances: Chamberlain RJO70 (RJO70MC
  variant listed discontinued; exact-model availability and strict
  torsion/drum/clearance fit decide) and Cove Outdoor Sensor (Cove
  names outdoor sensors in its range without exact model, detection
  type, weather rating or radio; those specs stay Unknown).
- Alarm accessories (SimpliSafe, ADT, Abode, Cove) need their own
  base station/hub and system; monitoring, dispatch, app and cloud
  features are plan-dependent where stated. Life-safety profiles
  carry local-code placement, monthly-test and replacement-date
  caveats. Abode HomeKit support is per exact device and hub
  generation; ADT Translator excludes SiX/Command sensors.
- GE Cync Matter applies only where GE states it for the current
  version; older stock is not assumed retro-updated. Chamberlain
  camera/battery-backup features are exact-model dependent (B6713T
  has no camera) and door size, rail and safety-sensor fit are
  mandatory. Yeelight fitting/voltage/regional version and Imou
  regional resolution/storage variants must be checked per model.
- A few images are honestly labelled official range/system/help
  images where no exact downloadable packshot was available:
  Chamberlain range opener image reused for six opener models,
  B2202/C2405 variant images, LiftMaster video-keypad gallery
  image, Moen Flo kit and Smart Faucet support images, Rachio hub
  kit image, Yeelight W3/M2/1S collection/guide images, Imou
  Cruiser SE series hero (SE is not SE+), ADT help-centre imagery
  for keychain/glass-break/range-extender/appliance-module (ADT
  main-site images block direct download), Cove outdoor-sensor
  equipment-package and water-leak thumbnail images, and Cove
  door/window sensors sharing Cove's own packshot.

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
