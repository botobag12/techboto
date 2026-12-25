import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminIssues } from "@/lib/admin/issues";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { adminIssueListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin reported-issues review queue (Phase 4, slice 2).
 *
 * Defaults to open issues first. Server-side status and issue
 * type filters, paginated — the same pattern as the other admin
 * lists, behind a Suspense boundary because it reads searchParams.
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Reported issues | TechBoto Admin",
};

const STATUS_TONE = {
  open: "red",
  investigating: "amber",
  resolved: "green",
  rejected: "neutral",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function IssueList({ searchParams }) {
  const parsed = adminIssueListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        status: parsed.data.status,
        issueType: parsed.data.issue_type ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, status: "open", issueType: "", page: 1 };

  let result = null;
  let loadError = null;
  try {
    result = await listAdminIssues(getSupabaseAdminClient(), {
      ...filters,
      perPage: ADMIN_PAGE_SIZE,
    });
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Issue list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.status) params.set("status", filters.status);
    if (filters.issueType) params.set("issue_type", filters.issueType);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/issues?${query}` : "/admin/issues";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title={
          filters.status === "open"
            ? "No open issues"
            : `No ${filters.status} issues`
        }
        description={
          filters.status === "open"
            ? "Nothing reported yet — when a reader reports a problem with a product, it appears here."
            : "Nothing in this state right now."
        }
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} issue{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Reported issues"
        headers={["Issue", "Product", "Reported", "Status", ""]}
        rows={result.issues.map((issue) => [
          <span key="issue">
            <span className="font-medium text-ink">{issue.issue_type}</span>
            {issue.field_key ? (
              <span className="block text-xs text-muted">{issue.field_key}</span>
            ) : null}
          </span>,
          result.products.get(issue.product_id)?.name ?? "—",
          new Date(issue.created_at).toISOString().slice(0, 10),
          <Badge key="status" tone={STATUS_TONE[issue.status] ?? "neutral"}>
            {issue.status}
          </Badge>,
          <Link
            key="view"
            href={`/admin/issues/${issue.id}`}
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
export default async function AdminIssuesPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} reported issues</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Readers report wrong specs, prices, images or outdated data.
        Review each one against the source, then resolve or reject it
        with a note — every decision is audit-logged.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/issues" />
      <form
        method="get"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface p-4"
      >
        <input type="hidden" name="site" value={site.slug} />
        <div>
          <label htmlFor="admin-status" className="mb-1 block text-sm font-medium text-ink">
            Status
          </label>
          <select
            id="admin-status"
            name="status"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div>
          <label htmlFor="admin-type" className="mb-1 block text-sm font-medium text-ink">
            Issue type
          </label>
          <select
            id="admin-type"
            name="issue_type"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            <option value="wrong_spec">Wrong spec</option>
            <option value="wrong_price">Wrong price</option>
            <option value="wrong_image">Wrong image</option>
            <option value="outdated">Outdated</option>
            <option value="other">Other</option>
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading issues…</p>}
        >
          <IssueList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
