import { listingApiResponse } from "@/lib/directory/listing-api";

/**
 * GET /api/listings/brands?q=&ecosystem=&availability=&tier=
 *   &sort=&page=&perPage=
 * One filtered page of the /brands listing from the daily-cached
 * merged dataset. Same filter params and semantics as the page.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function GET(request) {
  return listingApiResponse("brands", request);
}
