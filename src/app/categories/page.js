import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/site";
import { getCategories, getProductTypes } from "@/lib/products/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4).
export const revalidate = 3600;

export const metadata = {
  title: "Categories",
  description:
    "Browse technology products by category: photography, computer accessories, NAS and storage, assistive technology and smart home.",
  alternates: {
    canonical: "/categories",
  },
  openGraph: {
    title: "Categories | TechBoto",
    description:
      "Browse technology products by category: photography, computer accessories, NAS and storage, assistive technology and smart home.",
    url: "/categories",
    type: "website",
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Categories" },
  ],
};

/**
 * Categories index — all five categories, each with its product
 * types as sub-links. Reads live from Supabase; if Supabase is not
 * configured, renders an honest empty state instead of invented
 * content.
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CategoriesPage() {
  let categories = null;
  let categoriesError = false;
  try {
    categories = await getCategories();
  } catch {
    categoriesError = true;
  }

  let typesByCategory = {};
  if (categories && categories.length > 0) {
    const results = await Promise.all(
      categories.map(async (category) => {
        try {
          return [category.id, await getProductTypes(category.id)];
        } catch {
          return [category.id, []];
        }
      }),
    );
    typesByCategory = Object.fromEntries(results);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />
      <h1 className="mt-4 text-3xl font-bold">Categories</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Five categories of technology, each with its own specification
        structure — so a camera is never compared like a NAS, and a
        USB-C dock is never compared like a smart switch.
      </p>

      <div className="mt-8">
        {categoriesError ? (
          <EmptyState
            title="Categories are unavailable right now"
            description="The product catalogue could not be loaded. Check the Supabase connection and try again."
          />
        ) : categories && categories.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {categories.map((category) => {
              const types = typesByCategory[category.id] || [];
              return (
                <Card key={category.id}>
                  <h2 className="text-lg font-semibold text-ink">
                    <Link
                      href={`/categories/${category.slug}`}
                      className="hover:text-brand hover:underline"
                    >
                      {category.name}
                    </Link>
                  </h2>
                  {category.description ? (
                    <p className="mt-1 text-sm text-muted">
                      {category.description}
                    </p>
                  ) : null}
                  {types.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {types.map((type) => (
                        <li key={type.id}>
                          <Link
                            href={`/categories/${category.slug}?type=${type.slug}`}
                            className="inline-flex rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink hover:border-brand hover:text-brand"
                          >
                            {type.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="mt-4">
                    <Link
                      href={`/categories/${category.slug}`}
                      className="text-sm font-medium text-brand hover:underline"
                    >
                      Browse {category.short_name || category.name} →
                    </Link>
                  </p>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No categories yet"
            description="Categories will appear here once the catalogue is populated."
          />
        )}
      </div>
    </div>
  );
}
