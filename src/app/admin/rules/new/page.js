import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminReferenceData } from "@/lib/admin/products";
import { createRuleAction } from "../actions";
import RuleForm from "@/components/admin/RuleForm";
import EmptyState from "@/components/ui/EmptyState";
import { resolveAdminSite } from "@/lib/admin/sites";

/**
 * Create a compatibility rule as a draft version (Phase 4, slice 2).
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Add rule | TechBoto Admin",
};

/**
 * New-rule page: the create form with the reference data
 * (categories, product types) it needs. The create action
 * redirects to the new rule's detail page on success.
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminRuleNewPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let reference = null;
  let loadError = null;
  try {
    reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (loadError || !reference) {
    return (
      <EmptyState
        title="Could not load categories"
        description={`The form needs the categories and product types: ${loadError}`}
      />
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{site.name} — Add rule</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        New rules start as drafts. Review the draft, then activate it —
        activating retires the previously active version of the same
        feature.
      </p>
      <div className="mt-6">
        <RuleForm
          rule={null}
          categories={reference.categories}
          productTypes={reference.productTypes}
          action={createRuleAction}
          submitLabel="Create draft"
        />
      </div>
    </div>
  );
}
