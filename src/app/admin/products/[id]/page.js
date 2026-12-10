import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getAdminProductById,
  getAdminReferenceData,
} from "@/lib/admin/products";
import {
  updateProductAction,
  publishProductAction,
  unpublishProductAction,
  archiveProductAction,
  verifyProductAction,
  upsertSpecValueAction,
  deleteSpecValueAction,
  addSourceAction,
  deleteSourceAction,
  addPriceRecordAction,
  deactivatePriceRecordAction,
} from "../actions";
import ProductForm from "@/components/admin/ProductForm";
import ProductActions from "@/components/admin/ProductActions";
import SpecEditor from "@/components/admin/SpecEditor";
import SourceEditor from "@/components/admin/SourceEditor";
import PriceEditor from "@/components/admin/PriceEditor";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

/**
 * Edit a product (Phase 4, slice 1).
 *
 * One page for the whole product workflow: common fields, the
 * publish gate and verification, specification values (one per
 * definition of the product's type), sources and price records.
 * Category and product type are immutable and shown read-only.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const detail = await getAdminProductById(getSupabaseAdminClient(), id);
    if (!detail) return { title: "Product not found | TechBoto Admin" };
    return { title: `Edit ${detail.product.name} | TechBoto Admin` };
  } catch {
    return { title: "Edit product | TechBoto Admin" };
  }
}

/**
 * Product edit page: the product form, publish/verify actions, spec
 * editor, source editor and price editor. The product id comes from
 * the route; a missing product is a 404.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>} The edit page.
 */
export default async function AdminProductEditPage({ params }) {
  const { id } = await params;
  const client = getSupabaseAdminClient();

  let detail = null;
  let reference = null;
  let loadError = null;
  try {
    [detail, reference] = await Promise.all([
      getAdminProductById(client, id),
      getAdminReferenceData(client),
    ]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (loadError) {
    return (
      <div>
        <h2 className="text-xl font-semibold text-ink">Edit product</h2>
        <div className="mt-4">
          <EmptyState
            title="Product unavailable"
            description={`The product could not load: ${loadError}`}
          />
        </div>
      </div>
    );
  }
  if (!detail) notFound();

  const { product, definitions, specs, sources, prices, verificationHistory, primaryMedia } =
    detail;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">{product.name}</h2>
        <div className="flex items-center gap-2">
          <Badge tone={product.status === "published" ? "navy" : "neutral"}>
            {product.status}
          </Badge>
          <Badge
            tone={product.verification_status === "verified" ? "navy" : "neutral"}
          >
            {product.verification_status}
          </Badge>
          {product.status === "published" ? (
            <Link
              href={`/products/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-brand hover:underline"
            >
              View public page
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-6 space-y-6">
        <Card title="Product details">
          <div className="mt-3">
            <ProductForm
              product={product}
              categories={reference.categories}
              brands={reference.brands}
              productTypes={reference.productTypes}
              action={updateProductAction.bind(null, product.id)}
              submitLabel="Save changes"
            />
          </div>
        </Card>

        <Card title="Publication and verification">
          <div className="mt-3">
            <ProductActions
              product={product}
              sourceCount={sources.length}
              primaryMedia={primaryMedia}
              sources={sources}
              verificationHistory={verificationHistory}
              publishAction={publishProductAction.bind(null, product.id)}
              unpublishAction={unpublishProductAction.bind(null, product.id)}
              archiveAction={archiveProductAction.bind(null, product.id)}
              verifyAction={verifyProductAction.bind(null, product.id)}
            />
          </div>
        </Card>

        <Card title="Specifications">
          <p className="mt-1 text-sm text-muted">
            Values are validated against each definition — the same
            rules the database trigger enforces. Leave a value blank
            and it stays unset; use “Remove stored value” to clear one.
          </p>
          <div className="mt-3">
            <SpecEditor
              productId={product.id}
              definitions={definitions}
              specs={specs}
              upsertAction={upsertSpecValueAction.bind(null, product.id)}
              deleteAction={deleteSpecValueAction.bind(null, product.id)}
            />
          </div>
        </Card>

        <Card title="Sources">
          <p className="mt-1 text-sm text-muted">
            Every fact traces to a source. Publication requires at
            least one.
          </p>
          <div className="mt-3">
            <SourceEditor
              productId={product.id}
              sources={sources}
              addAction={addSourceAction.bind(null, product.id)}
              deleteAction={deleteSourceAction.bind(null, product.id)}
            />
          </div>
        </Card>

        <Card title="Price records">
          <div className="mt-3">
            <PriceEditor
              productId={product.id}
              prices={prices}
              addAction={addPriceRecordAction.bind(null, product.id)}
              deactivateAction={deactivatePriceRecordAction.bind(
                null,
                product.id,
              )}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
