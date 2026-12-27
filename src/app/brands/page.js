import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import ListingBrowser from "@/components/directory/ListingBrowser";
import { SITE } from "@/lib/site-config";
import { loadListingDatasets } from "@/lib/directory/listing-datasets";
import {
  applyListingFilters,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 2592000; // 30d safety TTL, targeted invalidation; see docs/architecture-low-write.md
export const metadata = {
  title: `${SITE.name} Brands Worldwide`,
  description:
    `${SITE.fullName} brand profiles worldwide: search and filter brands by availability and listing type.`,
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
        title={`${SITE.fullName} Brands`}
        subtitle={`Brand profiles worldwide: description, history, foundation year, headquarters and every verified ${SITE.name.toLowerCase()} product inside.`}
        image={SITE.bannerImage}
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: `${SITE.name} Brands` }]} />
        <p className="mt-6 max-w-3xl text-muted">
          We recommend opening the brand profile before choosing a product:
          compatibility, regional availability and support decide whether a product belongs in your setup.
        </p>
        <ListingBrowser
          kind="brands"
          basePath="/brands"
          initialResult={initialResult}
          searchLabel={SITE.key === "nas-storage" ? "Search brands — e.g. Synology, QNAP, UGREEN" : "Search brands — e.g. Aqara, Hive, locks"}
          filterFlags={{
            showEcosystem: true,
            showAvailability: true,
            showTier: true,
          }}
          statusNoun="Brands"
          unavailable={!initialResult.total}
          unavailableText={`${SITE.name} brands unavailable right now.`}
          emptyTitle={`No ${SITE.name.toLowerCase()} brands match`}
          emptyDescription="Try removing a filter or another search term."
          basicHeading="Basic listings"
          basicDescription="Human-approved basic listings from the brand's official website while we research the detailed TechBoto profile. Basic listings make no compatibility claim."
        />
      </div>
    </div>
  );
}
