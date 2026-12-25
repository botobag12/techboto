import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminReferenceData } from "@/lib/admin/products";
import { createProductAction } from "../actions";
import ProductForm from "@/components/admin/ProductForm";
import EmptyState from "@/components/ui/EmptyState";
import { resolveAdminSite } from "@/lib/admin/sites";

/**
 * Create a product (Phase 4, slice 1).
 *
 * Category and product type are chosen here and are immutable
 * afterwards (DATABASE_SCHEMA.md §2.4). The product starts as a
 * draft, unverified; publication goes through the publish gate on
 * the edit page.
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Add product | TechBoto Admin",
};

/**
 * New-product page: the create form with the reference data (brands,
 * categories, product types) it needs. The create action redirects
 * to the new product's edit page on success.
 * @returns {Promise<import("react").ReactElement>} The create page.
 */
export default async function AdminProductNewPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let reference = null;
  let loadError = null;
  try {
    reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!reference) {
    return (
      <div>
        <h2 className="text-xl font-semibold text-ink">{site.name} — Add product</h2>
        <div className="mt-4">
          <EmptyState
            title="Product form unavailable"
            description={`The reference data could not load: ${loadError}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Add product</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Enter the product from a manufacturer source. It starts as a
        draft — add at least one source and verify it on the edit page
        before it can be published.
      </p>
      <div className="mt-6">
        <ProductForm
          product={null}
          categories={reference.categories}
          brands={reference.brands}
          productTypes={reference.productTypes}
          action={createProductAction}
          submitLabel="Create product"
        />
      </div>
    </div>
  );
}
