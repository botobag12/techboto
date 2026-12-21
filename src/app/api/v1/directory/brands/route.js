import { getBrands, getCategoryBySlug, getPublishedProducts } from "@/lib/products/queries";
import { brandSummary } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildBrandProfilesQuery } from "@/lib/directory/sanity-queries";
import { listBasicBrandListings, mergeBasicListings } from "@/lib/directory/service";

/**
 * GET /api/v1/directory/brands?limit=&offset=&includeBasic=
 * Integrated brand list: Supabase brands with published smart-home
 * products, joined with Sanity brandProfile editorial by slug.
 * Publishing a brandProfile in Studio enriches the entry with no
 * code change. Human-approved basic listings are included by
 * default, labelled tier "basic" with indexable false and their
 * /brands/basic/<slug> href (pass includeBasic=false to opt out);
 * a slug with a catalogue/detailed entry never also appears as
 * basic. No listing totals are published.
 */
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 100));
    const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
    const includeBasic = url.searchParams.get("includeBasic") !== "false";
    const category = await getCategoryBySlug("smart-home");
    const [brands, products, sanityProfiles, basicListings] = await Promise.all([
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
      includeBasic ? listBasicBrandListings() : [],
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
          indexable: true,
          summary: profile?.summary ?? b.description ?? null,
          history: profile?.history ?? null,
          countriesServed: profile?.countriesServed ?? [],
          ecosystems: profile?.ecosystems ?? [],
          lastVerifiedAt: profile?.lastVerifiedAt ?? null,
        };
      });
    const withBasic = mergeBasicListings(joined, basicListings).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    return Response.json({
      brands: withBasic.slice(offset, offset + limit),
      hasMore: withBasic.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
