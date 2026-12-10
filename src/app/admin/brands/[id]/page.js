import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminBrandById } from "@/lib/admin/taxonomy";
import {
  updateBrandAction,
  deleteBrandAction,
} from "../actions";
import BrandForm from "@/components/admin/BrandForm";
import DeleteForm from "@/components/admin/DeleteForm";
import Card from "@/components/ui/Card";

/**
 * Edit a brand (Phase 4, slice 3).
 *
 * The slug is immutable and shown read-only. Deleting is refused
 * while products reference the brand — the usage count is shown
 * here so the refusal is never a surprise.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const loaded = await getAdminBrandById(getSupabaseAdminClient(), id);
    if (!loaded) return { title: "Brand not found | TechBoto Admin" };
    return {
      title: `Edit ${loaded.brand.name} | TechBoto Admin`,
    };
  } catch {
    return { title: "Edit brand | TechBoto Admin" };
  }
}

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminBrandEditPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();
  const loaded = await getAdminBrandById(client, id);
  if (!loaded) notFound();
  const { brand, productCount } = loaded;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">Edit {brand.name}</h2>
        <Link
          href="/admin/brands"
          className="text-sm text-brand hover:underline"
        >
          Back to brands
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <p className="text-sm text-muted">
            Used by <strong className="text-ink">{productCount}</strong>{" "}
            product{productCount === 1 ? "" : "s"}.
            {productCount > 0
              ? " The brand cannot be deleted while products reference it."
              : " Nothing references this brand yet."}
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <BrandForm
          brand={brand}
          action={updateBrandAction.bind(null, id)}
          submitLabel="Save brand"
        />
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Delete brand</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Deleting is only possible while no products reference this
          brand.
        </p>
        <div className="mt-4">
          <DeleteForm
            action={deleteBrandAction.bind(null, id)}
            label="Delete brand"
            confirmLabel="Delete this brand"
          />
        </div>
      </div>
    </div>
  );
}
