import { createBrandAction } from "../actions";
import BrandForm from "@/components/admin/BrandForm";

/**
 * Create a brand (Phase 4, slice 3).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Add brand | TechBoto Admin",
};

/**
 * New-brand page: the create form. The create action redirects to
 * the brand's edit page on success.
 * @returns {import("react").ReactElement}
 */
export default function AdminBrandNewPage() {
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Add brand</h2>
      <div className="mt-6">
        <BrandForm
          brand={null}
          action={createBrandAction}
          submitLabel="Create brand"
        />
      </div>
    </div>
  );
}
