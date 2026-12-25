import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminProductTypes } from "@/lib/admin/taxonomy";
import { ADMIN_PAGE_SIZE, getAdminReferenceData } from "@/lib/admin/products";
import { adminProductTypeListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin product-type list (Phase 4, slice 3).
 *
 * Server-side search (name/slug/description) and category filter,
 * paginated — the same pattern as the admin spec-definition list.
 * The listing reads searchParams, so it lives behind a Suspense
 * boundary (the Phase 3 pattern).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Product types | TechBoto Admin",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function ProductTypeList({ searchParams }) {
  const parsed = adminProductTypeListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        q: parsed.data.q,
        categoryId: parsed.data.category_id ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, q: "", categoryId: "", page: 1 };

  let result = null;
  let loadError = null;
  let categories = [];
  try {
    const client = getSupabaseAdminClient();
    const [list, reference] = await Promise.all([
      listAdminProductTypes(client, { ...filters, perPage: ADMIN_PAGE_SIZE }),
      getAdminReferenceData(client, { categorySlug: site.slug }),
    ]);
    result = list;
    categories = reference.categories;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Product-type list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const categoryName = (id) =>
    categories.find((category) => category.id === id)?.name ?? "—";

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (filters.categoryId) params.set("category_id", filters.categoryId);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/product-types?${query}` : "/admin/product-types";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No product types found"
        description={
          filters.q || filters.categoryId
            ? "Nothing matches these filters — clear them or add a product type."
            : "No product types exist yet. Add the first one for a category."
        }
        action={<Button href={adminSiteHref("/admin/product-types/new", site.slug)}>Add product type</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} product type{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Product types"
        headers={["Name", "Slug", "Category", "Segment", "Status", ""]}
        rows={result.productTypes.map((type) => [
          <span key="name" className="font-medium text-ink">
            {type.name}
          </span>,
          type.slug,
          categoryName(type.category_id),
          type.segment ?? "—",
          <Badge key="status" tone={type.is_active ? "success" : "neutral"}>
            {type.is_active ? "Active" : "Inactive"}
          </Badge>,
          <Link
            key="edit"
            href={`/admin/product-types/${type.id}`}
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
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminProductTypesPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let categories = [];
  try {
    const reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
    categories = reference.categories;
  } catch {
    categories = [];
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} product types</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/product-types/new", site.slug)}>Add product type</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Product types are the comparison segment: comparisons only
        make sense within one type. A type belongs to one category;
        its slug is unique within that category and never changes
        after creation.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/product-types" />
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
            placeholder="Name, slug or description"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-category" className="mb-1 block text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="admin-category"
            name="category_id"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading product types…</p>}
        >
          <ProductTypeList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
