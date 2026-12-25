import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminBrands } from "@/lib/admin/taxonomy";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { adminBrandListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin brand list (Phase 4, slice 3).
 *
 * Server-side search (name/slug/description), paginated — the same
 * pattern as the admin category list. The listing reads
 * searchParams, so it lives behind a Suspense boundary (the Phase 3
 * pattern).
 * @returns {import("react").ReactElement}
 */
export const metadata = {
  title: "Brands | TechBoto Admin",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function BrandList({ searchParams }) {
  const parsed = adminBrandListSchema.safeParse(await searchParams);
  const rawParams = await searchParams;
  const site = resolveAdminSite(parsed.success ? parsed.data.site : rawParams?.site);
  const filters = parsed.success
    ? { site: site.slug, q: parsed.data.q, page: parsed.data.page }
    : { site: site.slug, q: "", page: 1 };

  let result = null;
  let loadError = null;
  try {
    result = await listAdminBrands(getSupabaseAdminClient(), {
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
        title="Brand list unavailable"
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
    return query ? `/admin/brands?${query}` : "/admin/brands";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No brands found"
        description={
          filters.q
            ? "Nothing matches this search — clear it or add a brand."
            : "No brands exist yet. Add the first one."
        }
        action={<Button href={adminSiteHref("/admin/brands/new", site.slug)}>Add brand</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} brand{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Brands"
        headers={["Name", "Slug", "Country", "Website", "Status", ""]}
        rows={result.brands.map((brand) => [
          <span key="name" className="font-medium text-ink">
            {brand.name}
          </span>,
          brand.slug,
          brand.country_of_origin ?? "—",
          brand.website_url ? (
            <a
              key="site"
              href={brand.website_url}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-brand hover:underline"
            >
              Visit
            </a>
          ) : (
            "—"
          ),
          <Badge key="status" tone={brand.is_active ? "success" : "neutral"}>
            {brand.is_active ? "Active" : "Inactive"}
          </Badge>,
          <Link
            key="edit"
            href={`/admin/brands/${brand.id}`}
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
export default async function AdminBrandsPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} brands</h2><p className="mt-1 text-sm text-muted">Brands with products in this website section.</p></div>
        <Button href={adminSiteHref("/admin/brands/new", site.slug)}>Add brand</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Manufacturers and brands. One row per brand; products
        reference it. The slug is the public URL and never changes
        after creation. Deleting is only possible while no products
        reference the brand.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/brands" />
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
          fallback={<p className="text-sm text-muted">Loading brands…</p>}
        >
          <BrandList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
