import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import JsonLd from "@/components/seo/JsonLd";
import EmptyState from "@/components/ui/EmptyState";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import { SMART_HOME_TYPES, ECOSYSTEMS } from "@/lib/smart-home";
import {
  ECOSYSTEM_FILTERS,
  PROTOCOL_FILTERS,
  buildListingHref,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

export const revalidate = 86400;
export const metadata = {
  title: "Smart Home Categories",
  description:
    "Browse TechBoto Smart Home categories: controllers, lighting, security, locks, climate, sensors, energy and appliances. Search categories or filter products by protocol and ecosystem.",
  alternates: { canonical: "/categories" },
  openGraph: {
    title: "Smart Home Categories | TechBoto",
    description: "Controllers, lighting, security, locks, climate, sensors, energy and appliances.",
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
    { "@type": "ListItem", position: 2, name: "Smart Home Categories" },
  ],
};

/**
 * Smart-home subcategories only, searchable, with protocol and
 * ecosystem browse paths into the filtered product listing.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CategoriesPage({ searchParams }) {
  const filters = parseListingFilters(await searchParams);
  const q = filters.q.toLowerCase();
  const types = SMART_HOME_TYPES.filter(
    ([slug, name, description]) =>
      !q || `${slug} ${name} ${description}`.toLowerCase().includes(q),
  );
  const empty = parseListingFilters({});
  return (
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <PageBanner
        title="TechBoto Smart Home Categories"
        subtitle="One focus, done properly: controllers, lighting, security, locks, climate, sensors and energy — each with compatibility-first specifications."
        image="/images/banners/categories.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Smart Home Categories" }]} />
        <form
          method="get"
          action="/categories"
          className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-sm sm:flex-row"
          aria-label="Search categories"
        >
          <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-muted">
            Search categories
            <input
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="e.g. locks, lighting, cameras"
              inputMode="search"
              className="w-full rounded-md border border-line px-3 py-2 text-base text-ink"
            />
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary px-5 py-2">Search</button>
            {filters.q ? (
              <Link href="/categories" className="btn-secondary px-4 py-2">Clear</Link>
            ) : null}
          </div>
        </form>
        {types.length ? (
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {types.map(([slug, name, description]) => (
              <Link
                key={slug}
                href={buildListingHref("/products", empty, { type: slug })}
                className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md"
              >
                <p className="eyebrow">Smart Home</p>
                <h2 className="mt-2 text-lg font-bold text-ink">{name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                <p className="mt-4 text-sm font-medium text-brand">
                  Browse {name.toLowerCase()} →
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No categories match"
              description="Try another word, or browse all smart home products with filters."
            />
          </div>
        )}
        <section className="mt-14 grid gap-6 md:grid-cols-2">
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
        </section>
        <section className="mt-14 rounded-2xl bg-brand px-6 py-10 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
            Compatibility first
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            We recommend checking the ecosystem before the product
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-white/85">
            Our pick is always the product that works with your home. Check{" "}
            {ECOSYSTEMS.join(", ")} support, exact model and regional variant
            before you buy.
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
