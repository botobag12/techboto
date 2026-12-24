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
async function loadListingDatasetsUncached({ requireComplete = false } = {}) {
  const category = await getCategoryBySlug("smart-home").catch((error) => {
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
    getPublishedProducts({ limit: 1000, sort: "name-asc" }).catch((error) => {
      if (requireComplete) throw error;
      return [];
    }),
    getBrands().catch((error) => {
      if (requireComplete) throw error;
      return [];
    }),
    getPublishedProductFacetSpecs({ strict: requireComplete }),
    listSanityProductProfiles(),
    listBasicProductListings({ strict: requireComplete }),
    listSanityBrandProfiles(),
    listBasicBrandListings({ strict: requireComplete }),
  ]);

  if (
    requireComplete &&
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

  return {
    products: buildProductListingRows({
      brands: catalogueBrands,
      directory: productDirectory,
      facetSpecs,
      typeSlugById: new Map(types.map((t) => [t.id, t.slug])),
    }),
    brands: buildBrandListingRows({
      directory: brandDirectory,
      productDirectory,
    }),
  };
}

const loadListingDatasetsCached = unstable_cache(
  () => loadListingDatasetsUncached({ requireComplete: true }),
  ["directory-listings-merged-v1"],
  {
    revalidate: 86400,
    tags: ["directory-listings", "supabase-public"],
  },
);

/**
 * Cached listing datasets, with an uncached degraded fallback if
 * the cached load fails (see guards above).
 * @returns {Promise<{products: object, brands: object}>}
 */
export async function loadListingDatasets() {
  try {
    return await loadListingDatasetsCached();
  } catch {
    return loadListingDatasetsUncached();
  }
}
