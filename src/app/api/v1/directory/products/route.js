import { getCategoryBySlug, getProductTypes, getPublishedProductFacetSpecs, getPublishedProducts } from "@/lib/products/queries";
import { facetsFromSpecs, matchesListingFilters, parseListingFilters } from "@/lib/directory/listing-filters";
import { productSummary, matchesSmartHome } from "@/lib/smart-home";
import { getSanityClient } from "@/lib/sanity/client";
import { buildProductProfilesQuery } from "@/lib/directory/sanity-queries";
import { listBasicProductListings, mergeBasicListings } from "@/lib/directory/service";

/**
 * GET /api/v1/directory/products?q=&type=&brand=&protocol=&ecosystem=&price=&availability=&tier=&sort=&limit=&offset=&includeBasic=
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
    const filters = parseListingFilters(Object.fromEntries(url.searchParams));
    const category = await getCategoryBySlug("smart-home");
    const types = category ? await getProductTypes(category.id) : [];
    const typeRow = types.find((t) => t.slug === type);
    const [products, sanityProfiles, basicListings, facetSpecs] = await Promise.all([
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
      getPublishedProductFacetSpecs(),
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
        ecosystems: [...new Set([...(profile?.ecosystems ?? []), ...facetsFromSpecs(facetSpecs.get(p.id)).ecosystems])],
        protocols: facetsFromSpecs(facetSpecs.get(p.id)).protocols,
        typeSlug: types.find((t) => t.id === p.product_type_id)?.slug ?? null,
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
    const merged = mergeBasicListings(joined, filteredBasic);
    const withBasic = merged
      .filter((entry) =>
        matchesListingFilters(
          {
            name: entry.name,
            slug: entry.slug,
            tier: entry.tier === "basic" ? "basic" : "detailed",
            brandSlug: entry.brandSlug ?? null,
            brandName: entry.brandName ?? entry.brand ?? "",
            typeSlug: entry.typeSlug ?? entry.productTypeSlug ?? null,
            protocols: entry.protocols ?? entry.ecosystems ?? [],
            ecosystems: entry.ecosystems ?? [],
            pricePosition: entry.pricePosition ?? null,
            countries: entry.countriesAvailable ?? entry.countries ?? [],
            searchText: [entry.name, entry.model, entry.brandName ?? entry.brand, entry.summary]
              .filter(Boolean)
              .join(" "),
          },
          { ...filters, q: "", brand: "", type: "" },
        ),
      )
      .sort((a, b) =>
        filters.sort === "name-desc"
          ? b.name.localeCompare(a.name)
          : a.name.localeCompare(b.name),
      );
    return Response.json({
      products: withBasic.slice(offset, offset + limit),
      hasMore: withBasic.length > offset + limit,
    });
  } catch {
    return Response.json({ error: "Catalogue unavailable" }, { status: 503 });
  }
}
