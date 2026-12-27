import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  documentBelongsToSite,
  revalidationTargets,
  revalidatesDirectoryDatasets,
} from "@/lib/sanity/revalidate-paths";
import { SITE } from "@/lib/site-config";

export const dynamic = "force-dynamic";

/** @param {string} a @param {string} b @returns {boolean} */
function secretMatches(a, b) {
  const ba = Buffer.from(a); const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/**
 * Sanity publish/unpublish webhook. Configure in Sanity project
 * API > Webhooks: POST https://www.techboto.com/api/revalidate/sanity
 * with header `x-sanity-secret: <SANITY_REVALIDATE_SECRET>` (same
 * value as the Vercel env var). Hourly ISR remains the safety net.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function POST(request) {
  const expected = process.env.SANITY_REVALIDATE_SECRET;
  if (!expected) return Response.json({ ok: false, error: "revalidation not configured" }, { status: 503 });
  const supplied = request.headers.get("x-sanity-secret") ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!supplied || !secretMatches(supplied, expected)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  let doc = {};
  try { doc = await request.json(); } catch { doc = {}; }
  // Both Workers receive every webhook from the shared Sanity
  // project; ignore documents belonging to the other site so a
  // NAS publish never invalidates Smart Home (and vice versa).
  if (!documentBelongsToSite(doc, SITE.key)) {
    return Response.json({ ok: true, revalidated: [], skipped: "other-site" });
  }
  const targets = revalidationTargets(doc);
  for (const t of targets) revalidatePath(t.path, t.type);
  // Only directory documents feed the merged listing/compatibility
  // datasets; a blog publish must not stale them (each stale
  // dataset a crawler refreshes rewrites Durable Object rows).
  if (revalidatesDirectoryDatasets(doc)) {
    revalidateTag(`${SITE.cachePrefix}-directory-listings`, "max");
    revalidateTag(`${SITE.cachePrefix}-compatibility-products`, "max");
    if (SITE.key === "smart-home") {
      revalidateTag("directory-listings", "max");
      revalidateTag("compatibility-products", "max");
    }
  }
  return Response.json({ ok: true, revalidated: targets.map((t) => t.path) });
}
