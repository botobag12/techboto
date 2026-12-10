import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminProducts } from "@/lib/admin/products";
import { createMediaAction } from "../actions";
import MediaForm from "@/components/admin/MediaForm";
import EmptyState from "@/components/ui/EmptyState";

/**
 * Register a media row (Phase 4, slice 2).
 *
 * Accepts an optional ?product_id to pre-select the product (the
 * product edit page links here). The upload section needs a
 * product; brand and category images are registered with an
 * original URL instead.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Register media | TechBoto Admin",
};

/**
 * Register-media page: the form with the product list it needs.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminMediaNewPage({ searchParams }) {
  const params = await searchParams;
  const defaultProductId =
    typeof params?.product_id === "string" ? params.product_id : "";

  let products = [];
  let loadError = null;
  try {
    const { products: rows } = await listAdminProducts(
      getSupabaseAdminClient(),
      { page: 1, perPage: 100 },
    );
    products = rows;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (loadError) {
    return (
      <EmptyState
        title="Could not load products"
        description={`The form needs the product list: ${loadError}`}
      />
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Register media</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Every image needs a registry row before it is used: source,
        licence and evidence. A commercial-use claim needs an evidence
        URL or a permission reference.
      </p>
      <div className="mt-6">
        <MediaForm
          products={products}
          defaultProductId={defaultProductId}
          action={createMediaAction}
        />
      </div>
    </div>
  );
}
