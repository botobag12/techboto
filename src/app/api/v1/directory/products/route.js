import { getCategoryBySlug, getProductTypes, getPublishedProductFacetSpecs, getPublishedProducts } from "@/lib/products/queries";
import { facetsFromSpecs, matchesListingFilters, parseListingFilters } from "@/lib/directory/listing-filters";
import { productSummary, matchesSmartHome } from "@/lib/smart-home";
import { sanityProfileCardImage } from "@/lib/sanity/images";
import { listBasicProductListings, listSanityProductProfiles, mergeBasicListings } from "@/lib/directory/service";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_PRODUCT_SEARCH_SUMMARIES } from "@/lib/nas/catalogue";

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
    if (IS_NAS_SITE) {
      const needle = q.trim().toLowerCase();
      const rows = NAS_PRODUCT_SEARCH_SUMMARIES
        .filter((seed) => (!brand || seed.brandSlug === brand) && (!type || seed.productTypeSlug === type) && (!needle || seed.searchText.toLowerCase().includes(needle)))
        .map((seed) => ({ ...seed, brandName: seed.brand, typeSlug: seed.productTypeSlug, summary: seed.description, ecosystems: [], protocols: [], countriesAvailable: [], indexable: true }))
        .filter((entry) => matchesListingFilters({ name: entry.name, slug: entry.slug, tier: "detailed", brandSlug: entry.brandSlug, brandName: entry.brandName, typeSlug: entry.typeSlug, protocols: [], ecosystems: [], pricePosition: entry.pricePosition, countries: [], searchText: entry.searchText }, { ...filters, q: "", brand: "", type: "" }))
        .sort((a, b) => filters.sort === "name-desc" ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name));
      return Response.json({ products: rows.slice(offset, offset + limit), hasMore: rows.length > offset + limit });
    }
    const category = await getCategoryBySlug(SITE.categorySlug).catch(() => null);
    const types = category ? await getProductTypes(category.id).catch(() => []) : SITE.types.map(([slug,name])=>({id:slug,slug,name}));
    const typeRow = types.find((t) => t.slug === type);
    const [products, sanityProfiles, basicListings, facetSpecs] = await Promise.all([
      category
        ? getPublishedProducts({
            categoryId: category.id,
            productTypeId: typeRow?.id,
            limit: 2000,
            sort: "name-asc",
          }).catch(() => [])
        : [],
      listSanityProductProfiles({ brandSlug: brand || null }).catch(() => []),
      includeBasic ? listBasicProductListings().catch(() => []) : [],
      getPublishedProductFacetSpecs().catch(() => new Map()),
    ]);
    const profileBySlug = new Map(sanityProfiles.map((p) => [p.slug, p]));
    let filtered = products;
    if (brand) filtered = filtered.filter((p) => p.brands?.slug === brand);
    if (q) filtered = filtered.filter((p) => matchesSmartHome(p, q));
    const joined = filtered.map((p) => {
      const profile = profileBySlug.get(p.slug);
      const sanityImage = sanityProfileCardImage(profile, p.name);
      return {
        ...productSummary(p),
        ...(sanityImage ? { image: sanityImage } : {}),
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
    const catalogueSlugs = new Set(products.map((p) => p.slug));
    const needleEarly = q.trim().toLowerCase();
    for (const profile of sanityProfiles) {
      if (catalogueSlugs.has(profile.slug)) continue;
      if (type && profile.productTypeSlug !== type) continue;
      if (
        needleEarly &&
        ![profile.title, profile.modelNumber, profile.summary, profile.brandSlug]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(needleEarly)
      ) {
        continue;
      }
      joined.push({
        id: `sanity-${profile.slug}`,
        name: profile.title,
        model: profile.modelNumber ?? null,
        slug: profile.slug,
        tagline: profile.summary ?? null,
        brand: null,
        brandSlug: profile.brandSlug ?? null,
        brandLogo: null,
        image: sanityProfileCardImage(profile, profile.title),
        verificationStatus: profile.verificationStatus ?? null,
        pricePosition: null,
        href: `/products/${profile.slug}`,
        tier: "detailed",
        indexable: true,
        summary: profile.summary ?? null,
        ecosystems: profile.ecosystems ?? [],
        protocols: profile.protocols ?? [],
        typeSlug: profile.productTypeSlug ?? null,
        countriesAvailable: profile.countriesAvailable ?? [],
        lastVerifiedAt: null,
      });
    }
    if (IS_NAS_SITE) {
      const seen = new Set(joined.map((entry) => entry.slug));
      const needleSeed = q.trim().toLowerCase();
      for (const seed of NAS_PRODUCT_SEARCH_SUMMARIES) {
        if (seen.has(seed.slug)) continue;
        if (brand && seed.brandSlug !== brand) continue;
        if (type && seed.productTypeSlug !== type) continue;
        if (needleSeed && !seed.searchText.toLowerCase().includes(needleSeed)) continue;
        joined.push({ ...seed, brandName: seed.brand, typeSlug: seed.productTypeSlug, summary: seed.description, ecosystems: [], protocols: [], countriesAvailable: [], indexable: true });
      }
    }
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
