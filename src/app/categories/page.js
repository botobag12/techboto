import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import JsonLd from "@/components/seo/JsonLd";
import CategoriesBrowser from "@/components/directory/CategoriesBrowser";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import { ECOSYSTEMS } from "@/lib/smart-home";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import {
  ECOSYSTEM_FILTERS,
  PROTOCOL_FILTERS,
  buildListingHref,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 2592000; // 30d safety TTL, targeted invalidation; see docs/architecture-low-write.md
export const metadata = {
  title: `${SITE.name} Categories`,
  description:
    `Browse ${SITE.fullName} categories and filter products by type, brand and compatibility.`,
  alternates: { canonical: "/categories" },
  openGraph: {
    title: `${SITE.name} Categories | TechBoto`,
    description: SITE.types.map(([,name])=>name).join(", ")+".",
    url: "/categories",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};
const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: `${SITE.name} Categories` },
  ],
};

/**
 * Smart-home subcategories only, searchable, with protocol and
 * ecosystem browse paths into the filtered product listing. Daily
 * ISR shell: every category renders server-side and the client
 * browser applies the shareable ?q= search, so repeat visits
 * serve the cached shell instead of a dynamic render.
 * @returns {import("react").ReactElement}
 */
export default function CategoriesPage() {
  const empty = parseListingFilters({});
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <PageBanner
        title={`${SITE.fullName} Categories`}
        subtitle={`One focus, done properly: ${SITE.types.slice(0,6).map(([,name])=>name.toLowerCase()).join(", ")} — each with compatibility-first specifications.`}
        image={SITE.bannerImage}
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: `${SITE.name} Categories` }]} />
        <CategoriesBrowser types={SITE.types} />
        {!IS_NAS_SITE ? (<section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-ink">Browse by protocol</h2>
            <p className="mt-2 text-sm text-muted">
              We recommend Matter and Thread for new homes, Zigbee and Z-Wave
              where their device range fits better.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PROTOCOL_FILTERS.map(([slug, name]) => (
                <Link
                  key={slug}
                  className="btn-secondary"
                  href={buildListingHref("/products", empty, { protocol: slug })}
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-ink">Browse by ecosystem</h2>
            <p className="mt-2 text-sm text-muted">
              Our pick is always the product that works with the ecosystem you
              already own.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ECOSYSTEM_FILTERS.map(([slug, name]) => (
                <Link
                  key={slug}
                  className="btn-secondary"
                  href={buildListingHref("/products", empty, { ecosystem: slug })}
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
        </section>) : null}
        <section className="mt-14 rounded-2xl bg-brand px-6 py-10 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
            Compatibility first
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            {IS_NAS_SITE ? "We recommend checking drives and network before the NAS" : "We recommend checking the ecosystem before the product"}
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-white/85">
            {IS_NAS_SITE ? "Our pick is always the NAS that works with your drives, RAID, network, media and backup plan. Check compatibility-list status and exact model before you buy." : <>Our pick is always the product that works with your home. Check{" "}{ECOSYSTEMS.join(", ")} support, exact model and regional variant before you buy.</>}
          </p>
          <Link
            href="/compatibility"
            className="mt-6 inline-flex rounded-md bg-white px-5 py-2.5 font-medium text-brand"
          >
            Check compatibility →
          </Link>
        </section>
      </div>
    </div>
  );
}
