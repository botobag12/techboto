import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminSources } from "@/lib/admin/sources";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { adminSourceListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Global source list (Phase 4, slice 2).
 *
 * A read-only cross-product view of product_sources: what each
 * product's claims rest on, and how recently each source was
 * accessed. Editing stays on the product edit page (slice 1).
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Sources | TechBoto Admin",
};

const SOURCE_TYPE_LABELS = {
  manufacturer_spec_sheet: "Spec sheet",
  manufacturer_website: "Manufacturer site",
  manual: "Manual",
  press_release: "Press release",
  licensed_provider: "Licensed provider",
  own_measurement: "Own measurement",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function SourceList({ searchParams }) {
  const parsed = adminSourceListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        q: parsed.data.q,
        sourceType: parsed.data.source_type ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, q: "", sourceType: "", page: 1 };

  let result = null;
  let loadError = null;
  try {
    result = await listAdminSources(getSupabaseAdminClient(), {
      ...filters,
      perPage: ADMIN_PAGE_SIZE,
    });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Source list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (filters.sourceType) params.set("source_type", filters.sourceType);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/sources?${query}` : "/admin/sources";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No sources found"
        description={
          filters.q || filters.sourceType
            ? "Nothing matches these filters."
            : "No sources exist yet — sources are added from a product's edit page."
        }
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} source{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Product sources"
        headers={["Title", "Type", "Product", "Accessed", ""]}
        rows={result.sources.map((source) => [
          <span key="title">
            <span className="font-medium text-ink">{source.title}</span>
            {source.publisher ? (
              <span className="block text-xs text-muted">
                {source.publisher}
              </span>
            ) : null}
          </span>,
          SOURCE_TYPE_LABELS[source.source_type] ?? source.source_type,
          result.products.get(source.product_id)?.name ?? "—",
          source.accessed_at
            ? new Date(source.accessed_at).toISOString().slice(0, 10)
            : "—",
          <Link
            key="view"
            href={`/admin/products/${source.product_id}`}
            className="text-sm text-brand hover:underline"
          >
            Product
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
export default async function AdminSourcesPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} sources</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Every product claim rests on a source. This is a read-only view
        across all products — add or edit sources from the product&apos;s
        own page.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/sources" />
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
            placeholder="Title or publisher"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-type" className="mb-1 block text-sm font-medium text-ink">
            Source type
          </label>
          <select
            id="admin-type"
            name="source_type"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            <option value="manufacturer_spec_sheet">Spec sheet</option>
            <option value="manufacturer_website">Manufacturer site</option>
            <option value="manual">Manual</option>
            <option value="press_release">Press release</option>
            <option value="licensed_provider">Licensed provider</option>
            <option value="own_measurement">Own measurement</option>
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading sources…</p>}
        >
          <SourceList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
