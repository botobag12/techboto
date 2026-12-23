import { listingApiResponse } from "@/lib/directory/listing-api";

/**
 * GET /api/listings/products?q=&brand=&type=&protocol=&ecosystem=
 *   &price=&availability=&tier=&sort=&page=&perPage=
 * One filtered page of the /products listing from the daily-cached
 * merged dataset. Same filter params and semantics as the page.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function GET(request) {
  return listingApiResponse("products", request);
}
