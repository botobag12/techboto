/**
 * Shared listing filters for the Smart Home directory indexes
 * (/products, /brands, /categories, /search and the directory API).
 *
 * One parser, one matcher, one URL builder, so a filtered view is
 * shareable and behaves identically everywhere. Pure functions only:
 * pages fetch detailed (Supabase/Sanity) and basic (approved staging)
 * listings, normalise each to the facet shape below, then filter,
 * sort and paginate here. Filtering a few hundred in-memory rows is
 * deliberately cheaper than a query per filter combination, and the
 * page size cap keeps rendered HTML small (performance rule).
 *
 * Facet shape (all optional except name/slug/tier):
 * { name, slug, tier: "detailed"|"basic", brandSlug, brandName,
 *   typeSlug, protocols: string[], ecosystems: string[],
 *   pricePosition: string|null, countries: string[],
 *   searchText: string, sortName: string, productCount: number }
 *
 * Honesty rules:
 * - Protocol/ecosystem facets come only from verified specs
 *   (detailed) or the approved basic-listing record. Unknown is
 *   never treated as supported: choosing a filter excludes rows
 *   with no recorded value.
 * - Price is the relative price_position band only. Exact prices
 *   are backend-only and never rendered or filtered on publicly.
 * - Availability is recorded country availability (GB/US/...).
 *   "international" means recorded in more than one country or
 *   recorded outside GB/US. UK/USA/international article targeting
 *   stays backend-only and is never a public claim.
 */

export const PROTOCOL_FILTERS = [
  ["matter", "Matter"],
  ["thread", "Thread"],
  ["zigbee", "Zigbee"],
  ["z-wave", "Z-Wave"],
  ["wi-fi", "Wi-Fi"],
  ["bluetooth", "Bluetooth"],
];

export const ECOSYSTEM_FILTERS = [
  ["alexa", "Amazon Alexa"],
  ["apple-home", "Apple Home"],
  ["google-home", "Google Home"],
  ["smartthings", "Samsung SmartThings"],
];

export const PRICE_FILTERS = [
  ["cheaper", "Lower priced"],
  ["similar", "Mid priced"],
  ["more_expensive", "Higher priced"],
];

export const AVAILABILITY_FILTERS = [
  ["uk", "United Kingdom"],
  ["us", "United States"],
  ["international", "International"],
];

export const TIER_FILTERS = [
  ["detailed", "Detailed profiles"],
  ["basic", "Basic listings"],
];

export const SORT_OPTIONS = [
  ["name-asc", "Name A–Z"],
  ["name-desc", "Name Z–A"],
  ["brand-asc", "Brand A–Z"],
  ["products-desc", "Most products"],
];

export const PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 48;

const PROTOCOL_ALIASES = {
  matter: ["matter"],
  thread: ["thread"],
  zigbee: ["zigbee"],
  "z-wave": ["z-wave", "zwave", "z wave"],
  "wi-fi": ["wi-fi", "wifi", "wi fi", "802.11"],
  bluetooth: ["bluetooth", "ble"],
};

const ECOSYSTEM_ALIASES = {
  alexa: ["alexa", "amazon alexa", "echo"],
  "apple-home": ["apple home", "homekit", "apple homekit", "siri"],
  "google-home": ["google home", "google assistant", "nest"],
  smartthings: ["smartthings", "samsung smartthings"],
};

function clean(value, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function pick(value, allowed) {
  const v = clean(value).toLowerCase();
  return allowed.some(([slug]) => slug === v) ? v : "";
}

/**
 * Parse listing search params into validated filters. Unknown
 * values are dropped, never echoed into queries or URLs.
 * @param {object} [params] raw searchParams object
 * @param {object} [options]
 * @param {string[]} [options.typeSlugs] allowed product-type slugs
 * @param {string[]} [options.brandSlugs] allowed brand slugs
 * @returns {object} filters
 */
export function parseListingFilters(params = {}, options = {}) {
  const typeSlugs = options.typeSlugs ?? [];
  const brandSlugs = options.brandSlugs ?? [];
  const type = clean(params.type).toLowerCase();
  const brand = clean(params.brand).toLowerCase();
  const page = Number.parseInt(params.page, 10);
  const perPage = Number.parseInt(params.perPage, 10);
  return {
    q: clean(params.q, 200),
    brand: brandSlugs.length && !brandSlugs.includes(brand) ? "" : brand,
    type: typeSlugs.length && !typeSlugs.includes(type) ? "" : type,
    protocol: pick(params.protocol, PROTOCOL_FILTERS),
    ecosystem: pick(params.ecosystem, ECOSYSTEM_FILTERS),
    price: pick(params.price, PRICE_FILTERS),
    availability: pick(params.availability, AVAILABILITY_FILTERS),
    tier: pick(params.tier, TIER_FILTERS),
    sort: pick(params.sort, SORT_OPTIONS) || "name-asc",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 1000) : 1,
    perPage:
      Number.isFinite(perPage) && perPage > 0
        ? Math.min(perPage, MAX_PAGE_SIZE)
        : PAGE_SIZE,
  };
}

/** @param {object} filters @returns {number} active filter count (excl. sort/page) */
export function activeFilterCount(filters) {
  return ["q", "brand", "type", "protocol", "ecosystem", "price", "availability", "tier"]
    .filter((key) => filters[key]).length;
}

function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matchesAliases(values, aliases) {
  const haystack = (values ?? []).map(normalize);
  return aliases.some((alias) =>
    haystack.some((value) => value === normalize(alias) || value.includes(normalize(alias))),
  );
}

/**
 * Does a normalised listing row match every active filter?
 * @param {object} item facet-shaped row
 * @param {object} filters parsed filters
 * @returns {boolean}
 */
export function matchesListingFilters(item, filters) {
  if (filters.q) {
    const hay = normalize(item.searchText ?? `${item.name} ${item.brandName ?? ""}`);
    const words = normalize(filters.q).split(" ").filter(Boolean);
    if (!words.every((word) => hay.includes(word))) return false;
  }
  if (filters.brand && item.brandSlug !== filters.brand && item.slug !== filters.brand) return false;
  if (filters.type && item.typeSlug !== filters.type) return false;
  if (filters.tier && item.tier !== filters.tier) return false;
  if (filters.protocol && !matchesAliases(item.protocols, PROTOCOL_ALIASES[filters.protocol])) return false;
  if (filters.ecosystem && !matchesAliases(item.ecosystems, ECOSYSTEM_ALIASES[filters.ecosystem])) return false;
  if (filters.price && item.pricePosition !== filters.price) return false;
  if (filters.availability) {
    const countries = (item.countries ?? []).map((c) => String(c).toUpperCase());
    if (!countries.length) return false;
    if (filters.availability === "uk" && !countries.includes("GB")) return false;
    if (filters.availability === "us" && !countries.includes("US")) return false;
    if (
      filters.availability === "international" &&
      !(countries.length > 1 || countries.some((c) => c !== "GB" && c !== "US"))
    ) return false;
  }
  return true;
}

/**
 * Filter + sort + paginate facet rows. Returns the page slice and
 * totals; page is clamped to the available range.
 * @param {object[]} items
 * @param {object} filters
 * @returns {{items: object[], total: number, page: number, totalPages: number}}
 */
export function applyListingFilters(items, filters) {
  const filtered = (items ?? []).filter((item) => matchesListingFilters(item, filters));
  const byName = (a, b) =>
    String(a.sortName ?? a.name).localeCompare(String(b.sortName ?? b.name));
  const sorted = [...filtered].sort((a, b) => {
    if (filters.sort === "name-desc") return byName(b, a);
    if (filters.sort === "brand-asc") {
      return String(a.brandName ?? a.name).localeCompare(String(b.brandName ?? b.name)) || byName(a, b);
    }
    if (filters.sort === "products-desc") {
      return (b.productCount ?? 0) - (a.productCount ?? 0) || byName(a, b);
    }
    return byName(a, b);
  });
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.perPage));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * filters.perPage;
  return { items: sorted.slice(start, start + filters.perPage), total, page, totalPages };
}

/**
 * Shareable URL for a filtered listing view. Defaults are omitted
 * so the clean canonical URL stays /products, /brands, etc.
 * @param {string} base path, e.g. "/products"
 * @param {object} filters parsed filters
 * @param {object} [overrides] filter values to change ("" clears)
 * @returns {string}
 */
export function buildListingHref(base, filters, overrides = {}) {
  const merged = { ...filters, ...overrides };
  const query = new URLSearchParams();
  for (const key of ["q", "brand", "type", "protocol", "ecosystem", "price", "availability", "tier"]) {
    if (merged[key]) query.set(key, merged[key]);
  }
  if (merged.sort && merged.sort !== "name-asc") query.set("sort", merged.sort);
  if (merged.page && merged.page > 1) query.set("page", String(merged.page));
  if (merged.perPage && merged.perPage !== PAGE_SIZE) query.set("perPage", String(merged.perPage));
  const qs = query.toString();
  return qs ? `${base}?${qs}` : base;
}

/**
 * Facet values from verified spec rows (detailed products).
 * Spec keys: protocols, matter_support, voice_assistants,
 * smart_home_platforms. Values may be text, JSON list or boolean.
 * @param {Array<{key: string, value_text?: string, value_json?: unknown, value_boolean?: boolean, value_display?: string}>} specs
 * @returns {{protocols: string[], ecosystems: string[]}}
 */
export function facetsFromSpecs(specs) {
  const protocols = [];
  const ecosystems = [];
  const push = (list, value) => {
    if (Array.isArray(value)) value.forEach((v) => push(list, v));
    else if (typeof value === "string" && value.trim()) {
      value.split(/[,;/]/).forEach((part) => {
        const v = part.trim();
        if (v && !list.includes(v)) list.push(v);
      });
    }
  };
  for (const spec of specs ?? []) {
    const value = spec.value_json ?? spec.value_text ?? spec.value_display;
    if (spec.key === "protocols") push(protocols, value);
    if (spec.key === "matter_support" && (spec.value_boolean === true || /^(yes|true|supported)/i.test(String(value ?? "")))) {
      push(protocols, "Matter");
    }
    if (spec.key === "voice_assistants" || spec.key === "smart_home_platforms") {
      push(ecosystems, value);
    }
  }
  return { protocols, ecosystems };
}
