import { unstable_cache } from "next/cache";
import { getCompatibilityProducts } from "./queries.js";
import {
  buildCompatibilityProductIndex,
  compatibilityProductView,
  compatibilitySanityProductView,
} from "./picker.js";
import { listSanityProductProfiles } from "../directory/service.js";
import { SITE, getSiteConfig } from "../site-config.js";
import { NAS_COMPATIBILITY_PRODUCTS } from "../nas/catalogue.js";

/**
 * Merge catalogue rows and Sanity detailed profiles into picker
 * views. Sanity detailed profiles win by slug; published catalogue
 * rows fill any slug Sanity does not carry — the same merge the
 * compatibility page used before the picker list moved behind
 * /api/compatibility/products. Pure and serialisable (picker fields
 * only: no exact prices, no private data), so the result can live
 * in the framework data cache.
 * @param {Array<object>} catalogueProducts Published catalogue rows.
 * @param {Array<object>} sanityProfiles Sanity product summaries.
 * @returns {{ products: Array<object>, typeOptions: string[] }}
 */
export function mergeCompatibilityProducts(catalogueProducts, sanityProfiles, seedProducts = []) {
  const bySlug = new Map();
  for (const profile of sanityProfiles) {
    bySlug.set(profile.slug, compatibilitySanityProductView(profile));
  }
  for (const product of catalogueProducts) {
    if (!bySlug.has(product.slug)) {
      bySlug.set(product.slug, compatibilityProductView(product));
    }
  }
  for (const product of seedProducts) {
    if (!bySlug.has(product.slug)) bySlug.set(product.slug, product);
  }
  const products = [...bySlug.values()].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  return {
    products,
    typeOptions: [
      ...new Set(products.map((p) => p.productTypeSlug).filter(Boolean)),
    ].sort(),
  };
}

/**
 * Load and merge the catalogue from source.
 * @param {{ requireSanity?: boolean }} [options]
 * @returns {Promise<{ products: Array<object>, typeOptions: string[] }>}
 */
async function loadCompatibilityCatalogueUncached({ requireSanity = false, siteKey = SITE.key } = {}) {
  const site = getSiteConfig(siteKey);
  if (site.key === "nas-storage") return mergeCompatibilityProducts([], [], NAS_COMPATIBILITY_PRODUCTS);
  const [catalogueProducts, sanityProfiles] = await Promise.all([
    site.key === SITE.key ? getCompatibilityProducts().catch((error) => {
      if (site.key === "nas-storage") return [];
      throw error;
    }) : [],
    listSanityProductProfiles({ siteKey: site.key }),
  ]);
  // listSanityProductProfiles() degrades to [] on failure. The
  // detailed catalogue lives in Sanity, so an empty result on the
  // cached path means a transient failure, not an empty shop:
  // throw so the partial merge is never cached for a day. The
  // wrapper below then serves the catalogue-only merge uncached,
  // preserving availability without poisoning the cache.
  if (requireSanity && site.key === "smart-home" && sanityProfiles.length === 0) {
    throw new Error("Sanity product profiles unavailable");
  }
  return mergeCompatibilityProducts(catalogueProducts, sanityProfiles, site.key === "nas-storage" ? NAS_COMPATIBILITY_PRODUCTS : []);
}

/**
 * The merged compatibility catalogue, cached for a day in the
 * framework data cache (response store on Cloudflare, incremental
 * cache on Vercel) — not process memory, so every Worker isolate
 * shares it. Repeat picker API calls filter this cached merge
 * instead of repeating the Sanity + Supabase reads and the
 * 1,534-product merge/sort on every request. The underlying reads
 * keep their own daily fetch cache as a second layer.
 */
function loadCompatibilityCatalogueCached(siteKey) {
  const site = getSiteConfig(siteKey);
  return unstable_cache(
    () => loadCompatibilityCatalogueUncached({ requireSanity: true, siteKey: site.key }),
    [`${site.cachePrefix}-compatibility-products-merged-v3`],
    {
      revalidate: 2592000,
      tags: [
        `${site.cachePrefix}-compatibility-products`,
        `${site.cachePrefix}-supabase-public`,
        ...(site.key === "smart-home" ? ["compatibility-products", "supabase-public"] : []),
      ],
    },
  )();
}

/**
 * Cached merged catalogue, with an uncached catalogue-only
 * fallback if the cached load fails (see requireSanity above).
 * @returns {Promise<{ products: Array<object>, typeOptions: string[] }>}
 */
export async function loadCompatibilityCatalogue(siteKey = SITE.key) {
  try {
    return await loadCompatibilityCatalogueCached(siteKey);
  } catch {
    return loadCompatibilityCatalogueUncached({ siteKey });
  }
}

/**
 * All checkable compatibility products as picker views.
 * @returns {Promise<Array<object>>}
 */
export async function loadCompatibilityProducts(siteKey = SITE.key) {
  const { products } = await loadCompatibilityCatalogue(siteKey);
  return products;
}

/**
 * One checkable product by slug for a share link, resolved from
 * the same cached merged catalogue the picker searches, so the
 * selected product always matches the picker entry exactly.
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function loadCompatibilityProductBySlug(slug, siteKey = SITE.key) {
  const { products } = await loadCompatibilityCatalogue(siteKey);
  return products.find((product) => product.slug === slug) ?? null;
}


/**
 * @param {{products:Array<object>,typeOptions:string[]}} catalogue
 * @returns {{body:string,etag:string}}
 */
function indexPayload(catalogue) {
  const body = JSON.stringify(
    buildCompatibilityProductIndex(catalogue.products, catalogue.typeOptions),
  );
  // Small stable validator; not a security hash. It lets repeat
  // index requests answer 304 instead of resending the catalogue.
  let hash = 2166136261;
  for (let i = 0; i < body.length; i += 1) {
    hash ^= body.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return { body, etag: `"compat-index-${(hash >>> 0).toString(36)}-${body.length}"` };
}

function loadCompatibilityIndexCached(siteKey) {
  const site = getSiteConfig(siteKey);
  return unstable_cache(
    async () => indexPayload(await loadCompatibilityCatalogue(site.key)),
    [`${site.cachePrefix}-compatibility-products-index-v3`],
    {
      revalidate: 2592000,
      tags: [
        `${site.cachePrefix}-compatibility-products`,
        `${site.cachePrefix}-supabase-public`,
        ...(site.key === "smart-home" ? ["compatibility-products", "supabase-public"] : []),
      ],
    },
  )();
}

/**
 * Prebuilt compact picker index JSON. Caching the serialised body
 * avoids rebuilding dictionaries/tuples and re-stringifying 1,534
 * products on every Worker request.
 * @returns {Promise<{ body: string, etag: string }>}
 */
export async function loadCompatibilityProductIndex(siteKey = SITE.key) {
  try {
    return await loadCompatibilityIndexCached(siteKey);
  } catch {
    return indexPayload(await loadCompatibilityCatalogueUncached({ siteKey }));
  }
}
