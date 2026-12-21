import Link from "next/link";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SearchBar from "@/components/layout/SearchBar";
import JsonLd from "@/components/seo/JsonLd";
import CategoryCard from "@/components/products/CategoryCard";
import ProductCard from "@/components/products/ProductCard";
import FeaturedComparisonCard from "@/components/compare/FeaturedComparisonCard";
import Reveal from "@/components/Reveal";
import { pickFeaturedComparisons } from "@/lib/compare/featured";
import { SITE_URL } from "@/lib/site";
import {
  getBrands,
  getCategories,
  getProductTypes,
  getPublishedProductCount,
  getPublishedProducts,
} from "@/lib/products/queries";
import { getGuides } from "@/lib/sanity/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;

export const metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "TechBoto — Smart Home Information Centre",
    description:
      "Smart home brands and products worldwide: specifications, comparisons and compatibility checks.",
    url: SITE_URL,
    type: "website",
    images: [
      {
        url: `${SITE_URL}/images/hero/home-banner.webp`,
        width: 2048,
        height: 1152,
        alt: "Smart home devices in a connected home",
      },
    ],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "TechBoto",
  url: SITE_URL,
  description:
    "Smart home brands and products worldwide: specifications, comparisons and compatibility checks.",
};

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Search and browse verified smart home products and brands worldwide. Every specification is traced to its source.",
  },
  {
    step: "02",
    title: "Compare",
    description:
      "Compare products side by side in the same class. The biggest real differences come first; missing data is shown as “Not specified”, never guessed.",
  },
  {
    step: "03",
    title: "Check compatibility",
    description:
      "Test a product against the devices you already own. Explicit rules give a clear Compatible, Conditional, Incompatible or Unknown result — with the reason for each feature.",
  },
];

/**
 * Homepage — the full version per PROJECT_REQUIREMENTS.md §6: hero,
 * the five categories (read live from Supabase), featured and recently
 * added products, featured comparisons, the compatibility entry point,
 * buying guides (Sanity) and how TechBoto works.
 *
 * Sections that have no data yet render an honest empty state instead
 * of invented content: there is no editorial content yet, so there
 * are no guides. The product sections fill in from the live
 * catalogue as products are published.
 *
 * A failed catalogue load is never shown as an empty catalogue:
 * every section that reads live data tracks whether its fetch failed
 * and renders an "unavailable, try again" state instead of its
 * "nothing here yet" state. The catalogue stats strip hides on
 * failure; it carries no copy that could mislead.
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

  // Catalogue stats (live counts only — never hardcoded). Any failure
  // hides the strip; the page still works.
  let stats = null;
  try {
    const [productCount, brands] = await Promise.all([
      getPublishedProductCount(),
      getBrands(),
    ]);
    stats = {
      products: productCount,
      brands: brands.length,
      categories: categories ? categories.length : 0,
    };
  } catch {
    stats = null;
  }

  // Featured products — a deterministic pick, one per category: the
  // newest verified product in each category. A failed fetch is
  // tracked separately from "no products": the section must say the
  // catalogue could not be loaded, not that there is nothing in it.
  let featuredProducts = [];
  let featuredError = false;
  try {
    if (categories && categories.length > 0) {
      const settled = await Promise.allSettled(
        categories.filter((category) => category.slug === "smart-home").map((category) =>
          getPublishedProducts({
            categoryId: category.id,
            limit: 8,
            sort: "newest",
          }),
        ),
      );
      featuredError = settled.every(
        (result) => result.status === "rejected",
      );
      featuredProducts = settled
        .filter((result) => result.status === "fulfilled")
        .map((result) =>
          result.value.find(
            (product) => product.verification_status === "verified",
          ),
        )
        .filter(Boolean);
    } else if (categoriesError) {
      featuredError = true;
    }
  } catch {
    featuredProducts = [];
    featuredError = true;
  }

  // Recently added — the newest published products in the catalogue,
  // whatever their category or verification state. A failed fetch
  // renders the unavailable state, not the "nothing added" state.
  let recentlyAdded = [];
  let recentlyAddedError = false;
  try {
    const smartCategory = categories?.find((c) => c.slug === "smart-home");
    recentlyAdded = smartCategory ? await getPublishedProducts({ categoryId: smartCategory.id, limit: 8, sort: "newest" }) : [];
  } catch {
    recentlyAdded = [];
    recentlyAddedError = true;
  }

  // Featured comparisons — deterministic same-type pairs from the
  // live catalogue (see src/lib/compare/featured.js). A failed fetch
  // renders the unavailable state; a catalogue with no pairable
  // products renders the honest "none yet" state.
  let featuredComparisons = [];
  let featuredComparisonsError = false;
  let comparisonTypeNames = {};
  try {
    const smartCategory = categories?.find((c) => c.slug === "smart-home");
    const allProducts = smartCategory ? await getPublishedProducts({
      categoryId: smartCategory.id,
      limit: 500,
      sort: "name-asc",
    }) : [];
    featuredComparisons = pickFeaturedComparisons(allProducts, {
      limit: 3,
    });
  } catch {
    featuredComparisons = [];
    featuredComparisonsError = true;
  }
  // Product type names for the comparison cards. A failure here
  // only drops the label — the pairs themselves still render.
  try {
    if (categories && categories.length > 0) {
      const typesByCategory = await Promise.all(
        categories.map((category) =>
          getProductTypes(category.id).catch(() => []),
        ),
      );
      for (const types of typesByCategory) {
        for (const type of types) comparisonTypeNames[type.id] = type.name;
      }
    }
  } catch {
    comparisonTypeNames = {};
  }

  // Buying guides (Sanity, Phase 7 editorial). Unconfigured or no
  // published guides: the section renders an empty state.
  let guides = [];
  try {
    guides = (await getGuides()).filter((g) => !g.categorySlug || g.categorySlug === "smart-home").slice(0, 8);
  } catch {
    guides = [];
  }

  return (
    <div>
      <JsonLd data={websiteJsonLd} />

      {/* Hero */}
      {/* Hero — full-bleed photographic background with the text
          overlaid. The image is dimmed by a white wash so the dark
          text stays readable; see IMAGE_AND_DATA_SOURCES.md §9. */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero/home-banner.webp"
            alt=""
            className="h-full w-full object-cover"
            width={2048}
            height={1152}
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/45" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="eyebrow">Smart home information centre — not a store</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight text-ink md:text-6xl md:leading-[1.05]">
            Find the Right Smart Home.{" "}
            <span className="text-brand">Know It Will Work.</span>
          </h1>
          <p className="mt-4 text-xl font-semibold text-brand">
            Discover. Compare. Check Compatibility.
          </p>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Every smart home brand and product we can verify, worldwide: profiles, specifications, authoritative comparisons and deterministic compatibility checks.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBar />
          </div>
          <p className="mt-4 text-sm text-muted">
            Every specification traced to its source. Relative prices only —
            never exact prices.
          </p>
        </div>
      </section>

      {/* Catalogue stats — live counts only. */}
      {stats ? (
        <section className="border-b border-line bg-white" aria-label="Catalogue at a glance">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-line px-4">
            {[
              { value: stats.products, label: "Verified products" },
              { value: stats.brands, label: "Brands" },
              { value: stats.categories, label: "Categories" },
            ].map((stat) => (
              <div key={stat.label} className="px-2 py-6 text-center md:py-8">
                <p className="tnum text-3xl font-bold text-brand md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted md:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Categories */}
      <Reveal>
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Browse the catalogue</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Browse smart home categories</h2>
          </div>
          <Link href="/categories" className="text-sm font-medium text-brand hover:underline">
            All categories →
          </Link>
        </div>

        <div className="mt-8">
          {categoriesError ? (
            <EmptyState
              title="Categories are unavailable right now"
              description="The product catalogue could not be loaded. Please try again in a moment."
            />
          ) : categories && categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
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
      </Reveal>

      {/* Featured products — one per category, the newest verified
          product in each. Real live data; an honest empty state
          while the catalogue has none. */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
          <p className="eyebrow">Featured</p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">Featured products</h2>
          <p className="mt-2 max-w-2xl text-muted">
            We recommend starting with verified smart home products whose specifications and compatibility are clear.
          </p>
          <div className="mt-8">
            {featuredError ? (
              <EmptyState
                title="Featured products are unavailable right now"
                description="The product catalogue could not be loaded. Please try again in a moment."
              />
            ) : featuredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {featuredProducts.map((product, index) => (
                  <Reveal
                    key={product.id}
                    delay={Math.min(index * 70, 350)}
                    className="h-full"
                  >
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No featured products yet"
                description="Featured smart home products appear here once verified and published."
                action={
                  <Link href="/categories" className="btn-primary">
                    Browse categories
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </section>

      {/* Recently added — the newest published products in the
          catalogue, across all categories. */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <p className="eyebrow">New in the catalogue</p>
        <h2 className="mt-2 text-2xl font-bold md:text-3xl">Recently added</h2>
        <p className="mt-2 max-w-2xl text-muted">
          The newest products added to the catalogue.
        </p>
        <div className="mt-8">
          {recentlyAddedError ? (
            <EmptyState
              title="Recently added products are unavailable right now"
              description="The product catalogue could not be loaded. Please try again in a moment."
            />
          ) : recentlyAdded.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {recentlyAdded.map((product, index) => (
                <Reveal
                  key={product.id}
                  delay={Math.min(index * 70, 350)}
                  className="h-full"
                >
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No products added yet"
              description="Recently added products will appear here as the catalogue grows."
              action={
                <Link href="/categories" className="btn-primary">
                  Browse categories
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Featured comparisons — deterministic same-type pairs from
          the live catalogue, picked by rule in
          src/lib/compare/featured.js. These are a curated pick, not
          a popularity ranking: there is no usage data, and none is
          invented. */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <p className="eyebrow">Head to head</p>
        <h2 className="mt-2 text-2xl font-bold md:text-3xl">Featured comparisons</h2>
        <p className="mt-2 max-w-2xl text-muted">
          A few comparisons worth starting with — two products of the
          same kind, side by side. A curated pick from the catalogue,
          not a ranking of what readers compare most.
        </p>
        <div className="mt-8">
          {featuredComparisonsError ? (
            <EmptyState
              title="Featured comparisons are unavailable right now"
              description="The product catalogue could not be loaded. Please try again in a moment."
              action={
                <Link href="/categories" className="btn-primary">
                  Browse categories
                </Link>
              }
            />
          ) : featuredComparisons.length > 0 ? (
            <Reveal>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {featuredComparisons.map((pair) => (
                <FeaturedComparisonCard
                  key={pair.key}
                  pair={pair}
                  typeName={comparisonTypeNames[pair.productTypeId]}
                />
              ))}
            </div>
            </Reveal>
          ) : (
            <EmptyState
              title="No featured comparisons yet"
              description="Featured comparisons appear here once the catalogue has two products of the same kind to compare."
              action={
                <Link href="/categories" className="btn-primary">
                  Browse categories
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Compatibility entry point */}
      <Reveal>
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
          <div className="overflow-hidden rounded-2xl bg-brand px-6 py-10 text-white shadow-md md:px-10 md:py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
              Compatibility check
            </p>
            <h2 className="mt-2 max-w-xl text-2xl font-bold text-white md:text-3xl">
              Will it work with what you already own?
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-white/85">
              Run a compatibility check before you buy. The engine tests the
              product against your device, feature by feature, and explains
              every result.
            </p>
            <div className="mt-6">
              <Link
                href="/compatibility/check"
                className="inline-flex items-center justify-center rounded-md bg-white px-5 py-2.5 font-medium text-brand shadow-sm transition-colors hover:bg-brand-soft"
              >
                Check compatibility →
              </Link>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Buying guides — editorial content (Sanity, Phase 7). */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Learn before you buy</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">Buying guides</h2>
          </div>
          <Link href="/guides" className="text-sm font-medium text-brand hover:underline">
            All guides →
          </Link>
        </div>
        <div className="mt-8">
          {guides.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {guides.map((guide, index) => (
                <Reveal
                  key={guide._id}
                  delay={Math.min(index * 70, 350)}
                  className="h-full"
                >
                  <Card
                    className="h-full"
                    title={guide.title}
                    description={guide.excerpt}
                    href={`/guides/${guide.slug}`}
                  />
                </Reveal>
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
      <Reveal>
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">How TechBoto works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step}>
                <p className="tnum text-3xl font-bold text-brand/25" aria-hidden="true">
                  {item.step}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
