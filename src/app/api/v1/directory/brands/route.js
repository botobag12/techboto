import { getBrands, getCategoryBySlug, getPublishedProducts } from "@/lib/products/queries";
import { brandSummary } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildBrandProfilesQuery } from "@/lib/directory/sanity-queries";

/**
 * GET /api/v1/directory/brands
 * Integrated brand list: Supabase brands with published smart-home
 * products, joined with Sanity brandProfile editorial by slug.
 * Publishing a brandProfile in Studio enriches the entry with no
 * code change. No listing totals are published.
 */
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 100));
    const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
    const category = await getCategoryBySlug("smart-home");
    const [brands, products, sanityProfiles] = await Promise.all([
      getBrands(),
      category
        ? getPublishedProducts({ categoryId: category.id, limit: 2000, sort: "name-asc" })
        : [],
      (async () => {
        try {
          const { query, params } = buildBrandProfilesQuery({ limit: 500 });
          return (await getSanityClient().fetch(query, params)) ?? [];
        } catch {
          return [];
        }
      })(),
    ]);
    const slugsWithProducts = new Set(products.map((p) => p.brands?.slug).filter(Boolean));
    const profileBySlug = new Map(sanityProfiles.map((p) => [p.slug, p]));
    const joined = brands
      .filter((b) => slugsWithProducts.has(b.slug))
      .map((b) => {
        const profile = profileBySlug.get(b.slug);
        return {
          ...brandSummary(b),
          tier: profile ? "detailed" : "catalogue",
          summary: profile?.summary ?? b.description ?? null,
          history: profile?.history ?? null,
          countriesServed: profile?.countriesServed ?? [],
          ecosystems: profile?.ecosystems ?? [],
          lastVerifiedAt: profile?.lastVerifiedAt ?? null,
        };
      });
    return Response.json({
      brands: joined.slice(offset, offset + limit),
      hasMore: joined.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
