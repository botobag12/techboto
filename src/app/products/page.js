import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ListingFilterBar from "@/components/directory/ListingFilterBar";
import BasicListingCards from "@/components/directory/BasicListingCards";
import {
  getBrands,
  getCategoryBySlug,
  getProductTypes,
  getPublishedProductFacetSpecs,
  getPublishedProducts,
} from "@/lib/products/queries";
import { SMART_HOME_TYPES } from "@/lib/smart-home";
import { getProductDirectoryListing } from "@/lib/directory/service";
import {
  applyListingFilters,
  buildListingHref,
  facetsFromSpecs,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 60;
export const metadata = {
  title: "Smart Home Products Worldwide",
  description:
    "Verified smart home products from every brand: search and filter by category, brand, protocol, ecosystem, price band and availability.",
  alternates: { canonical: "/products" },
};

/**
 * All smart-home products, regardless of brand — detailed profiles
 * and human-approved basic listings in one searchable, filterable,
 * paginated listing. Filter state lives in the URL (shareable);
 * the clean /products URL stays canonical.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  let products = [];
  let brands = [];
  let facetSpecs = new Map();
  let typeSlugById = new Map();
  let error = false;
  try {
    const category = await getCategoryBySlug("smart-home");
    const types = category ? await getProductTypes(category.id) : [];
    typeSlugById = new Map(types.map((t) => [t.id, t.slug]));
    [products, brands, facetSpecs] = await Promise.all([
      getPublishedProducts({ limit: 1000, sort: "name-asc" }),
      getBrands(),
      getPublishedProductFacetSpecs(),
    ]);
  } catch {
    error = true;
  }

  const directory = await getProductDirectoryListing(products);
  const basicListings = directory.basic;
  const brandNameBySlug = new Map(brands.map((b) => [b.slug, b.name]));
  for (const listing of basicListings) {
    if (listing.brandSlug && !brandNameBySlug.has(listing.brandSlug)) {
      brandNameBySlug.set(listing.brandSlug, listing.brandName || listing.brandSlug);
    }
  }
  for (const entry of directory.detailed) {
    if (entry.brandSlug && !brandNameBySlug.has(entry.brandSlug)) {
      brandNameBySlug.set(entry.brandSlug, entry.brandName || entry.brandSlug);
    }
  }
  const brandOptions = [...brandNameBySlug.entries()]
    .sort((a, b) => a[1].localeCompare(b[1]));
  const filters = parseListingFilters(params, {
    typeSlugs: SMART_HOME_TYPES.map(([slug]) => slug),
    brandSlugs: brandOptions.map(([slug]) => slug),
  });

  const detailedRows = directory.detailed.map((entry) => {
    const p = entry.product;
    const profile = entry.profile;
    const facets = p ? facetsFromSpecs(facetSpecs.get(p.id)) : { protocols: profile?.protocols ?? [], ecosystems: profile?.ecosystems ?? [] };
    return {
      kind: "detailed",
      product: p,
      profile,
      name: entry.name,
      slug: entry.slug,
      tier: "detailed",
      brandSlug: entry.brandSlug,
      brandName: entry.brandName || brandNameBySlug.get(entry.brandSlug) || "",
      typeSlug: entry.typeSlug ?? (p ? typeSlugById.get(p.product_type_id) ?? null : null),
      protocols: facets.protocols,
      ecosystems: facets.ecosystems,
      pricePosition: p?.price_position ?? null,
      countries: profile?.countriesAvailable ?? [],
      searchText: [entry.name, p?.model, profile?.modelNumber, p?.tagline, profile?.summary, entry.brandName].filter(Boolean).join(" "),
      sortName: entry.name,
    };
  });
  const basicRows = basicListings.map((listing) => ({
      kind: "basic",
      listing,
      name: listing.name,
      slug: listing.slug,
      tier: "basic",
      brandSlug: listing.brandSlug,
      brandName: listing.brandName ?? "",
      typeSlug: listing.productTypeSlug,
      protocols: listing.ecosystems ?? [],
      ecosystems: listing.ecosystems ?? [],
      pricePosition: null,
      countries: listing.countries ?? [],
      searchText: [listing.name, listing.model, listing.brandName, listing.summary]
        .filter(Boolean)
        .join(" "),
      sortName: listing.name,
    }));

  const result = applyListingFilters([...detailedRows, ...basicRows], filters);
  const detailedShown = result.items.filter((r) => r.kind === "detailed");
  const basicShown = result.items.filter((r) => r.kind === "basic").map((r) => r.listing);

  return (
    <div>
      <PageBanner
        title="TechBoto Smart Home Products"
        subtitle="Every verified smart home product in one place, regardless of brand. Brand is shown on every card; compatibility decides our recommendation."
        image="/images/banners/categories.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Smart Home Products" }]} />
        <ListingFilterBar
          action="/products"
          filters={filters}
          searchLabel="Search products, brands or models — e.g. doorbell, Matter lock"
          brandOptions={brandOptions}
          typeOptions={SMART_HOME_TYPES.map(([slug, name]) => [slug, name])}
          showProtocol
          showEcosystem
          showPrice
          showAvailability
          showTier
        />
        <p className="mt-6 border-t border-line pt-5 text-sm text-muted" role="status">
          {error
            ? "Products unavailable right now."
            : `${result.total} smart home product${result.total === 1 ? "" : "s"} match — page ${result.page} of ${result.totalPages}.`}
        </p>
        {detailedShown.length ? (
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {detailedShown.map((row) => row.product ? (
              <ProductCard key={row.slug} product={row.product} />
            ) : (
              <Link key={row.slug} href={`/products/${row.slug}`} className="rounded-xl border border-line bg-surface p-5 shadow-sm transition hover:border-brand hover:shadow-md">
                <p className="eyebrow">Detailed profile</p>
                <h3 className="mt-1 text-lg font-bold">{row.name}</h3>
                {row.brandName ? <p className="mt-1 text-sm font-medium text-muted">{row.brandName}</p> : null}
                {row.profile?.summary ? <p className="mt-2 line-clamp-3 text-sm text-muted">{row.profile.summary}</p> : null}
              </Link>
            ))}
          </div>
        ) : null}
        <BasicListingCards
          listings={basicShown}
          heading="Basic listings"
          description="Human-approved basic listings from the manufacturer's official website while we verify specifications for the detailed TechBoto profile. Basic listings make no compatibility claim."
        />
        {!result.items.length && !error ? (
          <div className="mt-8">
            <EmptyState
              title="No smart home products match"
              description="Try removing a filter or another search term. New brands and products are added only after official-source verification."
            />
            <p className="mt-4 text-sm">
              <Link className="font-medium text-brand" href="/products">
                Clear all filters →
              </Link>
            </p>
          </div>
        ) : null}
        <div className="mt-10">
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            buildHref={(page) => buildListingHref("/products", filters, { page })}
          />
        </div>
      </div>
    </div>
  );
}
