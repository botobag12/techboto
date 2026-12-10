import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import EditorialCard from "@/components/sanity/EditorialCard";
import PageBanner from "@/components/PageBanner";
import Reveal from "@/components/Reveal";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { guideUrl } from "@/lib/sanity/urls";
import { getGuides } from "@/lib/sanity/queries";
import { getCategories } from "@/lib/products/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;

export const metadata = {
  title: "Guides",
  description:
    "TechBoto buying guides — how to choose and how to check compatibility, written from official sources, grouped by category.",
  alternates: {
    canonical: "/guides",
  },
  openGraph: {
    title: "Guides | TechBoto",
    description:
      "TechBoto buying guides — how to choose and how to check compatibility, written from official sources, grouped by category.",
    url: "/guides",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

/**
 * Guides landing page — published guides grouped by TechBoto
 * category, with the newest guide featured at the top. Group labels
 * come from the live category records; if Supabase is unreachable
 * the raw category slug is shown instead of a blank label. With no
 * published guides yet the page is an honest empty state, never
 * placeholder guides. A failed editorial load renders the
 * "unavailable" state, not an empty catalogue.
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function GuidesPage() {
  let guides = [];
  let guidesError = false;
  try {
    guides = await getGuides();
  } catch {
    guides = [];
    guidesError = true;
  }

  // Category names for the group labels. A failure here only drops
  // the pretty labels — the guides still render with their slugs.
  let categoryNames = {};
  try {
    const categories = await getCategories();
    for (const category of categories) {
      categoryNames[category.slug] = category.name;
    }
  } catch {
    categoryNames = {};
  }

  const featured = guides.length > 0 ? guides[0] : null;
  const rest = guides.slice(1);

  // Group the remaining guides by category slug, preserving the
  // newest-first order inside each group.
  const groups = new Map();
  for (const guide of rest) {
    const key = guide.categorySlug || "uncategorised";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(guide);
  }

  return (
    <div>
      <PageBanner
        title="Guides"
        subtitle="Buying guides that explain how to choose and how to check compatibility — written from official sources, grouped by category."
        image="/images/banners/guides.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Guides" }]}
        />

        {guidesError ? (
        <div className="mt-8">
          <EmptyState
            title="Guides are unavailable right now"
            description="The guides could not be loaded. Please try again in a moment."
          />
        </div>
      ) : guides.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Buying guides coming soon"
            description="Our guides explain how to choose and how to check compatibility, written from official sources. The first guides will appear here once editorial content is published."
          />
        </div>
      ) : (
        <>
          {featured ? (
            <Reveal>
            <section className="mt-10" aria-label="Featured guide">
              <p className="eyebrow">Featured guide</p>
              <div className="mt-4">
                <EditorialCard
                  item={featured}
                  href={guideUrl(featured.slug)}
                  categoryLabel={
                    categoryNames[featured.categorySlug] ||
                    featured.categorySlug
                  }
                />
              </div>
            </section>
            </Reveal>
          ) : null}

          {[...groups.entries()].map(([categorySlug, groupGuides]) => (
            <Reveal key={categorySlug}>
            <section className="mt-12 border-t border-line pt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-2xl font-bold">
                  {categoryNames[categorySlug] || categorySlug}
                </h2>
                {categoryNames[categorySlug] ? (
                  <Link
                    href={`/categories/${categorySlug}`}
                    className="text-sm font-medium text-brand hover:underline"
                  >
                    Browse {categoryNames[categorySlug]} products →
                  </Link>
                ) : null}
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {groupGuides.map((guide) => (
                  <EditorialCard
                    key={guide._id}
                    item={guide}
                    href={guideUrl(guide.slug)}
                    categoryLabel={
                      categoryNames[guide.categorySlug] || guide.categorySlug
                    }
                  />
                ))}
              </div>
            </section>
            </Reveal>
          ))}
        </>
      )}
      </div>
    </div>
  );
}
