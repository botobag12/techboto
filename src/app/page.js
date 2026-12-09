import Link from "next/link";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SearchBar from "@/components/layout/SearchBar";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site";
import { getCategories } from "@/lib/products/queries";
import { getGuides } from "@/lib/sanity/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "TechBoto",
  url: SITE_URL,
  description:
    "Independent technology product discovery, comparison and compatibility — not a store.",
};

/**
 * Homepage — the full version per PROJECT_REQUIREMENTS.md §6: hero,
 * the five categories (read live from Supabase), featured and popular
 * comparisons, the compatibility entry point, buying guides (Sanity)
 * and how TechBoto works.
 *
 * Sections that have no data yet render an honest empty state instead
 * of invented content: there are no published products, so there are
 * no comparisons; there is no editorial content yet, so there are no
 * guides. The sections exist structurally and fill in as data does.
 *
 * If Supabase is not configured, the categories section renders an
 * honest empty state; the rest of the page still works.
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function Home() {
  let categories = null;
  let categoriesError = false;
  try {
    categories = await getCategories();
  } catch {
    categoriesError = true;
  }

  // Buying guides (Sanity, Phase 7 editorial). Unconfigured or no
  // published guides: the section renders an empty state.
  let guides = [];
  try {
    guides = await getGuides();
  } catch {
    guides = [];
  }

  return (
    <div>
      <JsonLd data={websiteJsonLd} />

      {/* Hero */}
      <section className="border-b border-line bg-brand-soft">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight text-ink md:text-5xl">
            Find the right tech. Check it fits your kit.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Independent product discovery, side-by-side comparisons and
            deterministic compatibility checks — across photography, computer
            accessories, NAS and storage, assistive technology and smart home.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold">Browse by category</h2>
          <Link href="/categories" className="text-sm font-medium text-brand hover:underline">
            All categories →
          </Link>
        </div>

        <div className="mt-6">
          {categoriesError ? (
            <EmptyState
              title="Categories are unavailable right now"
              description="The product catalogue could not be loaded. Check the Supabase connection and try again."
            />
          ) : categories && categories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Card
                  key={category.id}
                  title={category.name}
                  description={category.description}
                  href={`/categories/${category.slug}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No categories yet"
              description="Categories will appear here once the catalogue is populated."
            />
          )}
        </div>
      </section>

      {/* Featured comparisons — populated by the comparison engine
          (Phase 5) once products are published. */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold">Featured comparisons</h2>
          <p className="mt-2 max-w-2xl text-muted">
            Comparisons worth a look first — the biggest real differences,
            side by side.
          </p>
          <div className="mt-6">
            <EmptyState
              title="No featured comparisons yet"
              description="Featured comparisons appear here once products are published and compared. Every comparison shows the biggest real differences first — and “no data” where a value is unconfirmed, never a guess."
              action={
                <Link
                  href="/categories"
                  className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
                >
                  Browse categories
                </Link>
              }
            />
          </div>
        </div>
      </section>

      {/* Popular comparisons — ranked by what readers actually
          compare (Phase 5), once products are published. */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold">Popular comparisons</h2>
        <p className="mt-2 max-w-2xl text-muted">
          The comparisons readers come back to most.
        </p>
        <div className="mt-6">
          <EmptyState
            title="No popular comparisons yet"
            description="Popular comparisons are ranked by what readers actually compare. Once products are published, the most-compared pairs will appear here."
            action={
              <Link
                href="/categories"
                className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
              >
                Browse categories
              </Link>
            }
          />
        </div>
      </section>

      {/* Compatibility entry point */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Card
            title="Will it work with what you already own?"
            description="Run a compatibility check before you buy. The engine tests the product against your device, feature by feature, and explains every result."
          >
            <div className="mt-4">
              <Link
                href="/compatibility/check"
                className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
              >
                Check compatibility
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Buying guides — editorial content (Sanity, Phase 7). */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold">Buying guides</h2>
          <Link href="/guides" className="text-sm font-medium text-brand hover:underline">
            All guides →
          </Link>
        </div>
        <div className="mt-6">
          {guides.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <Card
                  key={guide._id}
                  title={guide.title}
                  description={guide.excerpt}
                  href={`/guides/${guide.slug}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Buying guides coming soon"
              description="Our guides explain how to choose and how to check compatibility, written from official sources. The first guides will appear here once editorial content is published."
            />
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold">How TechBoto works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card
              title="1. Discover"
              description="Search and browse verified products across five categories. Every specification is traced to its source."
            />
            <Card
              title="2. Compare"
              description="Compare products side by side in the same class. The biggest real differences come first; missing data is shown as no data, never guessed."
            />
            <Card
              title="3. Check compatibility"
              description="Test a product against the devices you already own. Explicit rules give a clear Compatible, Conditional, Incompatible or Unknown result — with the reason for each feature."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
