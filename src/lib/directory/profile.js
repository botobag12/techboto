import { getSanityClient } from "../sanity/client.js";
import {
  buildBrandProfileQuery,
  buildProductProfileQuery,
} from "./sanity-queries.js";

/**
 * Published Sanity detailed profile for a brand/product slug, or
 * null. Sanity unreachable/unconfigured degrades to catalogue-only
 * rendering — never invented editorial. Drafts never match: the
 * client reads the published perspective.
 * @param {"brand"|"product"} entityType
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getSanityDirectoryProfile(entityType, slug) {
  try {
    const builder =
      entityType === "brand" ? buildBrandProfileQuery : buildProductProfileQuery;
    const { query, params } = builder(slug);
    return (await getSanityClient().fetch(query, params, { next: { revalidate: 2592000 } })) ?? null;
  } catch {
    return null;
  }
}
