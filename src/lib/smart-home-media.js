/**
 * Smart-home media plan — data only, NOT wired into any page yet.
 *
 * Lawful-use gate: an entry is publishable only when
 * `publishable === true`. Every Unsplash candidate below is
 * `candidate_unverified` / `publishable: false` because unsplash.com
 * could not be fetched from this environment (policy-blocked, the
 * same limitation recorded in IMAGE_AND_DATA_SOURCES.md §8), so the
 * free-vs-Unsplash+ status, photographer and photo page could not be
 * verified at source. Do not download these from the secondary hosts
 * listed as evidence, and do not insert candidate rows into
 * public.product_media: its RLS policy (migration 0009) makes media
 * for an active brand/category publicly readable regardless of
 * licence status.
 *
 * Verification before any candidate becomes publishable:
 * 1. Open the photo on Unsplash itself; confirm it is free (not
 *    Unsplash+), record photographer, profile and photo-page URL.
 * 2. View full-size: no legible logo/trademark, recognisable person,
 *    artwork, screen UI or identifiable single product presented as
 *    a generic category image. Reject if any is present.
 * 3. Download from Unsplash only, store locally (never hotlink),
 *    record licence evidence + verification date in product_media.
 * 4. Credit the photographer in caption/attribution even though the
 *    Unsplash License does not require it.
 */

export const UNSPLASH_LICENCE_EVIDENCE_URL = "https://unsplash.com/license";

/** The one already-verified generic smart-home image in the repo. */
export const VERIFIED_CATEGORY_IMAGE = {
  categorySlug: "smart-home",
  src: "/images/categories/smart-home.jpg",
  alt: "A smart speaker on a coffee table in a living room",
  mediaType: "editorial",
  sourceName: "Pexels",
  creator: null, // not recorded in public/images/categories/README.md
  licence: "Pexels License",
  licenceEvidenceUrl:
    "https://images.pexels.com/photos/4790266/pexels-photo-4790266.jpeg",
  pexelsPhotoId: 4790266,
  attributionRequired: false,
  isAiGenerated: false,
  commercialUseAllowed: true,
  licenceVerifiedAt: "2026-12-10",
  publishable: true,
  note: "Generic editorial image only; never a product photograph.",
};

const candidate = (fields) => ({
  status: "candidate_unverified",
  publishable: false,
  mediaType: "editorial",
  sourceName: "Unsplash (claimed by filename/secondary page; unverified)",
  licence: "Unsplash License (to verify: free, not Unsplash+)",
  licenceEvidenceUrl: UNSPLASH_LICENCE_EVIDENCE_URL,
  attributionRequired: false,
  isAiGenerated: false,
  commercialUseAllowed: null, // unknown is never treated as allowed
  downloadFrom: "Unsplash photo page only, after verification",
  ...fields,
});

/**
 * One generic candidate per SMART_HOME_TYPES slug
 * (src/lib/smart-home.js). `secondaryEvidenceUrl` is where the
 * filename/description was found; it is provenance evidence, not a
 * download source and not proof of licence.
 */
export const SUBCATEGORY_IMAGE_CANDIDATES = [
  candidate({
    typeSlug: "smart-hub",
    creatorFromFilename: "Mohamed Nohassi",
    unsplashPhotoIdFromFilename: "_vS6xws1T1I",
    secondaryEvidenceUrl:
      "https://nltd.com/blog/voice-commerce-the-rising-star-of-holiday-shopping-in-2024",
    alt: "A smart home hub with a glowing light ring in a living room",
    risks: ["Check full-size for a legible brand mark or identifiable model."],
  }),
  candidate({
    typeSlug: "smart-lighting",
    creatorFromFilename: "Jakub Zerdzicki",
    unsplashPhotoIdFromFilename: "POjPlQ8STls",
    secondaryEvidenceUrl: "https://webdesign.tswd.fr/",
    alt: "Smart light bulbs arranged around a phone with a blank screen",
    risks: ["Confirm phone screen stays blank/generic at full size."],
  }),
  candidate({
    typeSlug: "security-camera",
    creatorFromFilename: "Alan J. Hendry",
    unsplashPhotoIdFromFilename: "knt4zd8hpb0",
    secondaryEvidenceUrl: "https://www.brighthr.com/en/help/faqs/gdpr-and-security/",
    alt: "A white home security camera mounted on a wall",
    risks: ["Check camera body for a legible logo."],
  }),
  candidate({
    typeSlug: "smart-lock",
    creatorFromFilename: "Ardian Pranomo",
    unsplashPhotoIdFromFilename: "6yBWdCw0loM",
    secondaryEvidenceUrl:
      "https://www.holidu.de/magazine/die-besten-smart-locks-fur-ferienwohnungen",
    alt: "A keypad smart lock fitted to a front door",
    risks: ["Check lock face for a legible logo or identifiable model."],
  }),
  candidate({
    typeSlug: "smart-thermostat",
    creatorFromFilename: "Dan Lefebvre",
    unsplashPhotoIdFromFilename: "RFAHj4tI37Y",
    secondaryEvidenceUrl:
      "https://www.e3g.org/news/want-to-reduce-energy-bills-act-now-on-renovation/",
    alt: "A round smart thermostat on a wall showing a heating setpoint",
    risks: [
      "HIGH: design is recognisably a specific thermostat family; trade-dress/endorsement check required. Prefer the generated illustration if in doubt.",
    ],
  }),
  candidate({
    typeSlug: "smart-sensor",
    creatorFromFilename: null,
    unsplashPhotoIdFromFilename: null,
    secondaryEvidenceUrl: null,
    alt: "Illustration of motion, contact and leak sensors in a home",
    risks: ["No suitable Unsplash candidate found; use generated fallback."],
  }),
  candidate({
    typeSlug: "smart-switch",
    creatorFromFilename: "A Chosen Soul",
    unsplashPhotoIdFromFilename: "KGB7PF1fs1g",
    secondaryEvidenceUrl:
      "https://www.fve.info/cesi-prestavaji-pouzivat-bezne-elektricke-zasuvky-nahrazuji-je-timto-trendem-ktery-funguje-lepe-a-je-bezpecnejsi/",
    alt: "A smart plug in a wall socket beside a desk",
    risks: ["Regional socket shape must not imply UK/US compatibility."],
  }),
  candidate({
    typeSlug: "smart-controller",
    creatorFromFilename: "James Yarema",
    unsplashPhotoIdFromFilename: "nz7z0rNdvyI",
    secondaryEvidenceUrl: "https://www.moeveglobal.com/es/planet-energy",
    alt: "A tablet showing a smart home control interface",
    risks: ["Screen UI/text must be generic; reject if an app brand is legible."],
  }),
  candidate({
    typeSlug: "home-automation-device",
    creatorFromFilename: "Mohamed Nohassi",
    unsplashPhotoIdFromFilename: "YyYr3Mxmeck",
    secondaryEvidenceUrl:
      "https://www.lovehappensmag.com/blog/2026/05/30/smart-devices-that-actually-fit-your-homes-vibe-yes-really/",
    alt: "A wall-mounted smart home control panel in a living room",
    risks: ["Check panel UI for legible branding."],
  }),
  candidate({
    typeSlug: "smart-security-accessory",
    creatorFromFilename: "Rishabh Varshney",
    unsplashPhotoIdFromFilename: "bt41lw9i6Kc",
    secondaryEvidenceUrl:
      "https://www.boorooandtiggertoo.com/4-summer-home-improvements-you-should-consider-making-before-you-travel/",
    alt: "An outdoor security camera mounted on a brick wall",
    risks: ["Check camera body for a legible logo."],
  }),
  candidate({
    typeSlug: "smart-appliance",
    creatorFromFilename: "Kam Idris",
    unsplashPhotoIdFromFilename: "Ot2iTXgC6fY",
    secondaryEvidenceUrl: "https://dailymom.com/discover/7-smart-kitchen-appliances-you-need/",
    alt: "A modern kitchen with connected appliances",
    risks: [
      "REJECTED as found: a legible appliance brand is visible in the description; use generated fallback or find a logo-free photo.",
    ],
  }),
];

/**
 * Generated illustrative fallback. Illustrations only: never
 * media_type='product_photo', never a logo, never presented as a
 * real product. Caption must say it is an illustration.
 */
export const GENERATED_FALLBACK = {
  mediaType: "editorial",
  isAiGenerated: true,
  caption: "Illustration — not a product photo.",
  style:
    "Flat vector illustration, TechBoto navy/white/light-grey, no text, no logos, no faces, no identifiable product design, unique per subcategory, never repeated.",
  neededFor: ["smart-sensor", "smart-appliance"],
  optionalFor: ["smart-thermostat", "smart-controller"],
  prompts: {
    "smart-sensor":
      "Wall motion sensor, door contact sensor and water-leak sensor in a simple home cutaway, signal arcs between them.",
    "smart-appliance":
      "Generic connected washing machine, fridge and oven in a kitchen, small signal arcs, no brand marks.",
    "smart-thermostat":
      "Generic round wall thermostat with a plain temperature dial beside a radiator and a sun/snowflake motif, no numbers or brand marks.",
    "smart-controller":
      "Hand-held scene remote and wall panel with plain unlabeled buttons controlling lights and blinds.",
  },
};

/**
 * Brand-logo plan for Wave 1 (19) + Tier 1 (20). No logo file has
 * been acquired. `officialSite` is copied from the brand seed SQL;
 * the logo itself must come from that brand's official press/media/
 * trademark resources (locate and record the exact page + terms),
 * never from image search, Wikipedia or a retailer.
 *
 * Basis: nominative identification only — small, unaltered,
 * contain-fit on white/transparent, beside the brand name, no
 * endorsement implied, removed promptly on objection
 * (IMAGE_AND_DATA_SOURCES.md §2.4). Where press terms forbid this
 * use or are unclear (notably Apple, Amazon, Google), keep the
 * current initial-letter tile / plain text name instead.
 */
const BRAND_ROWS = [
  // Wave 1 — supabase/seed/smart-home-wave1-brands-review.sql
  ["amazon-echo", "Amazon Echo", "https://www.amazon.com"],
  ["apple-homepod", "Apple HomePod", "https://www.apple.com/homepod/"],
  ["samsung-smartthings", "Samsung SmartThings", "https://www.samsung.com/smartthings/"],
  ["yale", "Yale", "https://www.yalehome.com"],
  ["nuki", "Nuki", "https://nuki.io"],
  ["switchbot", "SwitchBot", "https://www.switch-bot.com"],
  ["ecobee", "ecobee", "https://www.ecobee.com"],
  ["tado", "tado", "https://www.tado.com"],
  ["netatmo", "Netatmo", "https://www.netatmo.com"],
  ["arlo", "Arlo", "https://www.arlo.com"],
  ["eufy", "eufy", "https://www.eufy.com"],
  ["reolink", "Reolink", "https://reolink.com"],
  ["bosch-smart-home", "Bosch Smart Home", "https://www.bosch-smarthome.com"],
  ["fibaro", "FIBARO", "https://www.fibaro.com"],
  ["sonoff", "SONOFF", "https://sonoff.tech"],
  ["meross", "Meross", "https://www.meross.com"],
  ["govee", "Govee", "https://us.govee.com"],
  ["aeotec", "Aeotec", "https://aeotec.com"],
  ["zooz", "Zooz", "https://www.getzooz.com"],
  // Tier 1 — supabase/seed/smart-home-tier1-brands-review.sql
  ["hive", "Hive", "https://www.hivehome.com"],
  ["schlage", "Schlage", "https://www.schlage.com"],
  ["august", "August", "https://august.com"],
  ["lifx", "LIFX", "https://www.lifx.com"],
  ["wyze", "Wyze", "https://www.wyze.com"],
  ["blink", "Blink", "https://blinkforhome.com"],
  ["honeywell-home", "Honeywell Home", "https://www.honeywellhome.com"],
  ["homey", "Homey", "https://homey.app"],
  ["xiaomi", "Xiaomi", "https://www.mi.com/global"],
  ["sonos", "Sonos", "https://www.sonos.com"],
  ["philips-hue", "Philips Hue", "https://www.philips-hue.com"],
  ["aqara", "Aqara", "https://www.aqara.com"],
  ["ikea", "IKEA", "https://www.ikea.com"],
  ["google-nest", "Google Nest", "https://store.google.com"],
  ["ring", "Ring", "https://ring.com"],
  ["eve", "Eve Systems", "https://www.evehome.com"],
  ["lutron", "Lutron", "https://www.lutron.com"],
  ["shelly", "Shelly", "https://www.shelly.com"],
  ["tapo", "Tapo", "https://www.tapo.com"],
  ["nanoleaf", "Nanoleaf", "https://nanoleaf.me"],
];

export const BRAND_LOGO_PLAN = BRAND_ROWS.map(([slug, name, officialSite]) => ({
  brandSlug: slug,
  brandName: name,
  officialSite,
  mediaType: "logo",
  status: "not_acquired",
  publishable: false,
  sourceRoute:
    "Official press/media/trademark resources reached from officialSite; record exact source + terms URLs before download.",
  licenceBasis:
    "Nominative identification only; no endorsement; unaltered; contain-fit; remove on objection. If terms forbid/unclear, do not use.",
  permissionReference: null,
  licenceEvidenceUrl: null,
  alt: `${name} logo`,
  fallback: "Current initial-letter tile (brands index, brand page, homepage).",
  identityNote:
    "Confirm parent-brand vs product-line mark (e.g. Echo/HomePod/SmartThings/Hue/Nest/Tapo) before acquiring; plain text name is always acceptable.",
}));
