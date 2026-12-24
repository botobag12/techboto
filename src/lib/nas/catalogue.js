import {
  NAS_SEED_CATEGORY,
  NAS_SEED_PRODUCT_TYPE,
  NAS_SEED_RECORDS,
  NAS_SEED_SPEC_DEFINITIONS,
} from "./seed-data.js";
import {
  buildBrandListingRows,
  buildProductListingRows,
} from "../directory/listing-rows.js";
import { mediaDisplay, mediaProvenanceText } from "../products/media.js";
import { formatSpecValue } from "../products/spec-values.js";
import { getKeyFeatures } from "../products/key-features.js";
import { searchCatalogue } from "../search/catalogue-search.js";

/**
 * NAS seed catalogue — the 16 manufacturer-sourced NAS devices
 * (8 brands × 2, all `nas-device` in `nas-storage`) from
 * supabase/seed/products/nas-storage/, bundled as plain data in
 * ./seed-data.js so a Worker can serve them with no filesystem,
 * database or network access at runtime.
 *
 * Honest tier: these are detailed seed profiles — every spec and
 * image carries its manufacturer source — but they have not been
 * revalidated since the seed was researched (sources accessed
 * 2026-12-10). Every export therefore says so: `tier: "detailed"`
 * only because the shared listing filters know just
 * detailed/basic, alongside `evidenceTier: "seed-detailed"`,
 * `verificationStatus: "pending"` and `revalidationPending: true`.
 * Nothing here claims "verified", a verdict, a rating, a country
 * availability, a protocol/ecosystem or a brand logo that the seed
 * does not record; missing specs stay missing (never guessed).
 *
 * Exact prices are backend-only and are not in this module or in
 * ./seed-data.js at all — see ./backend-prices.js, which public
 * code must never import. The seed records no relative
 * price_position either, so every public `pricePosition` is null
 * rather than a position derived from a partial, mixed-currency,
 * stale price set.
 *
 * Ids are seed ids: a product/brand id is its slug, category_id is
 * "nas-storage" and product_type_id is "nas-device" (the reference
 * UUIDs are kept as categoryUuid/productTypeUuid, and spec
 * definitions keep their reference ids). Images are the local seed
 * files at /images/products/<filename>, with the manufacturer
 * original_url, licence, licence evidence and permission reference
 * preserved on the media/image objects.
 */

export const NAS_CATEGORY_SLUG = "nas-storage";
export const NAS_PRODUCT_TYPE_SLUG = "nas-device";
export const NAS_EVIDENCE_TIER = "seed-detailed";
export const NAS_VERIFICATION_STATUS = "pending";
export const NAS_EVIDENCE_LABEL =
  "Seed detailed evidence — revalidation pending";

export const NAS_CATEGORY = {
  id: NAS_CATEGORY_SLUG,
  uuid: NAS_SEED_CATEGORY.id,
  slug: NAS_SEED_CATEGORY.slug,
  name: NAS_SEED_CATEGORY.name,
  shortName: NAS_SEED_CATEGORY.short_name,
  short_name: NAS_SEED_CATEGORY.short_name,
  description: NAS_SEED_CATEGORY.description,
  iconKey: NAS_SEED_CATEGORY.icon_key,
  href: `/categories/${NAS_CATEGORY_SLUG}`,
};

export const NAS_PRODUCT_TYPE = {
  id: NAS_PRODUCT_TYPE_SLUG,
  uuid: NAS_SEED_PRODUCT_TYPE.id,
  slug: NAS_SEED_PRODUCT_TYPE.slug,
  name: NAS_SEED_PRODUCT_TYPE.name,
  description: NAS_SEED_PRODUCT_TYPE.description,
  categorySlug: NAS_CATEGORY_SLUG,
  category_id: NAS_CATEGORY_SLUG,
};

/**
 * The 12 nas-device specification definitions from
 * supabase/seed/reference.json, in display order, with the seed
 * slug ids added alongside the reference UUIDs.
 */
export const NAS_SPEC_DEFINITIONS = NAS_SEED_SPEC_DEFINITIONS.map(
  (definition) => ({
    ...definition,
    categorySlug: NAS_CATEGORY_SLUG,
    productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
  }),
);

const definitionByKey = new Map(
  NAS_SPEC_DEFINITIONS.map((definition) => [definition.key, definition]),
);

/**
 * Brand-prefixed display name, mirroring ProductCard's rule.
 * @param {string} brandName
 * @param {string} name
 * @returns {string}
 */
function displayNameFor(brandName, name) {
  return brandName && !name.toLowerCase().includes(brandName.toLowerCase())
    ? `${brandName} ${name}`
    : name;
}

/**
 * Stored-row shape formatSpecValue()/compare engine expect.
 * @param {string} slug
 * @param {object} spec Seed spec entry.
 * @returns {object}
 */
function specRowFor(slug, spec) {
  const definition = definitionByKey.get(spec.key);
  const row = {
    id: `${slug}:${spec.key}`,
    product_id: slug,
    spec_definition_id: definition?.id ?? null,
    key: spec.key,
    value_text: null,
    value_number: null,
    value_boolean: null,
    value_json: null,
    value_display: spec.display ?? null,
    // Seed specs are manufacturer-sourced (the seed SQL loads them
    // is_verified = TRUE); product-level revalidation is the
    // separate pending flag carried on every product export.
    is_verified: true,
    source_title: spec.source_title,
    source_url: spec.source_url,
    source_type: spec.source_type,
    accessed_at: spec.accessed_at,
  };
  switch (definition?.data_type) {
    case "number":
      row.value_number = spec.value;
      break;
    case "boolean":
      row.value_boolean = spec.value;
      break;
    case "list":
      row.value_json = spec.value;
      break;
    default:
      row.value_text = spec.value;
      break;
  }
  return row;
}

/**
 * @param {string} slug
 * @param {object} spec Seed spec entry.
 * @returns {object} Spec with definition, display value and source.
 */
function enrichSpec(slug, spec) {
  const definition = definitionByKey.get(spec.key) ?? null;
  const row = specRowFor(slug, spec);
  const displayValue = definition
    ? formatSpecValue(definition, row)
    : (spec.display ?? String(spec.value));
  return {
    key: spec.key,
    label: definition?.label ?? spec.key,
    area: definition?.area ?? null,
    dataType: definition?.data_type ?? null,
    unit: definition?.unit ?? null,
    isKeySpec: definition?.is_key_spec === true,
    isComparable: definition?.is_comparable !== false,
    value: spec.value,
    display: spec.display ?? null,
    displayValue,
    source: {
      title: spec.source_title,
      url: spec.source_url,
      type: spec.source_type,
      accessedAt: spec.accessed_at,
    },
    source_title: spec.source_title,
    source_url: spec.source_url,
    source_type: spec.source_type,
    accessed_at: spec.accessed_at,
  };
}

/**
 * @param {string} slug
 * @param {object|null} media Seed media entry.
 * @param {string} fallbackName
 * @returns {object|null} Media with local src and provenance.
 */
function enrichMedia(slug, media, fallbackName) {
  if (!media) return null;
  const enriched = {
    ...media,
    id: `${slug}:primary-media`,
    product_id: slug,
    media_type: "product",
    is_primary: true,
    is_ai_generated: false,
    // productImageSrc() serves products/<slug>/<filename> from
    // /images/products/<filename> — the local seed file.
    storage_path: `products/${slug}/${media.filename}`,
    src: `/images/products/${media.filename}`,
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
  const display = mediaDisplay(enriched, fallbackName);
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

/**
 * @param {object} record One seed record from seed-data.js.
 * @returns {object} Public seed product (no exact price).
 */
function enrichProduct(record) {
  const { brand, product } = record;
  const slug = product.slug;
  const specs = record.specs.map((spec) => enrichSpec(slug, spec));
  const specRows = record.specs.map((spec) => specRowFor(slug, spec));
  const specValues = Object.fromEntries(
    specs.map((spec) => [spec.key, spec.value]),
  );
  // Display string per definition; a spec the seed does not record
  // maps to null ("Not specified" downstream), never a guess.
  const specDisplayValues = Object.fromEntries(
    NAS_SPEC_DEFINITIONS.map((definition) => {
      const row = specRows.find((r) => r.key === definition.key);
      return [definition.key, row ? formatSpecValue(definition, row) : null];
    }),
  );
  const media = enrichMedia(slug, record.media, product.name);
  const displayName = displayNameFor(brand.name, product.name);
  const sourceAccessedAt =
    record.sources.map((s) => s.accessed_at).filter(Boolean).sort().at(-1) ??
    null;
  const searchText = [
    displayName,
    product.name,
    product.model,
    brand.name,
    product.tagline,
    product.description,
    "NAS",
    "network-attached storage",
    NAS_PRODUCT_TYPE_SLUG,
    ...specs.map((spec) => `${spec.label} ${spec.displayValue ?? ""}`),
  ]
    .filter(Boolean)
    .join(" ");

  return {
    id: slug,
    slug,
    name: product.name,
    displayName,
    model: product.model ?? null,
    tagline: product.tagline ?? null,
    description: product.description ?? null,
    summary: product.description ?? null,
    categorySlug: NAS_CATEGORY_SLUG,
    category_id: NAS_CATEGORY_SLUG,
    categoryUuid: NAS_SEED_CATEGORY.id,
    productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
    typeSlug: NAS_PRODUCT_TYPE_SLUG,
    product_type_id: NAS_PRODUCT_TYPE_SLUG,
    productTypeUuid: NAS_SEED_PRODUCT_TYPE.id,
    brandSlug: brand.slug,
    brandName: brand.name,
    brand: {
      id: brand.slug,
      slug: brand.slug,
      name: brand.name,
      description: brand.description ?? null,
      country_of_origin: brand.country_of_origin ?? null,
      website_url: brand.website_url ?? null,
      logo_media: null,
      sanityLogo: null,
    },
    // ProductCard embed shape.
    brands: { name: brand.name, slug: brand.slug },
    releaseDate: product.release_date ?? null,
    release_date: product.release_date ?? null,
    pricePosition: null,
    price_position: null,
    tier: "detailed",
    kind: "detailed",
    evidenceTier: NAS_EVIDENCE_TIER,
    evidenceLabel: NAS_EVIDENCE_LABEL,
    verificationStatus: NAS_VERIFICATION_STATUS,
    verification_status: NAS_VERIFICATION_STATUS,
    revalidationPending: true,
    sourceAccessedAt,
    href: `/products/${slug}`,
    // No Smart Home facets are recorded for a NAS device: empty,
    // so a protocol/ecosystem/availability filter excludes these
    // rows honestly instead of matching by invention.
    protocols: [],
    ecosystems: [],
    countries: [],
    specs,
    specRows,
    specValues,
    specDisplayValues,
    keyFeatures: getKeyFeatures(NAS_SPEC_DEFINITIONS, specDisplayValues),
    sources: record.sources.map((source) => ({ ...source })),
    media,
    primary_media: media,
    image: media?.image ?? null,
    // Minimal profile shape the listing rows / ProductCard read.
    // No verdict or SEO title is invented, so the card line falls
    // back to the seed tagline.
    profile: {
      modelNumber: product.model ?? null,
      summary: product.description ?? null,
      seoTitle: null,
      verdict: null,
      featuredImage: null,
      featuredImageProvenance: null,
      verificationStatus: NAS_VERIFICATION_STATUS,
      protocols: [],
      ecosystems: [],
      countriesAvailable: [],
    },
    searchText,
  };
}

/** All 16 seed products, brand A–Z then product name. */
export const NAS_SEED_PRODUCTS = NAS_SEED_RECORDS.map(enrichProduct);

const productBySlug = new Map(
  NAS_SEED_PRODUCTS.map((product) => [product.slug, product]),
);

/** All 8 seed brands, name A–Z, each with its product slugs. */
export const NAS_SEED_BRANDS = [
  ...new Map(
    NAS_SEED_RECORDS.map((record) => [record.brand.slug, record.brand]),
  ).values(),
]
  .map((brand) => {
    const products = NAS_SEED_PRODUCTS.filter(
      (product) => product.brandSlug === brand.slug,
    );
    return {
      id: brand.slug,
      slug: brand.slug,
      name: brand.name,
      description: brand.description ?? null,
      country_of_origin: brand.country_of_origin ?? null,
      countryOfOrigin: brand.country_of_origin ?? null,
      website_url: brand.website_url ?? null,
      websiteUrl: brand.website_url ?? null,
      // No logo is recorded in the seed; BrandLogo falls back to
      // the initial-letter tile. Never substitute a product photo.
      logo_media: null,
      sanityLogo: null,
      logo: null,
      categorySlug: NAS_CATEGORY_SLUG,
      tier: "detailed",
      kind: "detailed",
      evidenceTier: NAS_EVIDENCE_TIER,
      evidenceLabel: NAS_EVIDENCE_LABEL,
      verificationStatus: NAS_VERIFICATION_STATUS,
      verification_status: NAS_VERIFICATION_STATUS,
      revalidationPending: true,
      productCount: products.length,
      productSlugs: products.map((product) => product.slug),
      protocols: [],
      ecosystems: [],
      countries: [],
      href: `/brands/${brand.slug}`,
      searchText: [brand.name, brand.description, brand.country_of_origin, "NAS"]
        .filter(Boolean)
        .join(" "),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const brandBySlug = new Map(
  NAS_SEED_BRANDS.map((brand) => [brand.slug, brand]),
);

/**
 * @param {string} slug
 * @returns {object|null} Seed product or null.
 */
export function getNasProductBySlug(slug) {
  return productBySlug.get(slug) ?? null;
}

/**
 * @param {string} slug
 * @returns {object|null} Seed brand or null.
 */
export function getNasBrandBySlug(slug) {
  return brandBySlug.get(slug) ?? null;
}

/**
 * @param {string} brandSlug
 * @returns {object[]} That brand's products.
 */
export function getNasProductsByBrand(brandSlug) {
  return NAS_SEED_PRODUCTS.filter(
    (product) => product.brandSlug === brandSlug,
  );
}

/**
 * Enriched specs (value, display, definition, source) for a product.
 * @param {string} slug
 * @returns {object[]}
 */
export function getNasProductSpecs(slug) {
  return getNasProductBySlug(slug)?.specs ?? [];
}

/**
 * Spec values keyed by definition key; missing specs are absent.
 * @param {string} slug
 * @returns {object}
 */
export function getNasProductSpecValues(slug) {
  return getNasProductBySlug(slug)?.specValues ?? {};
}

/**
 * Manufacturer sources for a product (exact prices redacted).
 * @param {string} slug
 * @returns {object[]}
 */
export function getNasProductSources(slug) {
  return getNasProductBySlug(slug)?.sources ?? [];
}

/**
 * Primary media with local src and full provenance, or null.
 * @param {string} slug
 * @returns {object|null}
 */
export function getNasProductMedia(slug) {
  return getNasProductBySlug(slug)?.media ?? null;
}

export const NAS_SPECS_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_SEED_PRODUCTS.map((product) => [product.slug, product.specs]),
);
export const NAS_SOURCES_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_SEED_PRODUCTS.map((product) => [product.slug, product.sources]),
);
export const NAS_MEDIA_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_SEED_PRODUCTS.map((product) => [product.slug, product.media]),
);

/**
 * Listing datasets in the exact shape loadListingDatasets()
 * returns — { products: { rows, brandOptions }, brands: { rows } }
 * — built through the shared buildProductListingRows /
 * buildBrandListingRows transforms so NAS rows filter, sort,
 * paginate and render as ProductCard/brand cards identically to
 * the Smart Home directory. Rows are then enriched with the NAS
 * honesty fields and full image provenance the shared trim drops.
 * A fresh build per call, so callers may sort/mutate safely.
 * @returns {{products: object, brands: object}}
 */
export function buildNasListingDatasets() {
  const productDirectory = {
    detailed: NAS_SEED_PRODUCTS.map((product) => ({
      slug: product.slug,
      name: product.name,
      brandSlug: product.brandSlug,
      brandName: product.brandName,
      typeSlug: NAS_PRODUCT_TYPE_SLUG,
      source: "nas-seed",
      product,
      profile: product.profile,
    })),
    basic: [],
  };
  const brandDirectory = {
    detailed: NAS_SEED_BRANDS.map((brand) => ({ ...brand })),
    basic: [],
  };

  const products = buildProductListingRows({
    brands: NAS_SEED_BRANDS,
    directory: productDirectory,
  });
  products.rows = products.rows.map((row) => {
    const product = productBySlug.get(row.slug);
    return {
      ...row,
      categorySlug: NAS_CATEGORY_SLUG,
      productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
      evidenceTier: NAS_EVIDENCE_TIER,
      evidenceLabel: NAS_EVIDENCE_LABEL,
      verificationStatus: NAS_VERIFICATION_STATUS,
      revalidationPending: true,
      href: product.href,
      image: product.image,
      searchText: product.searchText,
    };
  });

  const brands = buildBrandListingRows({
    directory: brandDirectory,
    productDirectory,
  });
  brands.rows = brands.rows.map((row) => {
    const brand = brandBySlug.get(row.slug);
    return {
      ...row,
      categorySlug: NAS_CATEGORY_SLUG,
      evidenceTier: NAS_EVIDENCE_TIER,
      evidenceLabel: NAS_EVIDENCE_LABEL,
      verificationStatus: NAS_VERIFICATION_STATUS,
      revalidationPending: true,
      href: brand.href,
      websiteUrl: brand.websiteUrl,
      searchText: brand.searchText,
      brand: {
        ...row.brand,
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

/**
 * Public search/card summaries — no exact price, no backend field.
 * Shape mirrors the Smart Home productSummary/brandSummary.
 */
export const NAS_PRODUCT_SEARCH_SUMMARIES = NAS_SEED_PRODUCTS.map(
  (product) => ({
    id: product.id,
    slug: product.slug,
    name: product.displayName,
    seedName: product.name,
    model: product.model,
    tagline: product.tagline,
    description: product.description,
    brand: product.brandName,
    brandSlug: product.brandSlug,
    brandLogo: null,
    image: product.image,
    categorySlug: NAS_CATEGORY_SLUG,
    productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
    tier: "detailed",
    evidenceTier: NAS_EVIDENCE_TIER,
    verificationStatus: NAS_VERIFICATION_STATUS,
    revalidationPending: true,
    pricePosition: null,
    keyFeatures: product.keyFeatures,
    href: product.href,
    searchText: product.searchText,
  }),
);

export const NAS_BRAND_SEARCH_SUMMARIES = NAS_SEED_BRANDS.map((brand) => ({
  id: brand.id,
  slug: brand.slug,
  name: brand.name,
  description: brand.description,
  websiteUrl: brand.websiteUrl,
  countryOfOrigin: brand.countryOfOrigin,
  logo: null,
  categorySlug: NAS_CATEGORY_SLUG,
  tier: "detailed",
  evidenceTier: NAS_EVIDENCE_TIER,
  verificationStatus: NAS_VERIFICATION_STATUS,
  revalidationPending: true,
  productCount: brand.productCount,
  productSlugs: brand.productSlugs,
  href: brand.href,
  searchText: brand.searchText,
}));

export const NAS_SEARCH_SUMMARIES = {
  products: NAS_PRODUCT_SEARCH_SUMMARIES,
  brands: NAS_BRAND_SEARCH_SUMMARIES,
};

/**
 * Search the NAS seed catalogue through the shared catalogue
 * search over the NAS listing rows (products paged, brands and the
 * nas-device type matched). No Smart Home type can appear.
 * @param {string} q
 * @param {{page?: number, pageSize?: number}} [options]
 * @returns {object} searchCatalogue() result.
 */
export function searchNasCatalogue(q, { page = 1, pageSize = 12 } = {}) {
  return searchCatalogue({
    productRows: NAS_PRODUCT_LISTING_ROWS,
    brandRows: NAS_BRAND_LISTING_ROWS,
    types: [
      [
        NAS_PRODUCT_TYPE_SLUG,
        "NAS devices",
        "Network-attached storage devices",
      ],
    ],
    q,
    page,
    pageSize,
  });
}

/**
 * Compatibility picker entries: the picker view shape
 * (compatibilityProductView) plus the recorded spec values, so a
 * NAS check can run from seed evidence. Missing specs are absent
 * from `specs` — the engine reports them Unknown, never guessed.
 */
export const NAS_COMPATIBILITY_PRODUCTS = NAS_SEED_PRODUCTS.map(
  (product) => ({
    id: product.id,
    name: product.displayName,
    seedName: product.name,
    slug: product.slug,
    model: product.model,
    category_id: NAS_CATEGORY_SLUG,
    categorySlug: NAS_CATEGORY_SLUG,
    product_type_id: NAS_PRODUCT_TYPE_SLUG,
    productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
    brandName: product.brandName,
    brandSlug: product.brandSlug,
    source: "nas-seed",
    summary: product.description,
    image: product.image
      ? { src: product.image.src, alt: product.image.alt }
      : null,
    evidenceTier: NAS_EVIDENCE_TIER,
    verificationStatus: NAS_VERIFICATION_STATUS,
    revalidationPending: true,
    specs: { ...product.specValues },
  }),
);

export const NAS_COMPATIBILITY_CATALOGUE = {
  products: NAS_COMPATIBILITY_PRODUCTS,
  typeOptions: [NAS_PRODUCT_TYPE_SLUG],
};

/**
 * @param {string} slug
 * @returns {object|null} Picker entry or null.
 */
export function getNasCompatibilityProductBySlug(slug) {
  return (
    NAS_COMPATIBILITY_PRODUCTS.find((product) => product.slug === slug) ??
    null
  );
}

/**
 * Product specs in the compatibility engine's Map shape
 * (key → { value, is_verified, … }). Specs are manufacturer-sourced
 * seed evidence; the pending product-level revalidation is carried
 * on each entry so a caller can disclose it.
 * @param {string} slug
 * @returns {Map<string, object>}
 */
export function getNasCompatibilityProductSpecs(slug) {
  const product = getNasProductBySlug(slug);
  if (!product) return new Map();
  return new Map(
    product.specs.map((spec) => [
      spec.key,
      {
        value: spec.value,
        is_verified: true,
        sourceUrl: spec.source.url,
        sourceTitle: spec.source.title,
        accessedAt: spec.source.accessedAt,
        verificationStatus: NAS_VERIFICATION_STATUS,
        revalidationPending: true,
      },
    ]),
  );
}

/**
 * Compare entries: product rows in the shape compareProducts()
 * and the compare page read, with stored spec rows keyed by slug.
 */
export const NAS_COMPARE_PRODUCTS = NAS_SEED_PRODUCTS.map((product) => ({
  id: product.id,
  slug: product.slug,
  name: product.displayName,
  seedName: product.name,
  model: product.model,
  tagline: product.tagline,
  description: product.description,
  category_id: NAS_CATEGORY_SLUG,
  categorySlug: NAS_CATEGORY_SLUG,
  product_type_id: NAS_PRODUCT_TYPE_SLUG,
  productTypeSlug: NAS_PRODUCT_TYPE_SLUG,
  brands: product.brands,
  brandSlug: product.brandSlug,
  brandName: product.brandName,
  primary_media: product.primary_media,
  image: product.image,
  price_position: null,
  pricePosition: null,
  verification_status: NAS_VERIFICATION_STATUS,
  verificationStatus: NAS_VERIFICATION_STATUS,
  evidenceTier: NAS_EVIDENCE_TIER,
  revalidationPending: true,
  href: product.href,
}));

export const NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG = Object.fromEntries(
  NAS_SEED_PRODUCTS.map((product) => [product.slug, product.specRows]),
);

export const NAS_COMPARE_CATALOGUE = {
  category: NAS_CATEGORY,
  productType: NAS_PRODUCT_TYPE,
  definitions: NAS_SPEC_DEFINITIONS,
  products: NAS_COMPARE_PRODUCTS,
  specRowsByProductSlug: NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG,
};

/**
 * One compare entry with definitions, spec rows, sources, media.
 * @param {string} slug
 * @returns {object|null}
 */
export function getNasCompareEntry(slug) {
  const product = NAS_COMPARE_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return null;
  const seed = getNasProductBySlug(slug);
  return {
    product,
    definitions: NAS_SPEC_DEFINITIONS,
    specRows: seed.specRows,
    specs: seed.specs,
    specValues: seed.specValues,
    specDisplayValues: seed.specDisplayValues,
    keyFeatures: seed.keyFeatures,
    sources: seed.sources,
    media: seed.media,
    image: seed.image,
  };
}

/**
 * Ready-to-run compareProducts() input for the given slugs
 * (unknown slugs dropped, order preserved). All NAS seed products
 * share category and type, so any two or more are comparable;
 * missing specs classify as missing, never as a win.
 * @param {string[]} slugs
 * @returns {object} compareProducts() input.
 */
export function buildNasComparisonInput(slugs) {
  const products = (slugs ?? [])
    .map((slug) => NAS_COMPARE_PRODUCTS.find((p) => p.slug === slug))
    .filter(Boolean);
  return {
    products,
    productTypes: new Map([[NAS_PRODUCT_TYPE_SLUG, NAS_PRODUCT_TYPE]]),
    categories: new Map([[NAS_CATEGORY_SLUG, NAS_CATEGORY]]),
    definitions: NAS_SPEC_DEFINITIONS,
    specsByProduct: new Map(
      products.map((product) => [
        product.id,
        NAS_COMPARE_SPEC_ROWS_BY_PRODUCT_SLUG[product.slug] ?? [],
      ]),
    ),
  };
}
