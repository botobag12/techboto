import { createCategoryAction } from "../actions";
import CategoryForm from "@/components/admin/CategoryForm";

/**
 * Create a category (Phase 4, slice 3).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Add category | TechBoto Admin",
};

/**
 * New-category page: the create form. The create action redirects
 * to the category's edit page on success.
 * @returns {import("react").ReactElement}
 */
export default function AdminCategoryNewPage() {
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Add category</h2>
      <div className="mt-6">
        <CategoryForm
          category={null}
          action={createCategoryAction}
          submitLabel="Create category"
        />
      </div>
    </div>
  );
}
