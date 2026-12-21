/**
 * Worldwide smart-home directory configuration.
 *
 * Discovery is OFF unless an operator explicitly enables a source.
 * Every source below is free to read, but "free to read" is not a
 * licence to republish: each entry records what the data may be used
 * for here. In all cases the output is a staging candidate only —
 * nothing in this module can publish, approve, or index anything.
 */

export const DIRECTORY_ENTITY_TYPES = ["brand", "product"];

/** Listing tiers. Only `detailed` may ever be indexable. */
export const LISTING_TIERS = ["staging", "basic", "detailed"];

/**
 * Canonical smart-home product types (slugs already used by the
 * catalogue / SMART_HOME_TYPES). Discovery adapters map their own
 * vocabulary onto these; an unmapped type is quarantined, never
 * guessed into a type.
 */
export const DIRECTORY_PRODUCT_TYPES = [
  "smart-hub",
  "smart-lighting",
  "security-camera",
  "smart-lock",
  "smart-thermostat",
  "smart-sensor",
  "smart-switch",
  "smart-controller",
  "home-automation-device",
  "smart-security-accessory",
  "smart-appliance",
];

export const DIRECTORY_ECOSYSTEMS = [
  "alexa",
  "apple-home",
  "google-home",
  "smartthings",
  "matter",
  "thread",
  "zigbee",
  "z-wave",
  "wi-fi",
  "bluetooth",
  "home-assistant",
];

/**
 * Free discovery sources. `enabledByDefault` is always false: an
 * operator enables one source at a time via
 * DIRECTORY_DISCOVERY_SOURCES (comma-separated ids) after checking
 * the source's current terms. `republish` describes the strongest
 * use allowed without further review; staging/provenance use is
 * always allowed because staging is private.
 */
export const DISCOVERY_SOURCES = [
  {
    id: "wikidata",
    name: "Wikidata",
    kind: "api",
    entityTypes: ["brand", "product"],
    hosts: ["www.wikidata.org", "query.wikidata.org"],
    licence: "CC0-1.0 (structured data)",
    attributionRequired: false,
    republish: "facts-with-provenance",
    auth: "none; descriptive User-Agent required",
    // Conservative self-imposed pacing, well inside published limits.
    maxRequestsPerMinute: 30,
    notes:
      "Brand identity, foundation year, headquarters, official website. " +
      "Community-edited: corroborate identity facts against the official " +
      "site before a detailed profile is approved.",
  },
  {
    id: "matter-dcl",
    name: "CSA Matter Distributed Compliance Ledger",
    kind: "registry",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "verify current CSA terms before enabling",
    attributionRequired: true,
    republish: "staging-only-until-terms-verified",
    auth: "none for public reads (confirm at enablement)",
    maxRequestsPerMinute: 10,
    notes:
      "Authoritative for Matter vendor/product IDs and certification " +
      "status per software version. No endpoint is hard-coded here: the " +
      "operator supplies the verified read endpoint in " +
      "DIRECTORY_MATTER_DCL_ENDPOINT after checking CSA terms.",
  },
  {
    id: "open-products-facts",
    name: "Open Products Facts",
    kind: "api",
    entityTypes: ["product"],
    hosts: ["world.openproductsfacts.org"],
    licence: "ODbL-1.0 (database), DbCL (contents), CC BY-SA (images)",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none; descriptive User-Agent required",
    maxRequestsPerMinute: 10,
    notes:
      "Barcode-keyed identity hints only. ODbL share-alike makes bulk " +
      "republication a legal decision, so records stay in staging and " +
      "images are never imported. Prefer official exports over API " +
      "scraping for any bulk work.",
  },
  {
    id: "home-assistant-manifests",
    name: "Home Assistant integration manifests",
    kind: "dataset",
    entityTypes: ["brand"],
    hosts: [],
    licence: "per-repository; brand names/logos remain trademarks",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public repositories",
    maxRequestsPerMinute: 10,
    notes:
      "Integration domain/name/documentation hints that a brand exists " +
      "and is automatable. Never import brand logos from this source; " +
      "logo use is governed by the media/provenance plan, not discovery.",
  },
  {
    id: "zigbee2mqtt-devices",
    name: "Zigbee2MQTT supported devices dataset",
    kind: "dataset",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "dataset licence to verify at enablement; brand names are trademarks",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public repository/dataset export",
    maxRequestsPerMinute: 10,
    notes:
      "Largest open Zigbee model catalogue: vendor + model identity hints " +
      "for staging de-dupe and completeness audits. Support in " +
      "Zigbee2MQTT is not a manufacturer compatibility claim and never " +
      "seeds a spec; detailed facts still come from official sources. " +
      "Never import device images from this source.",
  },
  {
    id: "zha-device-handlers",
    name: "ZHA device handlers (zigpy) dataset",
    kind: "dataset",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "per-repository licence; brand names are trademarks",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public repositories",
    maxRequestsPerMinute: 10,
    notes:
      "Manufacturer/model signature hints for Zigbee devices not in " +
      "other datasets. Staging identity only; no specs, no images.",
  },
  {
    id: "tasmota-templates",
    name: "Tasmota device templates dataset",
    kind: "dataset",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "dataset licence to verify at enablement; brand names are trademarks",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public dataset",
    maxRequestsPerMinute: 10,
    notes:
      "Wi-Fi/ESP device identity hints, heavily white-label/Tuya-adjacent: " +
      "quality gate must quarantine generic clones instead of seeding " +
      "them as brands. Staging only.",
  },
  {
    id: "esphome-devices",
    name: "ESPHome Devices dataset",
    kind: "dataset",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "devices repo GPL-3.0; extract facts only",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public repository",
    maxRequestsPerMinute: 10,
    notes:
      "Brand/model/type facts only; never copy config YAML, descriptions " +
      "or images into a published database. Overlaps Tasmota list.",
  },
  {
    id: "theengs-decoder",
    name: "Theengs Decoder / OpenMQTTGateway device list",
    kind: "dataset",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "GPL-3.0; extract facts only",
    attributionRequired: true,
    republish: "staging-only",
    auth: "none for public repositories",
    maxRequestsPerMinute: 10,
    notes:
      "BLE sensor identity hints (Govee, Xiaomi, SwitchBot...). Facts " +
      "only; decoder definitions are not republished.",
  },
  {
    id: "eu-eprel",
    name: "EU EPREL energy-label register",
    kind: "api",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "public API terms: value-added redistribution permitted, raw dataset resale prohibited",
    attributionRequired: true,
    republish: "facts-with-provenance",
    auth: "free public API key for search/list",
    maxRequestsPerMinute: 10,
    notes:
      "Official EU source for smart appliances/AC/light sources: brand, " +
      "model ID, energy class, GTIN where present. Publish value-added " +
      "profiles with attribution; never offer raw EPREL dumps.",
  },
  {
    id: "fcc-eas",
    name: "FCC Equipment Authorization (grantee data)",
    kind: "api",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "US government public records; exhibits/manuals remain applicant copyright",
    attributionRequired: true,
    republish: "facts-with-provenance",
    auth: "none for official API/open data",
    maxRequestsPerMinute: 10,
    notes:
      "Grantee/company + FCC ID + grant facts for US-market brand/model " +
      "discovery. Link exhibits, never copy manuals/photos, never " +
      "republish contact names/addresses. Noisy: many module/OEM records.",
  },
  {
    id: "zwave-catalogue",
    name: "Z-Wave Alliance Certified Product Guide",
    kind: "manual-reference",
    entityTypes: ["brand", "product"],
    hosts: ["products.z-wavealliance.org"],
    licence: "no public API/licence verified",
    attributionRequired: true,
    republish: "manual-verification-only",
    auth: "public web catalogue",
    maxRequestsPerMinute: 0,
    notes:
      "Human verification reference for Z-Wave certification, frequency " +
      "region and command classes. No automated fetching/scraping is " +
      "implemented or permitted by this configuration.",
  },
  {
    id: "official-manufacturer",
    name: "Official manufacturer site",
    kind: "manual-reference",
    entityTypes: ["brand", "product"],
    hosts: [],
    licence: "facts only; copy/images not republished without rights",
    attributionRequired: true,
    republish: "verified-facts-with-source-link",
    auth: "public pages, robots/terms respected",
    maxRequestsPerMinute: 0,
    notes:
      "The deciding source for detailed profiles, specifications and " +
      "compatibility claims. Entered/verified by a human reviewer; " +
      "discovery never scrapes manufacturer sites automatically.",
  },
];

export const QUALITY_GATE = {
  /** Minimum score (0-100) for a human to consider a basic listing. */
  basicMinScore: 60,
  /** Minimum score for a human to consider detailed research. */
  detailedMinScore: 80,
  /** Identity facts older than this need re-verification. */
  maxSourceAgeDays: 365,
  /** Basic listings are always noindex and out of the sitemap. */
  basicIndexable: false,
  /** Hard invariant: discovery output is never auto-published. */
  autoPublish: false,
};

export function getDiscoverySource(id) {
  return DISCOVERY_SOURCES.find((source) => source.id === id) ?? null;
}

/**
 * Which sources an operator has enabled, from an env-style string.
 * Unknown ids are ignored (fail closed), manual-reference sources
 * can never be "enabled" for automated fetching.
 * @param {string|undefined|null} raw DIRECTORY_DISCOVERY_SOURCES value
 * @returns {string[]} enabled automated source ids
 */
export function enabledDiscoverySources(raw) {
  if (!raw) return [];
  const requested = new Set(
    String(raw)
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean),
  );
  return DISCOVERY_SOURCES.filter(
    (source) =>
      requested.has(source.id) && source.kind !== "manual-reference",
  ).map((source) => source.id);
}

/** Host allowlist for automated discovery fetches (SSRF guard). */
export function isAllowedDiscoveryHost(hostname) {
  const host = String(hostname ?? "").toLowerCase();
  return DISCOVERY_SOURCES.some((source) => source.hosts.includes(host));
}
