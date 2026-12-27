/**
 * TechBoto multi-site configuration.
 *
 * One codebase serves separate category websites. The deployed Worker
 * selects its site with NEXT_PUBLIC_TECHBOTO_SITE (also accepted as
 * TECHBOTO_SITE server-side). Smart Home is the default so existing
 * production behaviour is unchanged when no site value is set.
 */

export const SMART_HOME_TYPES = [
  ["smart-hub", "Controllers & hubs", "Alexa, Apple Home, Google Home, SmartThings and bridges"],
  ["smart-lighting", "Lighting", "Bulbs, switches, strips and scenes"],
  ["security-camera", "Security & cameras", "Cameras, video doorbells and alarms"],
  ["smart-lock", "Locks & access", "Smart locks and entry control"],
  ["smart-thermostat", "Climate", "Thermostats, heating and air quality"],
  ["smart-sensor", "Sensors", "Motion, contact, leak and presence"],
  ["smart-switch", "Energy & switches", "Plugs, switches, dimmers and monitoring"],
  ["smart-controller", "Controllers & remotes", "Remotes and scene controllers"],
  ["home-automation-device", "Automation", "Bridges and automation devices"],
  ["smart-security-accessory", "Security accessories", "Locks, cameras and security sensors"],
  ["smart-appliance", "Appliances", "Connected home appliances"],
];

export const NAS_TYPES = [
  ["nas-device", "NAS devices", "Home, business and all-flash network-attached storage"],
  ["home-server", "Home servers", "Mini PCs and servers for Docker, VMs and media"],
  ["storage-expansion-unit", "DAS & expansion", "Direct-attached storage and NAS expansion units"],
  ["nas-hard-drive", "NAS hard drives", "CMR drives built for RAID and always-on use"],
  ["internal-hdd", "Internal hard drives", "SATA and SAS drives for storage systems"],
  ["sata-ssd", "SATA SSDs", "2.5-inch solid-state storage"],
  ["nvme-ssd", "NVMe SSDs & cache", "M.2 storage, cache and all-flash pools"],
  ["external-hdd", "External storage", "Portable and desktop backup drives"],
  ["network-card", "Network cards & switches", "2.5GbE, 10GbE and faster storage networking"],
  ["backup-system", "Backup systems", "Backup appliances and surveillance storage"],
];

export const SITE_CONFIGS = {
  "smart-home": {
    key: "smart-home",
    categorySlug: "smart-home",
    name: "Smart Home",
    fullName: "TechBoto Smart Home",
    shortName: "Smart Home",
    contactSubject: "[TechBoto Smart Home] Website enquiry",
    canonicalUrl: "https://www.techboto.com",
    productionHosts: ["www.techboto.com", "techboto.com"],
    workerName: "techboto-pilot",
    cacheBucket: "techboto-pilot-response-store-cache-bodies",
    cachePrefix: "smart-home",
    analyticsKey: "smart-home",
    types: SMART_HOME_TYPES,
    heroImage: "/images/categories/smart-home.jpg",
    bannerImage: "/images/banners/categories.webp",
    compareBannerImage: "/images/banners/compare.webp",
    compatibilityBannerImage: "/images/banners/compatibility.webp",
    searchPlaceholder: "Search smart home…",
    description:
      "Discover smart home brands and products worldwide, compare specifications, and check compatibility with the home you already have.",
    homeTitle: "TechBoto — Smart Home Information Centre",
    footerSummary:
      "The smart home information centre: 100 brands, 1,534 products, descriptions, guides, blogs, comparisons and compatibility. Not a store.",
  },
  "nas-storage": {
    key: "nas-storage",
    categorySlug: "nas-storage",
    name: "NAS & Storage",
    fullName: "TechBoto NAS & Storage",
    shortName: "NAS",
    contactSubject: "[TechBoto NAS] Website enquiry",
    canonicalUrl: "https://nas.techboto.com",
    productionHosts: ["nas.techboto.com"],
    workerName: "techboto-nas",
    cacheBucket: "techboto-nas-response-store-cache-bodies",
    cachePrefix: "nas-storage",
    analyticsKey: "nas-storage",
    types: NAS_TYPES,
    heroImage: "/images/categories/nas-storage.jpg",
    bannerImage: "/images/banners/nas.webp",
    compareBannerImage: "/images/banners/nas.webp",
    compatibilityBannerImage: "/images/banners/nas.webp",
    searchPlaceholder: "Search NAS, drives or brands…",
    description:
      "Discover NAS devices, home servers, drives and storage expansion worldwide, compare specifications, and check drive, RAID, network and media compatibility before you buy.",
    homeTitle: "TechBoto NAS & Storage — NAS Information Centre",
    footerSummary:
      "The NAS and storage information centre: brands, products, specifications, comparisons and compatibility checks for drives, RAID, networking and media. Not a store.",
  },
};

export function resolveSiteKey(value) {
  return value === "nas-storage" ? "nas-storage" : "smart-home";
}

export function getSiteConfig(value) {
  const envValue =
    value ??
    (typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_TECHBOTO_SITE || process.env.TECHBOTO_SITE
      : undefined);
  return SITE_CONFIGS[resolveSiteKey(envValue)];
}

export const SITE = getSiteConfig();
export const IS_NAS_SITE = SITE.key === "nas-storage";

/**
 * Shared contact inbox for every TechBoto site. The address is only
 * ever used inside the mailto link (icon link, never printed as
 * visible text); the pre-filled subject tag identifies which site
 * the enquiry came from.
 */
export const CONTACT_EMAIL = "rahathussain.projects@gmail.com";

/**
 * Build the site-aware contact mailto link with a URL-encoded,
 * site-tagged subject, e.g. "[TechBoto NAS] Website enquiry".
 * @param {string} [value] Site key; defaults to the deployed site
 *   (NEXT_PUBLIC_TECHBOTO_SITE / TECHBOTO_SITE), Smart Home if unset.
 * @returns {string} mailto href for the contact icon link.
 */
export function getContactMailto(value) {
  const site = getSiteConfig(value);
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(site.contactSubject)}`;
}

export const CONTACT_MAILTO = getContactMailto();
