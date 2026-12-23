import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import ListingBrowser from "@/components/directory/ListingBrowser";
import { loadListingDatasets } from "@/lib/directory/listing-datasets";
import {
  applyListingFilters,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 86400;
export const metadata = {
  title: "Smart Home Brands Worldwide",
  description:
    "TechBoto Smart Home brand profiles worldwide: search and filter brands by ecosystem, availability and listing type.",
  alternates: { canonical: "/brands" },
};

/**
 * Worldwide smart-home brand index — detailed profiles and approved
 * basic listings in one searchable, filterable, paginated listing.
 * Daily ISR shell rendering the default first page from the cached
 * merged dataset; filtered views page through /api/listings/brands
 * with the same shareable URL filters (see ListingBrowser).
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function BrandsPage() {
  const { brands } = await loadListingDatasets();
  const initialResult = applyListingFilters(
    brands.rows,
    parseListingFilters({}),
  );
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
        <ListingBrowser
          kind="brands"
          basePath="/brands"
          initialResult={initialResult}
          searchLabel="Search brands — e.g. Aqara, Hive, locks"
          filterFlags={{
            showEcosystem: true,
            showAvailability: true,
            showTier: true,
          }}
          statusNoun="Brands"
          unavailable={!initialResult.total}
          unavailableText="Smart home brands unavailable right now."
          emptyTitle="No smart home brands match"
          emptyDescription="Try removing a filter or another search term."
          basicHeading="Basic listings"
          basicDescription="Human-approved basic listings from the brand's official website while we research the detailed TechBoto profile. Basic listings make no compatibility claim."
        />
      </div>
    </div>
  );
}
