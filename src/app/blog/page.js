import { Suspense } from "react";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import EditorialCard from "@/components/sanity/EditorialCard";
import PageBanner from "@/components/PageBanner";
import Reveal from "@/components/Reveal";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import {
  POST_CATEGORIES,
  blogCategoryUrl,
  postCategoryLabel,
  postUrl,
} from "@/lib/sanity/urls";
import { getPostCount, getPosts } from "@/lib/sanity/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;

const PAGE_SIZE = 12;

export const metadata = {
  title: "Blog",
  description:
    "Buying guides, explainers and compatibility notes from TechBoto — independent technology writing, traced to official sources.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog | TechBoto",
    description:
      "Buying guides, explainers and compatibility notes from TechBoto — independent technology writing, traced to official sources.",
    url: "/blog",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

/**
 * The paginated, filterable post listing. Reads `searchParams`, so it
 * lives behind a Suspense boundary: the page shell above prerenders
 * statically, and this part streams in at request time. Reading
 * searchParams in the page itself would force the whole page dynamic.
 * @param {object} props
 * @param {Promise<{ category?: string, page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
async function BlogList({ searchParams }) {
  const search = await searchParams;
  const categoryRaw = typeof search.category === "string" ? search.category : "";
  const category = Object.keys(POST_CATEGORIES).includes(categoryRaw)
    ? categoryRaw
    : "";
  const pageRaw = parseInt(
    typeof search.page === "string" ? search.page : "1",
    10,
  );
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  let posts = [];
  let total = 0;
  let postsError = false;
  try {
    [posts, total] = await Promise.all([
      getPosts({
        category: category || undefined,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      }),
      getPostCount({ category: category || undefined }),
    ]);
  } catch {
    posts = [];
    total = 0;
    postsError = true;
  }
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const filterNav = (
    <nav aria-label="Filter by category" className="mt-8 flex flex-wrap gap-2">
      <BlogFilterLink href="/blog" active={!category} label="All articles" />
      {Object.keys(POST_CATEGORIES).map((key) => (
        <BlogFilterLink
          key={key}
          href={blogCategoryUrl(key)}
          active={category === key}
          label={POST_CATEGORIES[key]}
        />
      ))}
    </nav>
  );

  // A failed editorial load is never shown as an empty blog: the
  // error state says the articles could not be loaded. Only a
  // successful load with zero posts shows the "nothing yet" state.
  if (postsError) {
    return (
      <>
        {filterNav}
        <div className="mt-8">
          <EmptyState
            title="Blog articles are unavailable right now"
            description="The articles could not be loaded. Please try again in a moment."
          />
        </div>
      </>
    );
  }

  if (total === 0) {
    return (
      <>
        {filterNav}
        <div className="mt-8">
          <EmptyState
            title={
              category
                ? `No articles in ${postCategoryLabel(category)} yet`
                : "No articles yet"
            }
            description="Our articles explain how to choose and how to check compatibility, written from official sources. The first articles will appear here once editorial content is published."
          />
        </div>
      </>
    );
  }

  return (
    <>
      {filterNav}
      <p className="mt-8 border-t border-line pt-5 text-sm text-muted" aria-live="polite">
        {total} article{total === 1 ? "" : "s"}
        {category ? ` in ${postCategoryLabel(category)}` : ""}.
      </p>

      <Reveal>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <EditorialCard
            key={post._id}
            item={post}
            href={postUrl(post.slug)}
            categoryLabel={postCategoryLabel(post.category)}
          />
        ))}
      </div>
      </Reveal>

      <div className="mt-8">
        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(targetPage) =>
            blogCategoryUrl(category || undefined, targetPage)
          }
        />
      </div>
    </>
  );
}

/**
 * Blog listing — paginated (12/page), filterable by the three
 * editorial categories. With no published posts yet the grid is an
 * honest empty state, never placeholder articles.
 * @param {object} props
 * @param {Promise<{ category?: string, page?: string }>} props.searchParams
 * @returns {import("react").ReactElement}
 */
export default async function BlogPage({ searchParams }) {
  return (
    <div>
      <PageBanner
        title="Blog"
        subtitle="Buying guides, explainers and compatibility notes — independent technology writing, traced to official sources."
        image="/images/banners/blog.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        />

        <Suspense
          fallback={
            <div className="mt-8 rounded-xl border border-dashed border-line bg-surface px-6 py-10 text-center">
              <p className="text-sm text-muted">Loading articles…</p>
            </div>
          }
        >
          <BlogList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

/**
 * One category filter tab.
 * @param {object} props
 * @param {string} props.href
 * @param {boolean} props.active
 * @param {string} props.label
 * @returns {import("react").ReactElement}
 */
function BlogFilterLink({ href, active, label }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-brand bg-brand text-white"
          : "border-line bg-white text-ink hover:border-brand hover:text-brand"
      }`}
    >
      {label}
    </Link>
  );
}
