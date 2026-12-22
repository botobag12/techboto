# TechBoto basic-product graduation waves 17-20 (final)

Published in Sanity as detailed `productProfile` documents, with
authoritative verdicts, specifications, compatibility notes, setup
requirements, FAQs, sources and product images with provenance.
Missing compatibility information remains Unknown; no prices,
ratings or first-hand testing claims. This completes graduation of
every basic product across all 100 Smart Home brands.

## Counts

- Wave 17: Gira 15, JUNG 15, Busch-Jaeger 15, Legrand 15,
  Schneider Electric Wiser 15 — 75 total.
- Wave 18: Hager 15, Theben 15, Steinel 15, DoorBird 15, Mysa 2 —
  62 total.
- Wave 19: Flair 6, Keen Home 5, Sensibo 5 (including Sensibo Sky),
  Ambi Climate 1, Bold 2 — 19 total.
- Wave 20: Tedee 10, igloohome 16 (including Padlock 2), ULTRALOQ 13
  (including Bolt Fingerprint), Lockly 13 — 52 total. Glue had no
  basic products; its two detailed flagships already stood.
- Residual 5: YoLink Water Leak Sensor 4, Feit Electric Indoor Smart
  Wi-Fi Plug, WiZ Spot 50W PAR16 GU10, Treatlife DS02 3-Way Dimmer,
  Emporia Smart Plug — the last basic-only rows from earlier seeds.
- Detailed Sanity product profiles: 1,321 before, **1,534 after**,
  across 100 brands — equal to the honest distinct product total.
  Remaining basic-only products: **0**.
- New profiles with featured image: 213/213. With at least five
  specifications: 213/213.

## SQL for Rahat

Run in order after pulling (idempotent, reversible, deletes nothing;
detailed Sanity profiles already win listing dedupe before SQL runs):

1. `89_graduate_wave17_gira_jung_busch-jaeger_legrand_schneider-electric-wiser.sql`
2. `90_verification_graduation_wave17.sql` — expect graduated 75, still_basic 0.
3. `91_graduate_wave18_hager_theben_steinel_doorbird_mysa.sql`
4. `92_verification_graduation_wave18.sql` — expect graduated 62, still_basic 0.
5. `93_graduate_wave19_flair_keen-home_sensibo_ambi-climate_bold.sql`
6. `94_verification_graduation_wave19.sql` — expect graduated 19, still_basic 0.
7. `95_graduate_wave20_tedee_igloohome_ultraloq_lockly.sql`
8. `96_verification_graduation_wave20.sql` — expect graduated 52, still_basic 0.
9. `97_graduate_residual5.sql`
10. `98_verification_graduation_residual5.sql` — expect graduated 5, still_basic 0.

All in `supabase/seed/smart-home-products/`.

## Caveats

- Stances: recommended-with-conditions 174, neutral 21,
  insufficient-evidence 12, not-recommended 6. Not-recommended are
  Flair Puck 1st generation and all five Keen Home products (Smart
  Bridge cloud/app conclusion recorded 20 March 2026; Ecovent is a
  separate app, current service Unknown). Insufficient-evidence
  includes generic listings with no exact model (Gira presence
  detector and IP video home station, JUNG HOME presence detector,
  Legrand Drivia, Hager KNX Weather Station and witty solar, Theben
  iON, Steinel Dual HF, Ambi Climate original with official site
  unreachable, ULTRALOQ Latch 7, Lockly Vision Lux and Vision Lux+).
- KNX and wired brands (Gira, JUNG, Busch-Jaeger, Legrand, Hager,
  Theben, Steinel): bus wiring, KNX power supply, ETS or vendor
  tooling, integrator/electrician and regional 230 V checks are
  mandatory; gateway/starter-pack dependence and generic-hub
  compatibility Unknown where not evidenced. Hager coviva modules
  are KNX Radio 433 MHz, not wired TP.
- DoorBird: PoE 802.3af or 15 V DC (not both), separately powered
  opener, remote relay recommended for tamper resistance, RFID
  only on stated series. Mysa: line-voltage and floor-sensor/GFCI
  rules for in-floor; IR line-of-sight for mini-splits.
- Flair vent-closure static-pressure risk and thermostat
  dependence; Sensibo Sky is the older entry model (no HomeKit, no
  Room Sensor) and Pure availability was sold out when checked;
  Bold euro-profile sizing is decisive with no in-app locked status.
- Locks (Tedee, igloohome, ULTRALOQ, Lockly): door thickness,
  backset, cylinder/gate/mortise checks mandatory; regional SKU and
  frequency, hub/bridge needs, battery and weather rating only
  where officially stated. Variant confusion guarded (for example
  ULTRALOQ Bolt SE Wi-Fi vs Matter, Tedee GO2 Z-Wave European
  frequency only, Lockly Matter only with the latest Matter hub).
- Residual 5 exact-model guards: Feit plug load rating Unknown (no
  borrowed retailer figures), WiZ Spot profiled as the GB
  full-colour Matter variant with same-name variant warning,
  Treatlife DS02 distinguished from single-pole DS02S, Emporia
  Smart Plug 10 A continuous versus 15 A peak.

## Image basis

Exact official product images where available; otherwise official
manufacturer range/system images, or an honestly labelled licensed
Pexels illustrative image for Keen Home, Ambi Climate and Sensibo
Pure. Alt text and provenance record what each image actually is.
No express licence is claimed except the Pexels illustrative image;
commercial use is recorded as not confirmed for manufacturer images,
which should be removed on rights-holder objection.
