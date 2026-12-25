import { NAS_SEED_CATEGORY } from "./seed-data.js";
import { NAS_BATCH1_A_BRANDS, NAS_BATCH1_A_PRODUCTS } from "./batch1-a.js";
import { NAS_BATCH1_B_BRANDS, NAS_BATCH1_B_PRODUCTS } from "./batch1-b.js";
import { NAS_BATCH1_C_BRANDS, NAS_BATCH1_C_PRODUCTS } from "./batch1-c.js";
import { NAS_BATCH2_A_BRANDS, NAS_BATCH2_A_PRODUCTS } from "./batch2-a.js";
import { NAS_BATCH2_B_BRANDS, NAS_BATCH2_B_PRODUCTS } from "./batch2-b.js";
import { NAS_BATCH2_C_BRANDS, NAS_BATCH2_C_PRODUCTS } from "./batch2-c.js";
import { NAS_BRAND_PROFILES } from "./brand-profiles.js";
import {
  NAS_BRAND_LOGO_OVERRIDES,
  NAS_PRODUCT_MEDIA_OVERRIDES,
} from "./media-overrides.js";
import {
  buildBrandListingRows,
  buildProductListingRows,
} from "../directory/listing-rows.js";
import { mediaDisplay, mediaProvenanceText } from "../products/media.js";
import { getKeyFeatures } from "../products/key-features.js";
import { searchCatalogue } from "../search/catalogue-search.js";
import { NAS_TYPES } from "../site-config.js";

/**
 * NAS catalogue: 225 detailed products across 20 brands (Batch 1:
 * 156 products / 10 brands; Batch 2: 69 products / 10 brands),
 * approved by Rahat on 2026-12-24 and researched from official
 * manufacturer sources. Exact prices and regional availability are
 * backend-only and are not imported here. Exact official images
 * and logos were completed for every product and brand on
 * 2026-12-24 (media-overrides.js); no substitutes are used.
 */
export const NAS_CATEGORY_SLUG = "nas-storage";
export const NAS_PRODUCT_TYPE_SLUG = "nas-device";
export const NAS_EVIDENCE_TIER = "detailed";
export const NAS_VERIFICATION_STATUS = "detailed";
export const NAS_EVIDENCE_LABEL = "Detailed profile — official sources checked 2026-12-24";
/** Evidence tier for a catalogue batch. */
function evidenceTierFor(batch) { return batch?.startsWith("2") ? "detailed-batch2" : "detailed-batch1"; }
/** Evidence label for a catalogue batch. */
function evidenceLabelFor(batch) { return `Detailed Batch ${batch?.startsWith("2") ? "2" : "1"} profile — official sources checked 2026-12-24`; }

export const NAS_CATEGORY = {
  id: NAS_CATEGORY_SLUG,
  uuid: NAS_SEED_CATEGORY.id,
  slug: NAS_CATEGORY_SLUG,
  name: NAS_SEED_CATEGORY.name,
  shortName: NAS_SEED_CATEGORY.short_name,
  short_name: NAS_SEED_CATEGORY.short_name,
  description: NAS_SEED_CATEGORY.description,
  iconKey: NAS_SEED_CATEGORY.icon_key,
  href: `/categories/${NAS_CATEGORY_SLUG}`,
};

export const NAS_PRODUCT_TYPES = NAS_TYPES.map(([slug, name, description]) => ({
  id: slug,
  slug,
  name,
  description,
  categorySlug: NAS_CATEGORY_SLUG,
  category_id: NAS_CATEGORY_SLUG,
}));
export const NAS_PRODUCT_TYPE = NAS_PRODUCT_TYPES.find((type) => type.slug === NAS_PRODUCT_TYPE_SLUG);
const typeBySlug = new Map(NAS_PRODUCT_TYPES.map((type) => [type.slug, type]));

const RAW_BRANDS = [
  ...NAS_BATCH1_A_BRANDS.map((brand) => ({ ...brand, batch: "1-a" })),
  ...NAS_BATCH1_B_BRANDS.map((brand) => ({ ...brand, batch: "1-b" })),
  ...NAS_BATCH1_C_BRANDS.map((brand) => ({ ...brand, batch: "1-c" })),
  ...NAS_BATCH2_A_BRANDS.map((brand) => ({ ...brand, batch: "2-a" })),
  ...NAS_BATCH2_B_BRANDS.map((brand) => ({ ...brand, batch: "2-b" })),
  ...NAS_BATCH2_C_BRANDS.map((brand) => ({ ...brand, batch: "2-c" })),
];
const RAW_PRODUCTS = [
  ...NAS_BATCH1_A_PRODUCTS.map((product) => ({ ...product, batch: "1-a" })),
  ...NAS_BATCH1_B_PRODUCTS.map((product) => ({ ...product, batch: "1-b" })),
  ...NAS_BATCH1_C_PRODUCTS.map((product) => ({ ...product, batch: "1-c" })),
  ...NAS_BATCH2_A_PRODUCTS.map((product) => ({ ...product, batch: "2-a" })),
  ...NAS_BATCH2_B_PRODUCTS.map((product) => ({ ...product, batch: "2-b" })),
  ...NAS_BATCH2_C_PRODUCTS.map((product) => ({ ...product, batch: "2-c" })),
].map((product) => ({
  ...product,
  media: product.media ?? NAS_PRODUCT_MEDIA_OVERRIDES[product.slug] ?? null,
}));
for (const brand of RAW_BRANDS) {
  brand.logo = brand.logo ?? NAS_BRAND_LOGO_OVERRIDES[brand.slug] ?? null;
}

const SPEC_KEY_ALIASES = {
  cpu: "cpu_model",
  processor: "cpu_model",
  raid: "supported_raid",
  raid_levels: "supported_raid",
  network: "network_ports",
  ports: "network_ports",
  usb: "usb_ports",
  pcie: "pcie_slots",
  noise: "noise_level_db",
  max_raw_capacity: "max_raw_capacity_tb",
  maximum_raw_capacity: "max_raw_capacity_tb",
  max_memory: "max_memory_gb",
  maximum_memory: "max_memory_gb",
  system_memory: "memory_gb",
  memory: "memory_gb",
  recording: "recording_technology",
  endurance: "endurance_tbw",
  warranty: "warranty_years",
  power: "power_consumption_w",
  os: "operating_system",
  interface: "drive_interface",
  host_interface: "host_connection",
  capacity: "capacity_tb",
};
const KEY_SPECS = new Set([
  "drive_bays", "supported_drive_types", "drive_interface", "supported_raid",
  "network_ports", "max_network_speed_gbps", "capacity_tb", "capacity_variants",
  "form_factor", "recording_technology", "host_connection",
]);
const PRICE_POSITION_MAP = {
  budget: "cheaper",
  "entry-level": "cheaper",
  "mid-range": "similar",
  "upper mid-range": "similar",
  premium: "more_expensive",
  flagship: "more_expensive",
};

function normalizedSpecKey(key) {
  return SPEC_KEY_ALIASES[key] ?? key;
}
function displayValue(value, display) {
  if (display) return String(display);
  if (Array.isArray(value)) return value.join("; ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value === null || value === undefined ? null : String(value);
}
function inferDataType(values) {
  if (values.every((value) => typeof value === "number")) return "number";
  if (values.every((value) => typeof value === "boolean")) return "boolean";
  if (values.every((value) => Array.isArray(value))) return "list";
  return "text";
}

// One definition per normalized recorded spec key. Missing values stay
// absent/null downstream and compare as Not specified, never as a win.
const definitionMap = new Map();
for (const product of RAW_PRODUCTS) {
  for (const spec of product.specs ?? []) {
    const key = normalizedSpecKey(spec.key);
    const existing = definitionMap.get(key) ?? {
      id: key,
      key,
      label: spec.label ?? key.replace(/_/g, " "),
      area: "Specifications",
      values: [],
      unit: null,
      enum_values: null,
      list_element_type: null,
      is_comparable: true,
      is_key_spec: KEY_SPECS.has(key),
      higher_is_better: null,
      difference_threshold_pct: null,
      display_order: definitionMap.size + 1,
      help_text: null,
      categorySlug: NAS_CATEGORY_SLUG,
    };
    existing.values.push(spec.value);
    definitionMap.set(key, existing);
  }
}
export const NAS_SPEC_DEFINITIONS = [...definitionMap.values()].map(({ values, ...definition }) => ({
  ...definition,
  data_type: inferDataType(values),
}));
const definitionByKey = new Map(NAS_SPEC_DEFINITIONS.map((definition) => [definition.key, definition]));

function enrichMedia(product) {
  const media = product.media;
  if (!media) return null;
  const folder = media.mediaFolder ?? `nas-batch${product.batch}`;
  const enriched = {
    ...media,
    id: `${product.slug}:primary-media`,
    product_id: product.slug,
    media_type: "product",
    is_primary: true,
    is_ai_generated: false,
    storage_path: `products/${folder}/${media.filename}`,
    src: `/images/products/${folder}/${media.filename}`,
  };
  enriched.provenanceText = mediaProvenanceText(enriched);
  enriched.provenance = {
    sourceName: media.source_name ?? null,
    originalUrl: media.original_url ?? null,
    licence: media.licence ?? null,
    licenceEvidenceUrl: media.licence_evidence_url ?? null,
    permissionReference: media.permission_reference ?? null,
    commercialUseAllowed: media.commercial_use_allowed ?? null,
    attributionRequired: media.attribution_required ?? null,
    attributionText: media.attribution_text ?? null,
  };
  const display = mediaDisplay(enriched, product.name);
  enriched.image = display
    ? {
        ...display,
        filename: media.filename,
        originalUrl: media.original_url ?? null,
        sourceName: media.source_name ?? null,
        licence: media.licence ?? null,
        licenceEvidenceUrl: media.licence_evidence_url ?? null,
        permissionReference: media.permission_reference ?? null,
        commercialUseAllowed: media.commercial_use_allowed ?? null,
      }
    : null;
  return enriched;
}

function enrichLogo(brand) {
  if (!brand.logo) return null;
  const folder = brand.logo.mediaFolder ?? `nas-batch${brand.batch}`;
  const media = {
    ...brand.logo,
    id: `${brand.slug}:logo-media`,
    brand_id: brand.slug,
    media_type: "logo",
    is_primary: true,
    is_ai_generated: false,
    storage_path: `brands/${folder}/${brand.logo.filename}`,
    src: `/images/brands/${folder}/${brand.logo.filename}`,
  };
  const display = mediaDisplay(media, brand.name);
  return {
    media,
    image: display
      ? {
          ...display,
          alt: brand.logo.alt_text || `${brand.name} logo`,
          filename: brand.logo.filename,
          originalUrl: brand.logo.original_url ?? null,
          sourceName: brand.logo.source_name ?? null,
          licence: brand.logo.licence ?? null,
          licenceEvidenceUrl: brand.logo.licence_evidence_url ?? null,
          permissionReference: brand.logo.permission_reference ?? null,
          commercialUseAllowed: brand.logo.commercial_use_allowed ?? null,
          isIllustrative: false,
          illustrativeLabel: null,
        }
      : null,
  };
}

const rawBrandBySlug = new Map(RAW_BRANDS.map((brand) => [brand.slug, brand]));

function enrichProduct(product) {
  const brand = rawBrandBySlug.get(product.brandSlug);
  const type = typeBySlug.get(product.typeSlug) ?? NAS_PRODUCT_TYPE;
  const specs = (product.specs ?? []).map((spec) => {
    const key = normalizedSpecKey(spec.key);
    const definition = definitionByKey.get(key);
    return {
      key,
      originalKey: spec.key,
      label: spec.label ?? definition?.label ?? key,
      area: definition?.area ?? "Specifications",
      dataType: definition?.data_type ?? "text",
      unit: definition?.unit ?? null,
      isKeySpec: definition?.is_key_spec === true,
      isComparable: true,
      value: spec.value,
      display: spec.display ?? null,
      displayValue: displayValue(spec.value, spec.display),
      source: {
        title: spec.sourceTitle,
        url: spec.sourceUrl,
        type: "manufacturer_website",
        accessedAt: spec.accessedAt,
      },
      source_title: spec.sourceTitle,
      source_url: spec.sourceUrl,
      source_type: "manufacturer_website",
      accessed_at: spec.accessedAt,
    };
  });
  const specRows = specs.map((spec) => ({
    id: `${product.slug}:${spec.key}`,
    product_id: product.slug,
    spec_definition_id: spec.key,
    key: spec.key,
    value_text: typeof spec.value === "string" ? spec.value : null,
    value_number: typeof spec.value === "number" ? spec.value : null,
    value_boolean: typeof spec.value === "boolean" ? spec.value : null,
    value_json: Array.isArray(spec.value) ? spec.value : null,
    value_display: spec.display ?? spec.displayValue,
    is_verified: true,
    source_title: spec.source_title,
    source_url: spec.source_url,
    source_type: spec.source_type,
    accessed_at: spec.accessed_at,
  }));
  const specValues = Object.fromEntries(specs.map((spec) => [spec.key, spec.value]));
  const specDisplayValues = Object.fromEntries(
    NAS_SPEC_DEFINITIONS.map((definition) => [
      definition.key,
      specs.find((spec) => spec.key === definition.key)?.displayValue ?? null,
    ]),
  );
  const media = enrichMedia(product);
  const logo = brand ? enrichLogo(brand) : null;
  const displayName = brand && !product.name.toLowerCase().includes(brand.name.toLowerCase())
    ? `${brand.name} ${product.name}`
    : product.name;
  const pricePosition = PRICE_POSITION_MAP[product.pricePosition] ?? null;
  const profile = {
    title: displayName,
    slug: product.slug,
    modelNumber: product.model ?? null,
    summary: product.description ?? null,
    seoTitle: `${displayName} — specs, compatibility and our verdict`,
    seoDescription: product.tagline ?? product.description ?? null,
    verdict: product.verdict,
    strengths: product.strengths ?? [],
    considerations: product.considerations ?? [],
    setupRequirements: product.setup ?? [],
    compatibilityNotes: (product.compatibilityNotes ?? []).join("\n\n"),
    faqs: product.faqs ?? [],
    sources: (product.sources ?? []).map((source) => ({ ...source, official: true })),
    specifications: specs.map((spec) => ({ label: spec.label, value: spec.displayValue })),
    featuredImage: null,
    featuredImageProvenance: media?.provenanceText ?? null,
    verificationStatus: NAS_VERIFICATION_STATUS,
    lastVerifiedAt: "2026-12-24",
    protocols: [],
    ecosystems: [],
    countriesAvailable: [],
    productTypeSlug: product.typeSlug,
    pricePosition,
    priceClass: product.pricePosition ?? null,
  };
  const searchText = [
    displayName, product.name, product.model, brand?.name, type.name,
    product.tagline, product.description, "NAS", "network-attached storage",
    ...specs.map((spec) => `${spec.label} ${spec.displayValue ?? ""}`),
    ...(product.compatibilityNotes ?? []),
  ].filter(Boolean).join(" ");

  return {
    id: product.slug,
    slug: product.slug,
    name: product.name,
    displayName,
    model: product.model ?? null,
    tagline: product.tagline ?? null,
    description: product.description ?? null,
    summary: product.description ?? null,
    categorySlug: NAS_CATEGORY_SLUG,
    category_id: NAS_CATEGORY_SLUG,
    categoryUuid: NAS_SEED_CATEGORY.id,
    productTypeSlug: product.typeSlug,
    typeSlug: product.typeSlug,
    product_type_id: product.typeSlug,
    productType: type,
    brandSlug: product.brandSlug,
    brandName: brand?.name ?? product.brandSlug,
    brand: {
      id: product.brandSlug,
      slug: product.brandSlug,
      name: brand?.name ?? product.brandSlug,
      description: brand?.description ?? null,
      country_of_origin: brand?.country_of_origin ?? null,
      website_url: brand?.website_url ?? null,
      logo_media: logo?.media ?? null,
      sanityLogo: logo?.image ?? null,
      logo: logo?.image ?? null,
    },
    brands: { name: brand?.name ?? product.brandSlug, slug: product.brandSlug },
    releaseDate: null,
    release_date: null,
    pricePosition,
    price_position: pricePosition,
    priceClass: product.pricePosition ?? null,
    tier: "detailed",
    kind: "detailed",
    batch: product.batch,
    evidenceTier: evidenceTierFor(product.batch),
    evidenceLabel: evidenceLabelFor(product.batch),
    verificationStatus: NAS_VERIFICATION_STATUS,
    verification_status: NAS_VERIFICATION_STATUS,
    revalidationPending: false,
    sourceAccessedAt: "2026-12-24",
    href: `/products/${product.slug}`,
    protocols: [],
    ecosystems: [],
    countries: [],
    specs,
    specRows,
    specValues,
    specDisplayValues,
    keyFeatures: getKeyFeatures(NAS_SPEC_DEFINITIONS, specDisplayValues),
    sources: product.sources ?? [],
    media,
    primary_media: media,
    image: media?.image ?? null,
    verdict: product.verdict,
    strengths: product.strengths ?? [],
    considerations: product.considerations ?? [],
    setup: product.setup ?? [],
    setupRequirements: product.setup ?? [],
    compatibilityNotes: product.compatibilityNotes ?? [],
    faqs: product.faqs ?? [],
    profile,
    searchText,
  };
}

export const NAS_PRODUCTS = RAW_PRODUCTS.map(enrichProduct)
  .sort((a, b) => a.displayName.localeCompare(b.displayName));
export const NAS_BRANDS = RAW_BRANDS.map((brand) => {
  const products = NAS_PRODUCTS.filter((product) => product.brandSlug === brand.slug);
  const logo = enrichLogo(brand);
  const brandProfile = NAS_BRAND_PROFILES[brand.slug] ?? null;
  const description = brandProfile?.description ?? brand.description ?? null;
  const typeNames = [...new Set(products.map((product) => product.productType.name))];
  const profile = brandProfile ? {
    title: brand.name,
    slug: brand.slug,
    summary: description,
    seoTitle: `${brand.name} NAS & storage — products, compatibility and our verdict`,
    seoDescription: description,
    verdict: brandProfile.verdict,
    strengths: brandProfile.strengths ?? [],
    considerations: brandProfile.considerations ?? [],
    compatibilityNotes: brandProfile.compatibilityNotes ?? null,
    faqs: brandProfile.faqs ?? [],
    sources: (brandProfile.sources ?? []).map((source) => ({ ...source, official: true })),
    specifications: [
      { label: "Detailed products in catalogue", value: String(products.length) },
      { label: "Product types", value: typeNames.join(", ") },
      ...(brand.website_url ? [{ label: "Official website", value: brand.website_url }] : []),
    ],
    body: (brandProfile.body ?? []).map((text, index) => ({
      _type: "block", _key: `${brand.slug}-body-${index}`, style: "normal",
      children: [{ _type: "span", _key: `${brand.slug}-span-${index}`, text }],
    })),
    verificationStatus: NAS_VERIFICATION_STATUS,
    lastVerifiedAt: "2026-12-24",
  } : null;
  return {
    id: brand.slug,
    slug: brand.slug,
    name: brand.name,
    description,
    profile,
    country_of_origin: brand.country_of_origin ?? null,
    countryOfOrigin: brand.country_of_origin ?? null,
    website_url: brand.website_url ?? null,
    websiteUrl: brand.website_url ?? null,
    logo_media: logo?.media ?? null,
    sanityLogo: logo?.image ?? null,
    logo: logo?.image ?? null,
    categorySlug: NAS_CATEGORY_SLUG,
    tier: "detailed",
    kind: "detailed",
    batch: brand.batch,
    evidenceTier: evidenceTierFor(brand.batch),
    evidenceLabel: evidenceLabelFor(brand.batch),
    verificationStatus: NAS_VERIFICATION_STATUS,
    verification_status: NAS_VERIFICATION_STATUS,
    revalidationPending: false,
    productCount: products.length,
    productSlugs: products.map((product) => product.slug),
    protocols: [],
    ecosystems: [],
    countries: [],
    href: `/brands/${brand.slug}`,
    searchText: [brand.name, description, brandProfile?.verdict?.headline, brand.country_of_origin, "NAS"].filter(Boolean).join(" "),
  };
}).sort((a, b) => a.name.localeCompare(b.name));

// Backwards-compatible names used across the preview surfaces. The
// Batch 1 names now alias the full 225-product / 20-brand catalogue.
export const NAS_BATCH1_PRODUCTS = NAS_PRODUCTS;
export const NAS_BATCH1_BRANDS = NAS_BRANDS;
export const NAS_SEED_PRODUCTS = NAS_PRODUCTS;
export const NAS_SEED_BRANDS = NAS_BRANDS;
export const NAS_CATALOGUE_COUNTS = {
  products: NAS_PRODUCTS.length,
  brands: NAS_BRANDS.length,
  batch1Products: NAS_PRODUCTS.filter((product) => product.batch.startsWith("1")).length,
  batch2Products: NAS_PRODUCTS.filter((product) => product.batch.startsWith("2")).length,
  productsWithImages: NAS_PRODUCTS.filter((product) => product.image).length,
  brandsWithLogos: NAS_BRANDS.filter((brand) => brand.logo).length,
};

const productBySlug = new Map(NAS_PRODUCTS.map((product) => [product.slug, product]));
const brandBySlug = new Map(NAS_BRANDS.map((brand) => [brand.slug, brand]));

export function getNasProductBySlug(slug) {
  return productBySlug.get(slug) ?? null;
}
export function getNasBrandBySlug(slug) {
  return brandBySlug.get(slug) ?? null;
}
export function getNasProductsByBrand(brandSlug) {
  return NAS_PRODUCTS.filter((product) => product.brandSlug === brandSlug);
}
export function getNasProductSpecs(slug) {
  return getNasProductBySlug(slug)?.specs ?? [];
}
export function getNasProductSpecValues(slug) {
  return getNasProductBySlug(slug)?.specValues ?? {};
}
export function getNasProductSources(slug) {
  return getNasProductBySlug(slug)?.sources ?? [];
}
export function getNasProductMedia(slug) {
  return getNasProductBySlug(slug)?.media ?? null;
}

export const NAS_SPECS_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_PRODUCTS.map((product) => [product.slug, product.specs]),
);
export const NAS_SOURCES_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_PRODUCTS.map((product) => [product.slug, product.sources]),
);
export const NAS_MEDIA_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_PRODUCTS.map((product) => [product.slug, product.media]),
);

export function buildNasListingDatasets() {
  const productDirectory = {
    detailed: NAS_PRODUCTS.map((product) => ({
      slug: product.slug,
      name: product.name,
      brandSlug: product.brandSlug,
      brandName: product.brandName,
      typeSlug: product.productTypeSlug,
      source: `nas-batch${product.batch[0]}`,
      product,
      profile: product.profile,
    })),
    basic: [],
  };
  const brandDirectory = {
    detailed: NAS_BRANDS.map((brand) => ({ ...brand })),
    basic: [],
  };
  const products = buildProductListingRows({ brands: NAS_BRANDS, directory: productDirectory });
  products.rows = products.rows.map((row) => {
    const product = productBySlug.get(row.slug);
    return {
      ...row,
      categorySlug: NAS_CATEGORY_SLUG,
      productTypeSlug: product.productTypeSlug,
      evidenceTier: product.evidenceTier,
      evidenceLabel: product.evidenceLabel,
      verificationStatus: NAS_VERIFICATION_STATUS,
      revalidationPending: false,
      pricePosition: product.pricePosition,
      href: product.href,
      image: product.image,
      searchText: product.searchText,
    };
  });
  const brands = buildBrandListingRows({ directory: brandDirectory, productDirectory });
  brands.rows = brands.rows.map((row) => {
    const brand = brandBySlug.get(row.slug);
    return {
      ...row,
      categorySlug: NAS_CATEGORY_SLUG,
      evidenceTier: brand.evidenceTier,
      evidenceLabel: brand.evidenceLabel,
      verificationStatus: NAS_VERIFICATION_STATUS,
      revalidationPending: false,
      href: brand.href,
      websiteUrl: brand.websiteUrl,
      searchText: brand.searchText,
      brand: {
        ...row.brand,
        description: brand.description,
        country_of_origin: brand.country_of_origin,
        logo_media: brand.logo_media,
        sanityLogo: brand.sanityLogo,
        website_url: brand.website_url,
        href: brand.href,
      },
    };
  });
  return { products, brands };
}

export const NAS_LISTING_DATASETS = buildNasListingDatasets();
export const NAS_PRODUCT_LISTING_ROWS = NAS_LISTING_DATASETS.products.rows;
export const NAS_BRAND_LISTING_ROWS = NAS_LISTING_DATASETS.brands.rows;
export const NAS_BRAND_OPTIONS = NAS_LISTING_DATASETS.products.brandOptions;

export const NAS_PRODUCT_SEARCH_SUMMARIES = NAS_PRODUCTS.map((product) => ({
  id: product.id,
  slug: product.slug,
  name: product.displayName,
  seedName: product.name,
  model: product.model,
  tagline: product.tagline,
  description: product.description,
  brand: product.brandName,
  brandSlug: product.brandSlug,
  brandLogo: product.brand.logo,
  image: product.image,
  categorySlug: NAS_CATEGORY_SLUG,
  productTypeSlug: product.productTypeSlug,
  tier: "detailed",
  evidenceTier: product.evidenceTier,
  verificationStatus: NAS_VERIFICATION_STATUS,
  revalidationPending: false,
  pricePosition: product.pricePosition,
  priceClass: product.priceClass,
  keyFeatures: product.keyFeatures,
  href: product.href,
  searchText: product.searchText,
}));
export const NAS_BRAND_SEARCH_SUMMARIES = NAS_BRANDS.map((brand) => ({
  id: brand.id,
  slug: brand.slug,
  name: brand.name,
  description: brand.description,
  websiteUrl: brand.websiteUrl,
  countryOfOrigin: brand.countryOfOrigin,
  logo: brand.logo,
  categorySlug: NAS_CATEGORY_SLUG,
  tier: "detailed",
  evidenceTier: brand.evidenceTier,
  verificationStatus: NAS_VERIFICATION_STATUS,
  revalidationPending: false,
  productCount: brand.productCount,
  productSlugs: brand.productSlugs,
  href: brand.href,
  searchText: brand.searchText,
}));
export const NAS_SEARCH_SUMMARIES = {
  products: NAS_PRODUCT_SEARCH_SUMMARIES,
  brands: NAS_BRAND_SEARCH_SUMMARIES,
};

export function searchNasCatalogue(q, { page = 1, pageSize = 12 } = {}) {
  return searchCatalogue({
    productRows: NAS_PRODUCT_LISTING_ROWS,
    brandRows: NAS_BRAND_LISTING_ROWS,
    types: NAS_TYPES,
    q,
    page,
    pageSize,
  });
}

export const NAS_COMPATIBILITY_PRODUCTS = NAS_PRODUCTS.map((product) => ({
  id: product.id,
  name: product.displayName,
  seedName: product.name,
  slug: product.slug,
  model: product.model,
  category_id: NAS_CATEGORY_SLUG,
  categorySlug: NAS_CATEGORY_SLUG,
  product_type_id: product.productTypeSlug,
  productTypeSlug: product.productTypeSlug,
  brandName: product.brandName,
  brandSlug: product.brandSlug,
  source: `nas-batch${product.batch[0]}`,
  summary: product.description,
  image: product.image ? { src: product.image.src, alt: product.image.alt } : null,
  evidenceTier: product.evidenceTier,
  verificationStatus: NAS_VERIFICATION_STATUS,
  revalidationPending: false,
  specs: { ...product.specValues },
  specifications: product.specs,
  compatibilityNotes: product.compatibilityNotes,
  verdict: product.verdict,
}));
export const NAS_COMPATIBILITY_CATALOGUE = {
  products: NAS_COMPATIBILITY_PRODUCTS,
  typeOptions: [...new Set(NAS_COMPATIBILITY_PRODUCTS.map((product) => product.productTypeSlug))].sort(),
};
export function getNasCompatibilityProductBySlug(slug) {
  return NAS_COMPATIBILITY_PRODUCTS.find((product) => product.slug === slug) ?? null;
}
export function getNasCompatibilityProductSpecs(slug) {
  const product = getNasProductBySlug(slug);
  if (!product) return new Map();
  return new Map(product.specs.map((spec) => [spec.key, {
    value: spec.value,
    display: spec.display,
    label: spec.label,
    is_verified: true,
    sourceUrl: spec.source.url,
    sourceTitle: spec.source.title,
    accessedAt: spec.source.accessedAt,
    verificationStatus: NAS_VERIFICATION_STATUS,
    revalidationPending: false,
  }]));
}

export const NAS_COMPARE_PRODUCTS = NAS_PRODUCTS.map((product) => ({
  ...product.profile,
  id: product.id,
  slug: product.slug,
  name: product.displayName,
  title: product.displayName,
  seedName: product.name,
  model: product.model,
  tagline: product.tagline,
  description: product.description,
  category_id: NAS_CATEGORY_SLUG,
  categorySlug: NAS_CATEGORY_SLUG,
  product_type_id: product.productTypeSlug,
  productTypeSlug: product.productTypeSlug,
  brands: product.brands,
  brandSlug: product.brandSlug,
  brandName: product.brandName,
  primary_media: product.primary_media,
  image: product.image,
  price_position: product.pricePosition,
  pricePosition: product.pricePosition,
  priceClass: product.priceClass,
  verification_status: NAS_VERIFICATION_STATUS,
  verificationStatus: NAS_VERIFICATION_STATUS,
  evidenceTier: product.evidenceTier,
  revalidationPending: false,
  specs: product.specs,
  specifications: product.profile.specifications,
  href: product.href,
}));
export const NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_PRODUCTS.map((product) => [product.slug, product.specRows]),
);
export const NAS_COMPARE_CATALOGUE = {
  category: NAS_CATEGORY,
  productTypes: NAS_PRODUCT_TYPES,
  productType: NAS_PRODUCT_TYPE,
  definitions: NAS_SPEC_DEFINITIONS,
  products: NAS_COMPARE_PRODUCTS,
  specRowsByProductSlug: NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG,
};
export function getNasCompareEntry(slug) {
  const product = NAS_COMPARE_PRODUCTS.find((entry) => entry.slug === slug);
  if (!product) return null;
  const detailed = getNasProductBySlug(slug);
  return {
    product,
    profile: detailed.profile,
    definitions: NAS_SPEC_DEFINITIONS.filter((definition) =>
      detailed.specs.some((spec) => spec.key === definition.key)),
    specRows: detailed.specRows,
    specs: detailed.specs,
    specValues: detailed.specValues,
    specDisplayValues: detailed.specDisplayValues,
    keyFeatures: detailed.keyFeatures,
    sources: detailed.sources,
    media: detailed.media,
    image: detailed.image,
  };
}
export function buildNasComparisonInput(slugs) {
  const products = (slugs ?? [])
    .map((slug) => NAS_COMPARE_PRODUCTS.find((product) => product.slug === slug))
    .filter(Boolean);
  return {
    products,
    productTypes: new Map(NAS_PRODUCT_TYPES.map((type) => [type.slug, type])),
    categories: new Map([[NAS_CATEGORY_SLUG, NAS_CATEGORY]]),
    definitions: NAS_SPEC_DEFINITIONS,
    specsByProduct: new Map(products.map((product) => [
      product.id,
      NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG[product.slug] ?? [],
    ])),
  };
}
