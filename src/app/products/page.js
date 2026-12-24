import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import ListingBrowser from "@/components/directory/ListingBrowser";
import { SMART_HOME_TYPES } from "@/lib/smart-home";
import { loadListingDatasets } from "@/lib/directory/listing-datasets";
import {
  applyListingFilters,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 86400;
export const metadata = {
  title: "Smart Home Products Worldwide",
  description:
    "Verified smart home products from every brand: search and filter by category, brand, protocol, ecosystem, price band and availability.",
  alternates: { canonical: "/products" },
};

/**
 * All smart-home products, regardless of brand — detailed profiles
 * and human-approved basic listings in one searchable, filterable,
 * paginated listing. The clean page is a daily ISR shell rendering
 * the default first page from the cached merged dataset (SEO
 * content and internal links intact); filter state lives in the
 * shareable URL and the client browser pages through
 * /api/listings/products for filtered views, so repeat visits no
 * longer rebuild the directory joins on the server. The clean
 * /products URL stays canonical.
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function ProductsPage() {
  const { products } = await loadListingDatasets();
  const initialResult = applyListingFilters(
    products.rows,
    parseListingFilters({}),
  );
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
        <ListingBrowser
          kind="products"
          basePath="/products"
          initialResult={initialResult}
          brandOptions={products.brandOptions}
          typeOptions={SMART_HOME_TYPES.map(([slug, name]) => [slug, name])}
          searchLabel="Search products, brands or models — e.g. doorbell, Matter lock"
          filterFlags={{
            showProtocol: true,
            showEcosystem: true,
            showPrice: true,
            showAvailability: true,
            showTier: true,
          }}
          statusNoun="Products"
          unavailable={!initialResult.total}
          unavailableText="Products unavailable right now."
          emptyTitle="No smart home products match"
          emptyDescription="Try removing a filter or another search term. New brands and products are added only after official-source verification."
          basicHeading="Basic listings"
          basicDescription="Human-approved basic listings from the manufacturer's official website while we verify specifications for the detailed TechBoto profile. Basic listings make no compatibility claim."
        />
      </div>
    </div>
  );
}
