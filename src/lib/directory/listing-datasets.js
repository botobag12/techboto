import { unstable_cache } from "next/cache";
import {
  getBrands,
  getBrandsBySlugs,
  getCategoryBySlug,
  getProductTypes,
  getPublishedProductFacetSpecs,
  getPublishedProducts,
} from "../products/queries.js";
import {
  listBasicBrandListings,
  listBasicProductListings,
  listSanityBrandProfiles,
  listSanityProductProfiles,
  mergeBrandDirectory,
  mergeProductDirectory,
} from "./service.js";
import {
  buildBrandListingRows,
  buildProductListingRows,
} from "./listing-rows.js";
import { SITE, getSiteConfig } from "../site-config.js";
import { NAS_SEED_BRANDS, NAS_SEED_PRODUCTS, buildNasListingDatasets } from "../nas/catalogue.js";

/**
 * The merged /products + /brands listing datasets, built once and
 * cached for a day in the framework data cache (response store on
 * Cloudflare, incremental cache on Vercel) — not process memory.
 *
 * Before this, every listing request repeated the Supabase +
 * Sanity + basic-listing joins and rebuilt ~1,600 filter rows,
 * because reading searchParams made the pages dynamic despite
 * daily fetch caching underneath. Now the clean pages are ISR
 * shells rendering the default first page from this dataset, and
 * filter/pagination changes page through /api/listings/*, which
 * filters these cached rows. One combined dataset serves both
 * listings because brand product counts come from the product
 * merge.
 *
 * Cache-poisoning guards: the Sanity list loaders degrade to []
 * on failure and the detailed catalogue lives in Sanity, so an
 * empty Sanity result on the cached path throws instead of
 * caching a partial merge for a day; basic-listing and facet-spec
 * reads run strict for the same reason. The wrapper then serves
 * an uncached build (same degradation the pages had before) so a
 * transient failure never takes the listings down or poisons the
 * cache. Sanity publishes invalidate via the webhook's
 * revalidateTag("directory-listings", "max").
 */
async function loadListingDatasetsUncached({ requireComplete = false, siteKey = SITE.key } = {}) {
  const site = getSiteConfig(siteKey);
  // The NAS catalogue (225 products / 20 brands) is the complete preview catalogue. Do not merge
  // Supabase/Sanity/basic rows here: that could leak Smart Home or
  // legacy NAS records and break the approved 156/10 counts.
  if (site.key === "nas-storage") return buildNasListingDatasets();
  const category = await getCategoryBySlug(site.categorySlug).catch((error) => {
    if (requireComplete) throw error;
    return null;
  });
  const [
    types,
    catalogueProducts,
    catalogueBrands,
    facetSpecs,
    sanityProducts,
    basicProducts,
    sanityBrands,
    basicBrands,
  ] = await Promise.all([
    category
      ? getProductTypes(category.id).catch((error) => {
          if (requireComplete) throw error;
          return [];
        })
      : [],
    site.key === SITE.key
      ? getPublishedProducts({ limit: 1000, sort: "name-asc" }).catch((error) => {
          if (requireComplete && site.key !== "nas-storage") throw error;
          return [];
        })
      : [],
    site.key === SITE.key
      ? getBrands().catch((error) => {
          if (requireComplete && site.key !== "nas-storage") throw error;
          return [];
        })
      : [],
    getPublishedProductFacetSpecs({ strict: requireComplete }),
    listSanityProductProfiles({ siteKey: site.key }),
    listBasicProductListings({ strict: requireComplete, siteKey: site.key }),
    listSanityBrandProfiles(site.key),
    listBasicBrandListings({ strict: requireComplete, siteKey: site.key }),
  ]);

  if (
    requireComplete &&
    site.key === "smart-home" &&
    (sanityProducts.length === 0 ||
      sanityBrands.length === 0 ||
      catalogueProducts.length === 0 ||
      catalogueBrands.length === 0)
  ) {
    throw new Error("Listing sources incomplete");
  }

  const productDirectory = mergeProductDirectory({
    catalogueProducts,
    sanityProfiles: sanityProducts,
    basicListings: basicProducts,
  });
  const brandSlugs = [
    ...sanityBrands.map((p) => p.slug),
    ...basicBrands.map((b) => b.slug),
  ];
  const brandRows = await getBrandsBySlugs(brandSlugs).catch((error) => {
    if (requireComplete) throw error;
    return [];
  });
  const brandDirectory = mergeBrandDirectory({
    catalogueBrands,
    brandRows,
    sanityProfiles: sanityBrands,
    basicListings: basicBrands,
  });

  if (site.key === "nas-storage") {
    const productSlugs = new Set(productDirectory.detailed.map((entry) => entry.slug));
    for (const product of NAS_SEED_PRODUCTS) {
      if (productSlugs.has(product.slug)) continue;
      productDirectory.detailed.push({
        slug: product.slug,
        name: product.name,
        brandSlug: product.brandSlug,
        brandName: product.brandName,
        typeSlug: product.productTypeSlug,
        source: "nas-seed",
        product,
        profile: product.profile,
      });
    }
    productDirectory.basic = productDirectory.basic.filter(
      (entry) => !productDirectory.detailed.some((detailed) => detailed.slug === entry.slug),
    );
    const brandSlugs = new Set(brandDirectory.detailed.map((entry) => entry.slug));
    for (const brand of NAS_SEED_BRANDS) {
      if (!brandSlugs.has(brand.slug)) brandDirectory.detailed.push({ ...brand });
    }
    brandDirectory.basic = brandDirectory.basic.filter(
      (entry) => !brandDirectory.detailed.some((detailed) => detailed.slug === entry.slug),
    );
  }

  const typeSlugById = new Map(types.map((t) => [t.id, t.slug]));
  for (const [slug] of site.types) if (!typeSlugById.has(slug)) typeSlugById.set(slug, slug);
  const productDataset = buildProductListingRows({
      brands: site.key === "nas-storage" ? [...catalogueBrands, ...NAS_SEED_BRANDS] : catalogueBrands,
      directory: productDirectory,
      facetSpecs,
      typeSlugById,
    });
  if (site.key === "nas-storage") {
    const seedBySlug = new Map(NAS_SEED_PRODUCTS.map((product) => [product.slug, product]));
    productDataset.rows = productDataset.rows.map((row) => {
      const seed = seedBySlug.get(row.slug);
      return seed && row.product?.id === seed.id ? {
        ...row,
        categorySlug: seed.categorySlug,
        productTypeSlug: seed.productTypeSlug,
        evidenceTier: seed.evidenceTier,
        evidenceLabel: seed.evidenceLabel,
        verificationStatus: seed.verificationStatus,
        revalidationPending: true,
        href: seed.href,
        image: seed.image,
        searchText: seed.searchText,
      } : row;
    });
  }
  const brandDataset = buildBrandListingRows({
      directory: brandDirectory,
      productDirectory,
    });
  if (site.key === "nas-storage") {
    const seedBySlug = new Map(NAS_SEED_BRANDS.map((brand) => [brand.slug, brand]));
    brandDataset.rows = brandDataset.rows.map((row) => {
      const seed = seedBySlug.get(row.slug);
      return seed ? {
        ...row,
        categorySlug: seed.categorySlug,
        evidenceTier: seed.evidenceTier,
        evidenceLabel: seed.evidenceLabel,
        verificationStatus: seed.verificationStatus,
        revalidationPending: true,
        href: seed.href,
        websiteUrl: seed.websiteUrl,
        searchText: seed.searchText,
      } : row;
    });
  }

  return {
    products: productDataset,
    brands: brandDataset,
  };
}

function loadListingDatasetsCached(siteKey) {
  const site = getSiteConfig(siteKey);
  return unstable_cache(
    () => loadListingDatasetsUncached({ requireComplete: true, siteKey: site.key }),
    [`${site.cachePrefix}-directory-listings-merged-v3`],
    {
      revalidate: 2592000,
      tags: [
        `${site.cachePrefix}-directory-listings`,
        `${site.cachePrefix}-supabase-public`,
        // Legacy Smart Home tags retained for the existing webhook.
        ...(site.key === "smart-home" ? ["directory-listings", "supabase-public"] : []),
      ],
    },
  )();
}

/**
 * Cached listing datasets, with an uncached degraded fallback if
 * the cached load fails (see guards above).
 * @returns {Promise<{products: object, brands: object}>}
 */
export async function loadListingDatasets(siteKey = SITE.key) {
  try {
    return await loadListingDatasetsCached(siteKey);
  } catch {
    return loadListingDatasetsUncached({ siteKey });
  }
}
