import { Suspense } from "react";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import SearchBar from "@/components/layout/SearchBar";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import ProductCard from "@/components/products/ProductCard";
import { listSanityProductProfiles } from "@/lib/directory/service";
import { searchQuerySchema } from "@/lib/utils/validation";
import {
  searchPublishedProductCount,
  searchPublishedProducts,
} from "@/lib/products/queries";

// Search result pages are not indexed: they are thin, query-dependent
// pages, and indexing them would create the low-value pages the SEO
// plan (PROJECT_REQUIREMENTS.md §14) explicitly avoids. They are
// still followed, so crawlers reach the products they list.
export const metadata = {
  title: "Search",
  description:
    "Search smart home products, brands and models.",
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
          description="Search by product name, brand or model number — for example, a doorbell, lock, hub or thermostat."
        />
      </div>
    );
  }

  const { q, page } = parsed.data;
  let products = [];
  let total = 0;
  let loadError = false;
  try {
    [products, total] = await Promise.all([
      searchPublishedProducts({
        q,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      }),
      searchPublishedProductCount(q),
    ]);
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <div className="mt-8">
        <EmptyState
          title="Search is unavailable right now"
          description="The product catalogue could not be loaded. Please try again in a moment."
        />
      </div>
    );
  }

  const cardProfiles = await listSanityProductProfiles({
    slugs: products.map((product) => product.slug),
  }).catch(() => []);
  const profileBySlug = new Map(cardProfiles.map((profile) => [profile.slug, profile]));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildPageHref = (targetPage) => {
    const query = new URLSearchParams({ q });
    if (targetPage > 1) query.set("page", String(targetPage));
    return `/search?${query.toString()}`;
  };

  return (
    <div className="mt-8">
      <p className="border-t border-line pt-5 text-sm text-muted" aria-live="polite">
        {total === 0
          ? `No products matched “${q}”.`
          : `${total} product${total === 1 ? "" : "s"} matched “${q}”.`}
      </p>

      {products.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} profile={profileBySlug.get(product.slug) ?? null} />
          ))}
        </div>
      ) : (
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
      )}

      <div className="mt-8">
        <Pagination page={page} totalPages={totalPages} buildHref={buildPageHref} />
      </div>
    </div>
  );
}

/**
 * Search page — the header search bar submits here (`/search?q=…`).
 * With no query it is a search form; with one it lists matching
 * published products, 12 per page.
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
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Search smart home</h1>
      <div className="mt-6 max-w-2xl">
        <SearchBar
          placeholder="Search smart home, brands and models…"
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
