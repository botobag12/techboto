import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminRules } from "@/lib/admin/rules";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { getAdminReferenceData } from "@/lib/admin/products";
import { adminRuleListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin compatibility-rule list (Phase 4, slice 2).
 *
 * Server-side search (feature key/label), category and status
 * filters, paginated — the same pattern as the admin product
 * list. The listing reads searchParams, so it lives behind a
 * Suspense boundary (the Phase 3 pattern).
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Compatibility rules | TechBoto Admin",
};

const STATUS_TONE = {
  draft: "neutral",
  active: "green",
  superseded: "slate",
  retired: "neutral",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function RuleList({ searchParams }) {
  const parsed = adminRuleListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        q: parsed.data.q,
        categoryId: parsed.data.category_id ?? "",
        status: parsed.data.status ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, q: "", categoryId: "", status: "", page: 1 };

  let result = null;
  let loadError = null;
  let categories = [];
  try {
    const client = getSupabaseAdminClient();
    const [list, reference] = await Promise.all([
      listAdminRules(client, { ...filters, perPage: ADMIN_PAGE_SIZE }),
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
        title="Rule list unavailable"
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
    if (filters.status) params.set("status", filters.status);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/rules?${query}` : "/admin/rules";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No rules found"
        description={
          filters.q || filters.categoryId || filters.status
            ? "Nothing matches these filters — clear them or add a rule."
            : "No compatibility rules exist yet. Add the first one as a draft, then activate it."
        }
        action={<Button href={adminSiteHref("/admin/rules/new", site.slug)}>Add rule</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} rule version{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Compatibility rules"
        headers={["Feature", "Category", "Version", "Status", "Mandatory", ""]}
        rows={result.rules.map((rule) => [
          <span key="feature">
            <span className="font-medium text-ink">{rule.feature_label}</span>
            <span className="block text-xs text-muted">{rule.feature_key}</span>
          </span>,
          categoryName(rule.category_id),
          `v${rule.version}`,
          <Badge key="status" tone={STATUS_TONE[rule.status] ?? "neutral"}>
            {rule.status}
          </Badge>,
          rule.is_mandatory ? "Yes" : "No",
          <Link
            key="view"
            href={`/admin/rules/${rule.id}`}
            className="text-sm text-brand hover:underline"
          >
            View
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
export default async function AdminRulesPage({ searchParams }) {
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
        <div><h2 className="text-xl font-semibold text-ink">{site.name} compatibility rules</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/rules/new", site.slug)}>Add rule</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Rules are data, not code: each one tests a feature against a
        device profile. A version is immutable once active — edit by
        creating a new version, then activate it.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/rules" />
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
            placeholder="Feature key or label"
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
            <option value="active">Active</option>
            <option value="superseded">Superseded</option>
            <option value="retired">Retired</option>
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading rules…</p>}
        >
          <RuleList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
