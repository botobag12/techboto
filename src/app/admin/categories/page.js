import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminCategories } from "@/lib/admin/taxonomy";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { adminCategoryListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin category list (Phase 4, slice 3).
 *
 * Server-side search (name/slug/description), paginated — the same
 * pattern as the admin spec-definition list. The listing reads
 * searchParams, so it lives behind a Suspense boundary (the Phase 3
 * pattern).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Categories | TechBoto Admin",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function CategoryList({ searchParams }) {
  const parsed = adminCategoryListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? { site: site.slug, categorySlug: site.slug, q: parsed.data.q, page: parsed.data.page }
    : { site: site.slug, categorySlug: site.slug, q: "", page: 1 };

  let result = null;
  let loadError = null;
  try {
    result = await listAdminCategories(getSupabaseAdminClient(), {
      ...filters,
      perPage: ADMIN_PAGE_SIZE,
    });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Category list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/categories?${query}` : "/admin/categories";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No categories found"
        description={
          filters.q
            ? "Nothing matches this search — clear it or add a category."
            : "No categories exist yet. Add the first one."
        }
        action={<Button href={adminSiteHref("/admin/categories/new", site.slug)}>Add category</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} categor{result.total === 1 ? "y" : "ies"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Categories"
        headers={["Name", "Slug", "Types", "Sort", "Status", ""]}
        rows={result.categories.map((category) => [
          <span key="name" className="font-medium text-ink">
            {category.name}
          </span>,
          category.slug,
          String(result.typeCounts.get(category.id) ?? 0),
          String(category.sort_order),
          <Badge key="status" tone={category.is_active ? "success" : "neutral"}>
            {category.is_active ? "Active" : "Inactive"}
          </Badge>,
          <Link
            key="edit"
            href={`/admin/categories/${category.id}`}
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
export default async function AdminCategoriesPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} categories</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/categories/new", site.slug)}>Add category</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        The five top-level categories are the front door of the
        catalogue. A category holds product types; the slug is the
        public URL and never changes after creation. Deleting is
        only possible while no product types reference the category.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/categories" />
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
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading categories…</p>}
        >
          <CategoryList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
