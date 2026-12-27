import { Suspense } from "react";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import SearchBar from "@/components/layout/SearchBar";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ProductCard from "@/components/products/ProductCard";
import BasicListingCards from "@/components/directory/BasicListingCards";
import { loadListingDatasets } from "@/lib/directory/listing-datasets";
import { searchCatalogue } from "@/lib/search/catalogue-search";
import { getPublishedBlogPosts } from "@/lib/sanity/blog";
import { SITE } from "@/lib/site-config";
import { countNoun } from "@/lib/utils/plural";
import { searchQuerySchema } from "@/lib/utils/validation";

// Search result pages are not indexed: they are thin, query-dependent
// pages, and indexing them would create the low-value pages the SEO
// plan (PROJECT_REQUIREMENTS.md §14) explicitly avoids. They are
// still followed, so crawlers reach the products they list.
export const dynamic = "force-dynamic"; // query variants must not mint Response Store entries; edge cache covers repeats
export const metadata = {
  title: "Search",
  description:
    `Search ${SITE.name.toLowerCase()} products, brands and models.`,
  alternates: {
    canonical: "/search",
  },
  robots: {
    index: false,
    follow: true,
  },
};

const PAGE_SIZE = 12;

/**
 * The search results — reads `searchParams`, so it must live behind
 * a Suspense boundary (same pattern as the category page).
 *
 * Searches the merged, daily-cached listing datasets (every
 * detailed Sanity + catalogue product and brand), not only Supabase
 * catalogue rows: Aqara has 20 detailed products but 2 catalogue
 * rows, and the old query showed 2. Matching brands, categories
 * and articles are listed above the product grid.
 * @param {object} props
 * @param {Promise<{ q?: string, page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
async function SearchResults({ searchParams }) {
  const search = await searchParams;
  const rawQuery = typeof search.q === "string" ? search.q : "";
  const parsed = searchQuerySchema.safeParse({
    q: rawQuery,
    page: typeof search.page === "string" ? search.page : "1",
  });

  if (!parsed.success) {
    return (
      <div className="mt-8">
        <EmptyState
          title="Type something to search"
          description={SITE.key==="nas-storage" ? "Search by product name, brand or model number — for example, Synology, 4-bay NAS or NVMe." : "Search by product name, brand or model number — for example, a doorbell, lock, hub or thermostat."}
        />
      </div>
    );
  }

  const { q, page } = parsed.data;
  let outcome = null;
  try {
    const [datasets, posts] = await Promise.all([
      loadListingDatasets(),
      getPublishedBlogPosts(),
    ]);
    outcome = searchCatalogue({
      productRows: datasets.products.rows,
      brandRows: datasets.brands.rows,
      types: SITE.types,
      posts,
      q,
      page,
      pageSize: PAGE_SIZE,
    });
  } catch {
    outcome = null;
  }

  if (!outcome) {
    return (
      <div className="mt-8">
        <EmptyState
          title="Search is unavailable right now"
          description="The product catalogue could not be loaded. Please try again in a moment."
        />
      </div>
    );
  }

  const { products, brands, categories, articles } = outcome;
  const detailedShown = products.items.filter((r) => r.kind === "detailed");
  const basicShown = products.items
    .filter((r) => r.kind === "basic")
    .map((r) => r.listing);
  const buildPageHref = (targetPage) => {
    const query = new URLSearchParams({ q });
    if (targetPage > 1) query.set("page", String(targetPage));
    return `/search?${query.toString()}`;
  };

  return (
    <div className="mt-8">
      <p className="border-t border-line pt-5 text-sm text-muted" aria-live="polite">
        {products.total === 0
          ? `No products matched “${q}”.`
          : `${countNoun(products.total, "product")} matched “${q}”.`}
      </p>

      {brands.length || categories.length || articles.length ? (
        <div className="mt-5 space-y-4">
          {brands.length ? (
            <section aria-label="Matching brands">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Brands</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {brands.map((row) => (
                  <li key={row.slug}>
                    <Link
                      href={row.kind === "basic" ? row.listing.href : `/brands/${row.slug}`}
                      className="inline-flex rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:border-brand hover:text-brand"
                    >
                      {row.name}
                      {row.productCount ? ` · ${countNoun(row.productCount, "product")}` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {categories.length ? (
            <section aria-label="Matching categories">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Categories</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={category.href}
                      className="inline-flex rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:border-brand hover:text-brand"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {articles.length ? (
            <section aria-label="Matching articles">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Articles</h2>
              <ul className="mt-2 space-y-2">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link href={article.href} className="font-medium text-brand hover:underline">
                      {article.title}
                    </Link>
                    {article.excerpt ? (
                      <span className="text-sm text-muted"> — {article.excerpt}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {detailedShown.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {detailedShown.map((row) => (
            <ProductCard
              key={row.slug}
              product={
                row.product ?? {
                  id: `sanity-${row.slug}`,
                  slug: row.slug,
                  name: row.name,
                  model: row.profile?.modelNumber ?? null,
                  tagline: row.profile?.summary ?? null,
                  brands: row.brandName
                    ? { name: row.brandName, slug: row.brandSlug }
                    : null,
                  verification_status: row.profile?.verificationStatus ?? null,
                }
              }
              profile={row.profile}
              brandName={row.brandName || null}
            />
          ))}
        </div>
      ) : products.total === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="Nothing found yet"
            description="No published products match that search. Products are added from official manufacturer sources as they are verified — try a broader term, or browse the categories."
            action={
              <Link
                href="/categories"
                className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
              >
                Browse all categories
              </Link>
            }
          />
        </div>
      ) : null}
      <BasicListingCards
        listings={basicShown}
        heading="Basic listings"
        description="Human-approved basic listings while we verify specifications for detailed TechBoto profiles. Basic listings make no compatibility claim."
      />

      <div className="mt-8">
        <Pagination page={products.page} totalPages={products.totalPages} buildHref={buildPageHref} />
      </div>
    </div>
  );
}

/**
 * Search page — the header search bar submits here (`/search?q=…`).
 * With no query it is a search form; with one it lists matching
 * products from the full detailed catalogue, 12 per page, plus
 * matching brands, categories and articles.
 * @param {object} props
 * @param {Promise<{ q?: string, page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function SearchPage({ searchParams }) {
  const search = await searchParams;
  const query = typeof search.q === "string" ? search.q : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Search" }]}
      />
      <p className="eyebrow mt-6">Search the catalogue</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Search {SITE.name.toLowerCase()}</h1>
      <div className="mt-6 max-w-2xl">
        <SearchBar
          placeholder={`Search ${SITE.name.toLowerCase()}, brands and models…`}
          defaultValue={query}
          autoFocus
          id="search-page-search"
        />
      </div>
      <Suspense
        fallback={
          <div className="mt-8 rounded-lg border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="text-sm text-muted">Searching…</p>
          </div>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
