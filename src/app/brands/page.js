import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ListingFilterBar from "@/components/directory/ListingFilterBar";
import { getBrands, getPublishedProducts } from "@/lib/products/queries";
import BrandLogo from "@/components/products/BrandLogo";
import BasicListingCards from "@/components/directory/BasicListingCards";
import { getBrandDirectoryListing, listBasicProductListings, mergeBasicListings } from "@/lib/directory/service";
import {
  applyListingFilters,
  buildListingHref,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 60;
export const metadata = {
  title: "Smart Home Brands Worldwide",
  description:
    "TechBoto Smart Home brand profiles worldwide: search and filter brands by ecosystem, availability and listing type.",
  alternates: { canonical: "/brands" },
};

/**
 * Worldwide smart-home brand index — detailed profiles and approved
 * basic listings in one searchable, filterable, paginated listing.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function BrandsPage({ searchParams }) {
  const params = await searchParams;
  let brands = [];
  let products = [];
  let error = false;
  try {
    [brands, products] = await Promise.all([
      getBrands(),
      getPublishedProducts({ limit: 1000, sort: "name-asc" }),
    ]);
  } catch {
    error = true;
  }
  const counts = {};
  for (const p of products) {
    if (p.brands?.slug) counts[p.brands.slug] = (counts[p.brands.slug] || 0) + 1;
  }
  const visibleBasicProducts = mergeBasicListings(
    products,
    await listBasicProductListings(),
  ).slice(products.length);
  for (const listing of visibleBasicProducts) {
    if (listing.brandSlug) counts[listing.brandSlug] = (counts[listing.brandSlug] || 0) + 1;
  }
  const filters = parseListingFilters(params);
  const directory = await getBrandDirectoryListing(brands);
  const detailedRows = directory.detailed.map((brand) => ({
    kind: "detailed",
    brand,
    name: brand.name,
    slug: brand.slug,
    tier: "detailed",
    brandSlug: brand.slug,
    brandName: brand.name,
    protocols: brand.ecosystems ?? [],
    ecosystems: brand.ecosystems ?? [],
    pricePosition: null,
    countries: brand.countries ?? [],
    productCount: counts[brand.slug] || 0,
    searchText: [brand.name, brand.description, brand.country_of_origin]
      .filter(Boolean)
      .join(" "),
    sortName: brand.name,
  }));
  const basicRows = directory.basic.map((listing) => ({
      kind: "basic",
      listing,
      name: listing.name,
      slug: listing.slug,
      tier: "basic",
      brandSlug: listing.slug,
      brandName: listing.name,
      protocols: listing.ecosystems ?? [],
      ecosystems: listing.ecosystems ?? [],
      pricePosition: null,
      countries: listing.countries ?? [],
      productCount: counts[listing.slug] || 0,
      searchText: [listing.name, listing.summary].filter(Boolean).join(" "),
      sortName: listing.name,
    }));

  const result = applyListingFilters([...detailedRows, ...basicRows], filters);
  const detailedShown = result.items.filter((r) => r.kind === "detailed");
  const basicShown = result.items.filter((r) => r.kind === "basic").map((r) => r.listing);

  return (
    <div>
      <PageBanner
        title="TechBoto Smart Home Brands"
        subtitle="Brand profiles worldwide, like courier profiles: description, history, foundation year, headquarters and every verified smart home product inside."
        image="/images/banners/categories.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Smart Home Brands" }]} />
        <p className="mt-6 max-w-3xl text-muted">
          We recommend opening the brand profile before choosing a product:
          ecosystem, regional availability and support decide whether a device
          belongs in your home.
        </p>
        <ListingFilterBar
          action="/brands"
          filters={filters}
          searchLabel="Search brands — e.g. Aqara, Hive, locks"
          showEcosystem
          showAvailability
          showTier
        />
        <p className="mt-6 border-t border-line pt-5 text-sm text-muted" role="status">
          {error && !result.total
            ? "Smart home brands unavailable right now."
            : `${result.total} smart home brand${result.total === 1 ? "" : "s"} match — page ${result.page} of ${result.totalPages}.`}
        </p>
        {detailedShown.length ? (
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {detailedShown.map(({ brand }) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md"
              >
                <BrandLogo brand={brand} />
                <p className="eyebrow mt-4">Smart Home brand</p>
                <h2 className="mt-1 text-lg font-bold">{brand.name}</h2>
                <p className="mt-2 line-clamp-3 text-sm text-muted">
                  {brand.description || "Smart home brand profile and verified products."}
                </p>
                <p className="mt-4 text-sm font-medium text-brand">
                  {counts[brand.slug] || 0} product
                  {(counts[brand.slug] || 0) === 1 ? "" : "s"} →
                </p>
              </Link>
            ))}
          </div>
        ) : null}
        <BasicListingCards
          listings={basicShown}
          heading="Basic listings"
          description="Human-approved basic listings from the brand's official website while we research the detailed TechBoto profile. Basic listings make no compatibility claim."
        />
        {!result.items.length && !error ? (
          <div className="mt-8">
            <EmptyState
              title="No smart home brands match"
              description="Try removing a filter or another search term."
            />
            <p className="mt-4 text-sm">
              <Link className="font-medium text-brand" href="/brands">
                Clear all filters →
              </Link>
            </p>
          </div>
        ) : null}
        <div className="mt-10">
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            buildHref={(page) => buildListingHref("/brands", filters, { page })}
          />
        </div>
      </div>
    </div>
  );
}
