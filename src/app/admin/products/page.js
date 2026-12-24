import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  listAdminProducts,
  ADMIN_PAGE_SIZE,
} from "@/lib/admin/products";
import { adminProductListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin product list (Phase 4, slice 1).
 *
 * Server-side search (name/model/slug), status and verification
 * filters, and pagination — the same pattern as the public category
 * pages. The listing reads searchParams, so it lives behind a
 * Suspense boundary (the Phase 3 pattern): the shell renders
 * immediately and the list streams in.
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Products | TechBoto Admin",
};

const STATUS_TONE = { draft: "neutral", published: "navy", archived: "neutral" };
const VERIFICATION_TONE = {
  unverified: "neutral",
  pending: "neutral",
  verified: "navy",
  disputed: "neutral",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function ProductList({ searchParams }) {
  const parsed = adminProductListSchema.safeParse(await searchParams);
  const rawParams = await searchParams;
  const site = resolveAdminSite(parsed.success ? parsed.data.site : rawParams?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        q: parsed.data.q,
        status: parsed.data.status ?? "",
        verification: parsed.data.verification ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, q: "", status: "", verification: "", page: 1 };

  let result = null;
  let loadError = null;
  try {
    result = await listAdminProducts(getSupabaseAdminClient(), {
      ...filters,
      categorySlug: filters.site,
      perPage: ADMIN_PAGE_SIZE,
    });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Product list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (filters.verification) params.set("verification", filters.verification);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No products found"
        description={
          filters.q || filters.status || filters.verification
            ? "Nothing matches these filters — clear them or add a product."
            : "No products exist yet. Add the first one from a manufacturer source."
        }
        action={<Button href={adminSiteHref("/admin/products/new", site.slug)}>Add product</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} product{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Products"
        headers={["Product", "Brand", "Category", "Status", "Verification", ""]}
        rows={result.products.map((product) => [
          <span key="name">
            <span className="font-medium text-ink">{product.name}</span>
            <span className="block text-xs text-muted">{product.model}</span>
          </span>,
          product.brands?.name ?? "—",
          product.categories?.name ?? "—",
          <Badge key="status" tone={STATUS_TONE[product.status] ?? "neutral"}>
            {product.status}
          </Badge>,
          <Badge
            key="verification"
            tone={VERIFICATION_TONE[product.verification_status] ?? "neutral"}
          >
            {product.verification_status}
          </Badge>,
          <Link
            key="edit"
            href={`/admin/products/${product.id}`}
            className="text-sm text-brand hover:underline"
          >
            Edit
          </Link>,
        ])}
      />
      <div className="mt-4">
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          buildHref={buildHref}
        />
      </div>
    </div>
  );
}

/**
 * The listing reads searchParams, so it lives in a child behind a
 * Suspense boundary (the Phase 3 pattern); the shell above does not
 * read them.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {import("react").JSX.Element}
 */
export default async function AdminProductsPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} products</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/products/new", site.slug)}>Add product</Button>
      </div>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/products" />
      <form
        method="get"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface p-4"
      >
        <input type="hidden" name="site" value={site.slug} />
        <div className="min-w-48 flex-1">
          <label htmlFor="admin-q" className="mb-1 block text-sm font-medium text-ink">
            Search
          </label>
          <input
            id="admin-q"
            name="q"
            type="search"
            placeholder="Name, model or slug"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-status" className="mb-1 block text-sm font-medium text-ink">
            Status
          </label>
          <select
            id="admin-status"
            name="status"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label htmlFor="admin-verification" className="mb-1 block text-sm font-medium text-ink">
            Verification
          </label>
          <select
            id="admin-verification"
            name="verification"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            <option value="unverified">Unverified</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="disputed">Disputed</option>
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={
            <p className="text-sm text-muted">Loading products…</p>
          }
        >
          <ProductList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
