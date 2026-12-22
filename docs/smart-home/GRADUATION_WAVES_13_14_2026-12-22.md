# TechBoto basic-product graduation waves 13-14

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, official-source specifications, compatibility
notes, setup requirements, FAQs, official sources and official product
images with provenance. Missing compatibility information remains
Unknown; no prices, ratings or first-hand testing claims.

## Counts

- Wave 13: Kangaroo 6, Frontpoint 16, Scout Alarm 10,
  Deep Sentinel 9, Ooma 10 — 51 total.
- Wave 14: Notion 1, YoLink 14, Inovelli 11, Feit Electric 15,
  WiZ 14 — 55 total.
- Detailed Sanity product profiles: 1,078 before, 1,184 after.
- New profiles with featured image: 106/106.
- New profiles with at least five specifications: 106/106.
- Remaining basic-only products from the 1,534 distinct total: 350.

## SQL for Rahat

Run in order after pulling:

1. `supabase/seed/smart-home-products/81_graduate_wave13_kangaroo_frontpoint_scout-alarm_deep-sentinel_ooma.sql`
2. `82_verification_graduation_wave13.sql` — expect graduated 51, still_basic 0.
3. `83_graduate_wave14_notion_yolink_inovelli_feit-electric_wiz.sql`
4. `84_verification_graduation_wave14.sql` — expect graduated 55, still_basic 0.

SQL is idempotent and reversible; it marks basic rows graduated and
deletes nothing. Detailed Sanity profiles already win listing dedupe
before the SQL runs.

## Caveats

- Nine insufficient-evidence stances: Deep Sentinel 2K PoE Bullet
  Camera, Frontpoint Indoor Camera, Frontpoint Smart Door Lock,
  Scout Keypad, Scout Door Lock, Feit Electric Smart String Light,
  Notion Magnet, YoLink Smart Lock and YoLink Garage Door
  Controller. Exact model, current availability or key specifications
  could not be verified from official sources, so those specs stay
  Unknown and the verdicts say confirm before buying. Notion's
  official site shows no current catalogue, so the Magnet carries the
  same do-not-buy-until-activation stance as the Notion flagships.
- Alarm accessories (Kangaroo, Frontpoint, Scout, Ooma) need their
  own hub/base station and system; monitoring, dispatch, app and
  cloud features are plan-dependent where stated. Life-safety
  profiles carry local-code placement, monthly-test and
  replacement-date caveats. Ooma Garage Door Sensor is VTech
  hardware and its Battery Backup is TalentCell hardware, labelled
  as third-party in the profiles.
- Deep Sentinel DS2 residential hardware was shown sold out when
  checked; service, contract and upload-bandwidth requirements are
  stated, PoE models need wired Ethernet and the correct hub, and
  FlashBang devices carry legality and placement caveats.
- Inovelli protocol is exact-series: Blue is Zigbee, White is
  Thread/Matter, Red is Z-Wave 800 with region/frequency checks;
  neutral wire, box depth, load and fan-motor compatibility are
  mandatory. YoLink devices need a YoLink hub, LoRa range is
  condition-dependent, and valve/plumbing fit is mandatory.
- Feit Electric and WiZ fitting, voltage and regional version must
  be checked per model; exact-SKU Matter/HomeKit status is Unknown
  unless the manufacturer states it for that SKU.
- Some images are honestly labelled official range/system images
  where no exact downloadable packshot was available: Frontpoint
  system and hub/keypad images shared across sensor/controller
  models, Kangaroo home image for four accessories, Scout family
  image for six accessories, and Deep Sentinel shared PoE/FlashBang
  imagery. The Notion Magnet image comes from Notion's former store
  CDN because its official site carries no current product image;
  provenance is recorded as not fully verified.

## Image basis

Official manufacturer product images are used editorially to identify
each product, with source URL and attribution recorded in Sanity.
No express licence is claimed; commercial use is recorded as not
confirmed and images should be removed on rights-holder objection.
