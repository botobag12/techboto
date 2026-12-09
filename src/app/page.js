import Link from "next/link";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SearchBar from "@/components/layout/SearchBar";
import { getCategories } from "@/lib/products/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;

/**
 * Homepage — hero, the five categories (read live from Supabase),
 * how TechBoto works, and the compatibility entry point.
 *
 * If Supabase is not configured, the categories section renders an
 * honest empty state instead of invented content; the rest of the
 * page still works.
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

  return (
    <div>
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

      {/* Compatibility entry point */}
      <section className="mx-auto max-w-6xl px-4 py-12">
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
      </section>
    </div>
  );
}
