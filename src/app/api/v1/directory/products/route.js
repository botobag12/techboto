import { getCategoryBySlug, getProductTypes, getPublishedProducts } from "@/lib/products/queries";
import { productSummary, matchesSmartHome } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildProductProfilesQuery } from "@/lib/directory/sanity-queries";
import { listBasicProductListings, mergeBasicListings } from "@/lib/directory/service";

/**
 * GET /api/v1/directory/products?q=&type=&brand=&limit=&offset=&includeBasic=
 * Integrated product list: Supabase published products joined with
 * Sanity productProfile editorial by slug. Specs/compatibility
 * stay Supabase; Sanity explains. Human-approved basic listings
 * are included by default under the same q/type/brand filters,
 * labelled tier "basic" with indexable false and their
 * /products/basic/<slug> href (pass includeBasic=false to opt
 * out); a slug with a catalogue/detailed entry never also appears
 * as basic. No exact prices, no totals.
 */
export async function GET(req) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const type = url.searchParams.get("type") || "";
    const brand = url.searchParams.get("brand") || "";
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 48));
    const offset = Math.max(0, Number(url.searchParams.get("offset")) || 0);
    const includeBasic = url.searchParams.get("includeBasic") !== "false";
    const category = await getCategoryBySlug("smart-home");
    const types = category ? await getProductTypes(category.id) : [];
    const typeRow = types.find((t) => t.slug === type);
    const [products, sanityProfiles, basicListings] = await Promise.all([
      category
        ? getPublishedProducts({
            categoryId: category.id,
            productTypeId: typeRow?.id,
            limit: 2000,
            sort: "name-asc",
          })
        : [],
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
      includeBasic ? listBasicProductListings() : [],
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
        indexable: true,
        summary: profile?.summary ?? p.description ?? p.tagline ?? null,
        ecosystems: profile?.ecosystems ?? [],
        countriesAvailable: profile?.countriesAvailable ?? [],
        lastVerifiedAt: profile?.lastVerifiedAt ?? null,
      };
    });
    const needle = q.trim().toLowerCase();
    const filteredBasic = basicListings.filter((basic) => {
      if (brand && basic.brandSlug !== brand) return false;
      if (type && basic.productTypeSlug !== type) return false;
      if (
        needle &&
        ![basic.name, basic.brandName, basic.model, basic.summary]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
    const withBasic = mergeBasicListings(joined, filteredBasic).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    return Response.json({
      products: withBasic.slice(offset, offset + limit),
      hasMore: withBasic.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
