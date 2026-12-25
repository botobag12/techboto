import { getBrands, getCategoryBySlug, getPublishedProducts } from "@/lib/products/queries";
import { brandSummary } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildBrandProfilesQuery } from "@/lib/directory/sanity-queries";
import { listBasicBrandListings, mergeBasicListings } from "@/lib/directory/service";
import { matchesListingFilters, parseListingFilters } from "@/lib/directory/listing-filters";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_BRAND_SEARCH_SUMMARIES } from "@/lib/nas/catalogue";

/**
 * GET /api/v1/directory/brands?q=&ecosystem=&availability=&tier=&sort=&limit=&offset=&includeBasic=
 * Integrated brand list: Supabase brands with published site-category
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
    const filters = parseListingFilters(Object.fromEntries(url.searchParams));
    if (IS_NAS_SITE) {
      const rows = NAS_BRAND_SEARCH_SUMMARIES
        .map((seed) => ({ ...seed, indexable: true, summary: seed.description, ecosystems: [], countriesServed: [] }))
        .filter((entry) => matchesListingFilters({ name: entry.name, slug: entry.slug, tier: "detailed", brandSlug: entry.slug, brandName: entry.name, protocols: [], ecosystems: [], pricePosition: null, countries: [], productCount: entry.productCount, searchText: entry.searchText }, filters))
        .sort((a, b) => filters.sort === "name-desc" ? b.name.localeCompare(a.name) : filters.sort === "products-desc" ? b.productCount - a.productCount || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
      return Response.json({ brands: rows.slice(offset, offset + limit), hasMore: rows.length > offset + limit });
    }
    const category = await getCategoryBySlug(SITE.categorySlug).catch(() => null);
    const [brands, products, sanityProfiles, basicListings] = await Promise.all([
      getBrands().catch(() => []),
      category
        ? getPublishedProducts({ categoryId: category.id, limit: 2000, sort: "name-asc" }).catch(() => [])
        : [],
      (async () => {
        try {
          const { query, params } = buildBrandProfilesQuery({ limit: 500 });
          return (await getSanityClient().fetch(query, params)) ?? [];
        } catch {
          return [];
        }
      })(),
      includeBasic ? listBasicBrandListings().catch(() => []) : [],
    ]);
    const slugsWithProducts = new Set(products.map((p) => p.brands?.slug).filter(Boolean));
    const profileBySlug = new Map(sanityProfiles.map((p) => [p.slug, p]));
    const catalogueSlugs = new Set(brands.map((b) => b.slug));
    const sanityOnly = sanityProfiles.filter((p) => !catalogueSlugs.has(p.slug)).map((p) => ({
      slug: p.slug, name: p.title, description: p.summary ?? null,
    }));
    const joined = [...brands.filter((b) => slugsWithProducts.has(b.slug)), ...sanityOnly]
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
    if (IS_NAS_SITE) {
      const seen = new Set(joined.map((entry) => entry.slug));
      for (const seed of NAS_BRAND_SEARCH_SUMMARIES) {
        if (!seen.has(seed.slug)) joined.push({ ...seed, indexable: true, summary: seed.description, ecosystems: [], countriesServed: [] });
      }
    }
    const counts = {};
    for (const prod of products) {
      if (prod.brands?.slug) counts[prod.brands.slug] = (counts[prod.brands.slug] || 0) + 1;
    }
    const withBasic = mergeBasicListings(joined, basicListings)
      .map((entry) => ({ ...entry, productCount: entry.productCount ?? counts[entry.slug] ?? 0 }))
      .filter((entry) =>
        matchesListingFilters(
          {
            name: entry.name,
            slug: entry.slug,
            tier: entry.tier === "basic" ? "basic" : "detailed",
            brandSlug: entry.slug,
            brandName: entry.name,
            protocols: entry.ecosystems ?? [],
            ecosystems: entry.ecosystems ?? [],
            pricePosition: null,
            countries: entry.countriesServed ?? entry.countries ?? [],
            productCount: entry.productCount,
            searchText: [entry.name, entry.summary, entry.description].filter(Boolean).join(" "),
          },
          filters,
        ),
      )
      .sort((a, b) =>
        filters.sort === "name-desc"
          ? b.name.localeCompare(a.name)
          : filters.sort === "products-desc"
            ? b.productCount - a.productCount || a.name.localeCompare(b.name)
            : a.name.localeCompare(b.name),
      );
    return Response.json({
      brands: withBasic.slice(offset, offset + limit),
      hasMore: withBasic.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
