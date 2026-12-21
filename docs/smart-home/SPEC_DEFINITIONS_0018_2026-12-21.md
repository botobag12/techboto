# Smart Home spec definitions 0018 — locks, thermostats, cameras

Prepared 2026-12-21 for Rahat's review. **Nothing has been applied to a
database, published, deployed, committed or pushed.** Official manufacturer
sources only; no prices, ratings, reviews or testing claims. All seeded
values are `is_verified=false` and all 17 products stay draft/unverified
with no primary image.

## Files and run order

Run only after review, in this order (01/02 from the existing Wave 1 pack):

1. `supabase/migrations/0017_smart_home_brand_profiles.sql` (existing)
2. brands review file, `01_products.sql`, `02_sources.sql` (existing)
3. `supabase/migrations/0018_smart_home_lock_thermostat_camera_specs.sql`
   — 72 definitions (22 lock / 21 thermostat / 29 camera) plus the
   `is_mandatory_compatibility` column. Idempotent, no deletes.
4. `supabase/seed/smart-home-wave1/05_specs_deferred_types.sql`
   — 11 additional official source rows and 310 spec rows
   (locks 75, thermostats 68, cameras 167). Idempotent; re-running updates
   values/sources but never reverts a verification flag.
5. `supabase/seed/smart-home-wave1/06_verification_publish_gate.sql`
   — read-only. Expect Q1 22/8, 21/8, 29/10; Q2 310 rows all
   source-linked, 0 verified; Q3 0 missing mandatory; Q4
   `comparison_ready=true` for all 17 but `publish_ready=false` for all 17;
   Q5 0 forbidden rows.

`03_specs_existing_types.sql` is independent of 0018/05 and may run before
or after them.

## Design decisions

- **Same core keys as migration 0012** (`protocols`, `hub_required`,
  `matter_support`, `voice_assistants`, `power_source`, `ip_rating`,
  `operating_temperature_range`) are repeated per type, so comparison and
  compatibility logic see one vocabulary. Two keys are added to the core
  for these types: `smart_home_platforms` (Apple Home/Google Home/
  SmartThings are platforms, not voice assistants) and
  `hub_or_bridge_requirement` (free text, because included vs optional vs
  sold-separately cannot be a boolean).
- **Wider enums for these types only:** `power_source` adds
  `Hardwired mains`, `Battery + solar`, `HVAC wiring (24V)`; `ip_rating`
  adds `IP64`/`IP66` so a real rating is never forced into a wrong value
  (the Zooz IP66 problem in the existing pack). Existing types are
  untouched.
- **`is_mandatory_compatibility`** is a new column on
  `specification_definitions`. Mandatory means: the value must exist and be
  source-linked before the product may be published as
  comparison/compatibility-ready or recommended. A missing mandatory value
  means **Unknown — never Incompatible**. Whether a present value fails a
  user's setup is decided by `compatibility_rules.is_mandatory`, as before.
- **`matter_support` is deliberately not mandatory.** Where the official
  source does not state Matter (ecobee, Arlo, eufy, Reolink, Netatmo
  camera), the row is omitted and compatibility stays Unknown. HomeKit
  support is not Matter support.
- **Basis-preserving text where numbers would lie:** field of view keeps
  its diagonal/horizontal/unspecified basis and is not comparable;
  door-thickness/backset keep original units; hub requirements stay prose.
- **Form factor is mandatory in all three types.** A retrofit lock, a
  deadbolt replacement, a 24V HVAC thermostat, a relay/OpenTherm boiler
  thermostat, a TRV head, a fixed camera and a pan-and-tilt floodlight are
  not substitutes, and same-type comparison must say so.

## Mandatory compatibility fields

| Type | Mandatory (must exist + source-linked) |
|---|---|
| smart-lock (8) | `protocols`, `hub_required`, `power_source`, `hub_or_bridge_requirement`, `lock_form_factor`, `compatible_cylinder_types`, `remote_access_requirement`, `variant_dependent_connectivity` |
| smart-thermostat (8 + 1 conditional) | `protocols`, `hub_required`, `power_source`, `hub_or_bridge_requirement`, `thermostat_form_factor`, `heating_system_types`, `heating_interface_types`, `wiring_requirement`; plus `valve_thread` when form factor is radiator thermostat (TRV head) |
| security-camera (10) | `protocols`, `hub_required`, `power_source`, `hub_or_bridge_requirement`, `camera_form_factor`, `installation_location`, `max_video_resolution`, `local_storage_types`, `subscription_required_for_recording`, `wifi_bands` |

Publish gate (06 Q4): `publish_ready` additionally requires product
`verification_status='verified'`, every spec row verified and
source-linked, and a primary image with `commercial_use_allowed=true` and
licence evidence. After seeding, all 17 are comparison-ready but none is
publish-ready — that is the intended state until Rahat verifies values,
image licensing is resolved, and regional variant/availability is
rechecked model by model.

## Per-product caveats (also recorded in the SQL)

### Locks

- **Yale Linus L2** — Euro profile retrofit, built-in Wi-Fi. Matter over
  Wi-Fi was promised via a later firmware update in the 2024 launch
  release; reverify current firmware before publishing the Matter claim.
- **Yale Assure Lock 2** — seeded as the Bluetooth base lock only.
  Wi-Fi/Matter/Z-Wave exist via interchangeable Smart Modules, so
  `variant_dependent_connectivity=true`, remote access is
  `Optional module`, and voice/platform claims, battery life (up to
  9 months Bluetooth vs up to 3 months Wi-Fi) and key backup
  (keyed vs key-free variants) are omitted rather than averaged.
- **Nuki Ultra** — standard version with included Universal Cylinder;
  a separate Nordics cylinder variant exists. It is not compatible with
  Nuki Bridge or older Universal Cylinders. Battery life is only stated
  as "months", so no numeric claim.
- **Nuki Pro** — official page is the 5th generation; confirm generation
  labelling before publish. Euro profile + selected Swiss round only
  (no UK oval, unlike SwitchBot/Nuki Go). Key backup depends on the
  existing cylinder's emergency function, so omitted.
- **SwitchBot Lock Pro** — original hub-dependent version: Matter, voice
  and remote access require Hub 2. Lock Pro **Matter Enabled** (built-in
  Wi-Fi, no hub) is a separate variant; values must not cross between
  them. Fingerprint/passcode need the separate Keypad Touch. Auto-lock
  excludes multipoint locks; cylinder needs an emergency function.

### Thermostats

- **ecobee Premium / Enhanced** — 24V North American HVAC only. Not for
  UK/EU boiler wiring and not for high-voltage (120/240V) systems.
  C wire or the included Power Extender Kit; dual-transformer caveats
  apply (seeded for Premium only, per the official comparison table).
  Premium Siri needs an Apple home hub; Smart Security features need a
  subscription (core heating does not). Matter unstated → omitted.
- **tado Thermostat X (2nd gen)** — wired version seeded. The wireless
  version with Wireless Receiver X (including the UK hot-water
  programmer variant) is separate, so `hot_water_control` is omitted.
  Relay/OpenTherm only; not for electric underfloor heating or
  standalone electric heaters. Thread border router required for the
  app; tado X does not work with V3+ bridges/devices.
- **tado Radiator Thermostat X** — TRV head only; it does not control a
  boiler by itself. M30×1.5 direct or one of 6 included adapters;
  tado excludes flow temperatures of 85 °C or more.
- **Netatmo Wireless Thermostat ORIGINAL** — three-part system
  (thermostat Zigbee/3 AA, Thermo Hub Wi-Fi/Zigbee Matter bridge,
  Thermo Link dry-contact receiver). Matter is via the certified
  Thermo Hub, never native to the thermostat alone. Dry-contact limits
  (max 120 VA, power factor > 0.8) must be checked per heating system.

### Cameras

- **Netatmo Outdoor Camera with Siren** — hardwired mains (100–240 V),
  Wi-Fi 2.4 GHz only, no Ethernet/PoE, microSD required to operate.
  No IP code seeded (HZO weatherproofing is not an IP rating);
  two-way audio and 24/7 recording unconfirmed in sources checked.
- **Arlo Pro 2K (6th Gen) / Essential 2K (3rd Gen)** — direct Wi-Fi or
  optional SmartHub (VMB5000/VMB4540); cloud recording and AI detection
  require an Arlo Secure plan, local storage requires the SmartHub, so
  `subscription_required_for_recording=true`. Essential has no Apple
  Home in the official Works With list (Pro does). Essential dimension
  line in the official spec sheet has an apparent typo; no dimensions
  seeded. Minimum 2 Mbps up/down per camera. Pro is not
  SecureLink-compatible.
- **eufy SoloCam S340** — battery + removable solar, built-in 8 GB eMMC,
  Wi-Fi 2.4 GHz only, optional HomeBase S380, no 24/7 recording.
  Pan/tilt ranges omitted: official eufy pages state 344/355/360°.
  Wi-Fi/storage/temperature values come from the Ireland-store SKU page
  for the same model; reverify regional SKU equivalence before publish.
- **eufy Floodlight Cam E340** — hardwired AC 100–240 V (licensed
  electrician outside North America per eufy); 24/7 recording needs
  microSD (≤128 GB) or HomeBase S380. Coverage/pan omitted (355 vs
  360°). HomeKit and Google Home explicitly unsupported; Google
  Assistant display streaming is supported.
- **Reolink TrackMix (Battery)** — dual-lens, dual-band Wi-Fi 6,
  triggered recording. IP rating omitted (IP65 spec table vs IP66 FAQ
  on the same official page); max microSD omitted (512 GB vs 128 GB,
  CA version differs). Solar panel is a bundle/accessory variant.
  RTSP needs a Reolink Home Hub; cloud is selected-countries only.
- **Reolink Argus PT Ultra** — motion-triggered, dual-band Wi-Fi.
  Max microSD omitted (128 GB support specs vs 512 GB store/FAQ);
  IP rating omitted (IP65 support specs vs IP64 bundle spec).
  Solar panel is a bundle/accessory variant; cloud selected-countries.

## Official sources used

Primary source per product is already in `02_sources.sql`. Additional
official sources added by `05` (accessed 2026-12-21): Yale Linus L2
regional connectivity page and Assure Lock 2 pre-installation FAQ
(yalehome.com / support.shopyalehome.com); ecobee HVAC compatibility
support article for both ecobee models (support.ecobee.com); tado
boiler/underfloor product page and radiator-valve compatibility help
article (tado.com / help.tado.com); Netatmo ORIGINAL launch article and
Feb 2026 user-guide PDF (netatmo.com); Netatmo Outdoor Camera
Ethernet/PoE and setup help articles (helpcenter.netatmo.com); eufy
SoloCam S340 Ireland-store specifications (eufy.com). Nuki, SwitchBot,
Arlo, eufy E340 and Reolink values come from the primary official
product/spec pages already recorded in `02_sources.sql`, re-read
2026-12-21. Full URLs are in the SQL source rows; no retailer,
comparison-site or AI-generated data was used.

## Still gated after this pack

- Rahat reviews and runs 0018 + 05 himself; Muse applies nothing.
- Values remain unverified until checked model-by-model, including
  generation (Nuki Pro 5th gen), variant (Assure modules, SwitchBot
  Matter Enabled, tado wired/wireless, Arlo VMC3080 vs VMC2080),
  regional availability (UK/USA) and firmware-delivered claims
  (Yale Linus L2 Matter).
- Image licensing is unresolved for all 17; `primary_media_id` stays
  null and no AI image may be used as a product photo.
- Compatibility rules for the three types are not created here.
  Mandatory fields above are the inputs those rules should test;
  rules remain deterministic data, with missing data = Unknown.
