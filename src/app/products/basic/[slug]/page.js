import { notFound, redirect } from "next/navigation";
import BasicListingPage from "@/components/directory/BasicListingPage";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { getBasicProductListing, getDirectoryProduct } from "@/lib/directory/service";

// Approved basic listings only (Menu Atlas model): labelled,
// source-labelled, noindex/follow and out of the sitemap until a
// detailed profile is published. On-demand rendering; a slug with
// no approved basic listing 404s, and a slug that has graduated
// to a detailed profile redirects to it.
export const revalidate = 7776000; // 90d safety TTL: targeted publishing invalidates; periodic regeneration rewrote catalogue DO metadata
export const dynamicParams = true;

const BASIC_ROBOTS = { index: false, follow: true };

/**
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (IS_NAS_SITE) return { title: "Product not found", robots: BASIC_ROBOTS };
  const listing = await getBasicProductListing(slug).catch(() => null);
  if (!listing) return { title: "Product not found", robots: BASIC_ROBOTS };
  const description =
    listing.summary ||
    `Basic listing for ${listing.name} on ${SITE.fullName}. Detailed product profile coming soon.`;
  return {
    title: `${listing.name} (basic listing)`,
    description,
    robots: BASIC_ROBOTS,
    alternates: { canonical: `/products/basic/${slug}` },
    openGraph: {
      title: `${listing.name} (basic listing) | TechBoto`,
      description,
      url: `/products/basic/${slug}`,
      type: "website",
    },
  };
}

/**
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function BasicProductPage({ params }) {
  const { slug } = await params;
  if (IS_NAS_SITE) notFound();
  const [joined, listing] = await Promise.all([
    getDirectoryProduct(slug).catch(() => null),
    getBasicProductListing(slug).catch(() => null),
  ]);
  if (joined && joined.tier !== "basic") redirect(joined.href);
  if (!joined || !listing) notFound();
  return <BasicListingPage listing={listing} />;
}
