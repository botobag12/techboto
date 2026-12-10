import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminCategoryById } from "@/lib/admin/taxonomy";
import {
  updateCategoryAction,
  deleteCategoryAction,
} from "../actions";
import CategoryForm from "@/components/admin/CategoryForm";
import DeleteForm from "@/components/admin/DeleteForm";
import Card from "@/components/ui/Card";

/**
 * Edit a category (Phase 4, slice 3).
 *
 * The slug is immutable and shown read-only. Deleting is refused
 * while product types reference the category — the usage count is
 * shown here so the refusal is never a surprise.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const loaded = await getAdminCategoryById(getSupabaseAdminClient(), id);
    if (!loaded) return { title: "Category not found | TechBoto Admin" };
    return {
      title: `Edit ${loaded.category.name} | TechBoto Admin`,
    };
  } catch {
    return { title: "Edit category | TechBoto Admin" };
  }
}

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminCategoryEditPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();
  const loaded = await getAdminCategoryById(client, id);
  if (!loaded) notFound();
  const { category, typeCount } = loaded;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">
          Edit {category.name}
        </h2>
        <Link
          href="/admin/categories"
          className="text-sm text-brand hover:underline"
        >
          Back to categories
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <p className="text-sm text-muted">
            Holds{" "}
            <strong className="text-ink">{typeCount}</strong> product
            type{typeCount === 1 ? "" : "s"}.
            {typeCount > 0
              ? " The category cannot be deleted while types exist."
              : " Nothing references this category yet."}
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <CategoryForm
          category={category}
          action={updateCategoryAction.bind(null, id)}
          submitLabel="Save category"
        />
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Delete category</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Deleting is only possible while no product types reference
          this category.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteCategoryAction.bind(null, id)}
            label="Delete category"
            confirmLabel="Delete this category"
          />
        </div>
      </div>
    </div>
  );
}
