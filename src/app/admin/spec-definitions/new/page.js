import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminReferenceData } from "@/lib/admin/products";
import { createSpecDefinitionAction } from "../actions";
import SpecDefinitionForm from "@/components/admin/SpecDefinitionForm";
import EmptyState from "@/components/ui/EmptyState";
import { resolveAdminSite } from "@/lib/admin/sites";

/**
 * Create a specification definition (Phase 4, slice 2).
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Add definition | TechBoto Admin",
};

/**
 * New-definition page: the create form with the product types it
 * needs. The create action redirects to the definition's edit
 * page on success.
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminSpecDefinitionNewPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let productTypes = [];
  let loadError = null;
  try {
    const reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
    productTypes = reference.productTypes;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (loadError) {
    return (
      <EmptyState
        title="Could not load product types"
        description={`The form needs the product types: ${loadError}`}
      />
    );
  }

  if (productTypes.length === 0) {
    return (
      <EmptyState
        title="No product types yet"
        description="A definition belongs to a product type. Add product types first (seed data covers the five categories)."
      />
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{site.name} — Add definition</h2>
      <div className="mt-6">
        <SpecDefinitionForm
          definition={null}
          productTypes={productTypes}
          action={createSpecDefinitionAction}
          submitLabel="Create definition"
        />
      </div>
    </div>
  );
}
