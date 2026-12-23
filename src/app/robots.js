import { headers } from "next/headers";
import { getRequestHost, robotsRouteForHost } from "@/lib/seo/indexing";

// Host-dependent: preview hosts disallow all crawling, production keeps
// the established rules and sitemap. This tiny route is intentionally
// dynamic so a host-free cache entry can never serve production rules
// on workers.dev (or preview rules on www).
export const dynamic = "force-dynamic";

/**
 * Generate robots.txt for the current request host.
 * @returns {Promise<object>} Next.js robots route object.
 */
export default async function robots() {
  return robotsRouteForHost(getRequestHost(await headers()));
}
