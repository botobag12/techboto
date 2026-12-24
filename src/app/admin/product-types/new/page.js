import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminReferenceData } from "@/lib/admin/products";
import { createProductTypeAction } from "../actions";
import ProductTypeForm from "@/components/admin/ProductTypeForm";
import EmptyState from "@/components/ui/EmptyState";
import { resolveAdminSite } from "@/lib/admin/sites";

/**
 * Create a product type (Phase 4, slice 3).
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Add product type | TechBoto Admin",
};

/**
 * New-type page: the create form with the categories it needs.
 * The create action redirects to the type's edit page on success.
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminProductTypeNewPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let categories = [];
  let loadError = null;
  try {
    const reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
    categories = reference.categories;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (loadError) {
    return (
      <EmptyState
        title="Could not load categories"
        description={`The form needs the categories: ${loadError}`}
      />
    );
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        title="No categories yet"
        description="A product type belongs to a category. Add categories first."
      />
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{site.name} — Add product type</h2>
      <div className="mt-6">
        <ProductTypeForm
          productType={null}
          categories={categories}
          action={createProductTypeAction}
          submitLabel="Create product type"
        />
      </div>
    </div>
  );
}
