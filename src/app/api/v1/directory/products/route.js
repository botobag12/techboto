import { getCategoryBySlug, getProductTypes, getPublishedProducts } from "@/lib/products/queries";
import { productSummary, matchesSmartHome } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildProductProfilesQuery } from "@/lib/directory/sanity-queries";

/**
 * GET /api/v1/directory/products?q=&type=&brand=&limit=&offset=
 * Integrated product list: Supabase published products joined with
 * Sanity productProfile editorial by slug. Specs/compatibility
 * stay Supabase; Sanity explains. No exact prices, no totals.
 */
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const type = url.searchParams.get("type") || "";
    const brand = url.searchParams.get("brand") || "";
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 48));
    const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
    const category = await getCategoryBySlug("smart-home");
    if (!category) return Response.json({ products: [], hasMore: false });
    const types = await getProductTypes(category.id);
    const typeRow = types.find((t) => t.slug === type);
    const [products, sanityProfiles] = await Promise.all([
      getPublishedProducts({
        categoryId: category.id,
        productTypeId: typeRow?.id,
        limit: 2000,
        sort: "name-asc",
      }),
      (async () => {
        try {
          const { query, params } = buildProductProfilesQuery({
            brandSlug: brand || null,
            limit: 500,
          });
          return (await getSanityClient().fetch(query, params)) ?? [];
        } catch {
          return [];
        }
      })(),
    ]);
    const profileBySlug = new Map(sanityProfiles.map((p) => [p.slug, p]));
    let filtered = products;
    if (brand) filtered = filtered.filter((p) => p.brands?.slug === brand);
    if (q) filtered = filtered.filter((p) => matchesSmartHome(p, q));
    const joined = filtered.map((p) => {
      const profile = profileBySlug.get(p.slug);
      return {
        ...productSummary(p),
        tier: profile ? "detailed" : "catalogue",
        summary: profile?.summary ?? p.description ?? p.tagline ?? null,
        ecosystems: profile?.ecosystems ?? [],
        countriesAvailable: profile?.countriesAvailable ?? [],
        lastVerifiedAt: profile?.lastVerifiedAt ?? null,
      };
    });
    return Response.json({
      products: joined.slice(offset, offset + limit),
      hasMore: joined.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
