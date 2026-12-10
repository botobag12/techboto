import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import JsonLd from "@/components/seo/JsonLd";
import PageBanner from "@/components/PageBanner";
import CategoryCard from "@/components/products/CategoryCard";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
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
    images: [DEFAULT_OG_IMAGE],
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
    <div>
      <JsonLd data={breadcrumbJsonLd} />
      <PageBanner
        title="Categories"
        subtitle="Five categories of technology, each with its own specification structure — so a camera is never compared like a NAS, and a USB-C dock is never compared like a smart switch."
        image="/images/banners/categories.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />

        <div className="mt-10">
        {categoriesError ? (
          <EmptyState
            title="Categories are unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        ) : categories && categories.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {categories.map((category) => {
              const types = typesByCategory[category.id] || [];
              return (
                <CategoryCard
                  key={category.id}
                  category={category}
                  types={types}
                />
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
    </div>
  );
}
