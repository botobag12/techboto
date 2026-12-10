import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminProductTypeById } from "@/lib/admin/taxonomy";
import { getAdminReferenceData } from "@/lib/admin/products";
import {
  updateProductTypeAction,
  deleteProductTypeAction,
} from "../actions";
import ProductTypeForm from "@/components/admin/ProductTypeForm";
import DeleteForm from "@/components/admin/DeleteForm";
import Card from "@/components/ui/Card";

/**
 * Edit a product type (Phase 4, slice 3).
 *
 * The slug and owning category are immutable and shown read-only.
 * Deleting is refused while products or spec definitions reference
 * the type — the usage counts are shown here so the refusal is
 * never a surprise.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const loaded = await getAdminProductTypeById(getSupabaseAdminClient(), id);
    if (!loaded) return { title: "Product type not found | TechBoto Admin" };
    return {
      title: `Edit ${loaded.productType.name} | TechBoto Admin`,
    };
  } catch {
    return { title: "Edit product type | TechBoto Admin" };
  }
}

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminProductTypeEditPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();
  const loaded = await getAdminProductTypeById(client, id);
  if (!loaded) notFound();
  const { productType, productCount, definitionCount } = loaded;
  const reference = await getAdminReferenceData(client);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">
          Edit {productType.name}
        </h2>
        <Link
          href="/admin/product-types"
          className="text-sm text-brand hover:underline"
        >
          Back to product types
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <p className="text-sm text-muted">
            Used by <strong className="text-ink">{productCount}</strong>{" "}
            product{productCount === 1 ? "" : "s"} and{" "}
            <strong className="text-ink">{definitionCount}</strong> spec
            definition{definitionCount === 1 ? "" : "s"}.
            {productCount > 0 || definitionCount > 0
              ? " The type cannot be deleted while anything references it."
              : " Nothing references this product type yet."}
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <ProductTypeForm
          productType={productType}
          categories={reference.categories}
          action={updateProductTypeAction.bind(null, id)}
          submitLabel="Save product type"
        />
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">
          Delete product type
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Deleting is only possible while no products or spec
          definitions reference this type.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteProductTypeAction.bind(null, id)}
            label="Delete product type"
            confirmLabel="Delete this product type"
          />
        </div>
      </div>
    </div>
  );
}
