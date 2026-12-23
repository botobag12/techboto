import { SMART_HOME_TYPES } from "../smart-home.js";
import { loadListingDatasets } from "./listing-datasets.js";
import {
  applyListingFilters,
  parseListingFilters,
} from "./listing-filters.js";

const CACHE_HEADERS = {
  "Cache-Control":
    "public, max-age=86400, s-maxage=86400, stale-while-revalidate=3600",
};

/**
 * One page of a listing dataset for /api/listings/products and
 * /api/listings/brands. Query params are the same shareable filter
 * params the listing pages use; parseListingFilters validates and
 * clamps them (unknown values dropped, page size capped at 48,
 * search text capped), so identical GETs are daily-cacheable and
 * response size is bounded. Rows carry card + facet fields only —
 * never exact prices or private data. Errors are no-store.
 * @param {"products"|"brands"} kind
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function listingApiResponse(kind, request) {
  try {
    const datasets = await loadListingDatasets();
    const dataset = datasets[kind];
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const filters = parseListingFilters(params, {
      typeSlugs:
        kind === "products" ? SMART_HOME_TYPES.map(([slug]) => slug) : [],
      brandSlugs:
        kind === "products"
          ? dataset.brandOptions.map(([slug]) => slug)
          : [],
    });
    const result = applyListingFilters(dataset.rows, filters);
    return Response.json(
      {
        ok: true,
        items: result.items,
        total: result.total,
        page: result.page,
        totalPages: result.totalPages,
        filters,
      },
      { headers: CACHE_HEADERS },
    );
  } catch (error) {
    console.error(`${kind} listing API failed:`, error);
    return Response.json(
      { ok: false, error: "Listings could not be loaded." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
