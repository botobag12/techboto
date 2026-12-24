import Link from "next/link";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminDashboardStats } from "@/lib/admin/products";
import { getDirectoryOverview } from "@/lib/admin/directory";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/Table";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin dashboard overview (Phase 4, slices 1 and 3).
 *
 * Counts from the live database via the service-role client:
 * products by status and by verification status, the verification
 * queue, open reported issues, catalogue counts, media and source
 * totals, and the ten most recent audit rows. With zero products
 * the counts read 0 and the lists are honest empty states — nothing
 * is invented to fill the gap.
 * @returns {Promise<import("react").JSX.Element>}
 */
export const metadata = {
  title: "Dashboard | TechBoto Admin",
};

/**
 * Admin dashboard overview: counts by product status and
 * verification status, open reported issues, recent audit activity
 * and quick links. With no products yet every section is an honest
 * empty state. Reads go through the service-role client, behind
 * requireAdmin() in the layout.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").ReactElement>} The dashboard.
 */
export default async function AdminDashboardPage({ searchParams }) {
  const params = await searchParams;
  const site = resolveAdminSite(params?.site);
  let stats = null;
  let directory = null;
  let loadError = null;
  try {
    const client = getSupabaseAdminClient();
    // Stats and directory overview are independent: run them
    // together instead of stacking two query waterfalls. Directory
    // status still degrades on its own so a hard failure there
    // cannot blank the whole dashboard.
    [stats, directory] = await Promise.all([
      getAdminDashboardStats(client, { categorySlug: site.slug }),
      site.slug === "smart-home" || site.slug === "nas-storage" || site.isAll
        ? getDirectoryOverview(client, { siteKey: site.isAll ? "all" : site.slug }).catch(() => null)
        : Promise.resolve(null),
    ]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!stats) {
    return (
      <div>
        <div><h2 className="text-xl font-semibold text-ink">{site.name} dashboard</h2><p className="mt-1 text-sm text-muted">{site.domain} · {site.description}</p></div>
        <EmptyState
          title="Admin data unavailable"
          description={`The dashboard could not load its counts: ${loadError}`}
        />
      </div>
    );
  }

  const countRow = (label, value) => (
    <p className="flex items-baseline justify-between border-b border-line py-2 text-sm last:border-b-0">
      <span className="text-muted">{label}</span>
      <span className="tnum text-lg font-semibold text-ink">{value}</span>
    </p>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">Dashboard</h2>
        <div className="flex gap-2">
          <Button href={adminSiteHref("/admin/products", site.slug)} variant="secondary">
            Manage products
          </Button>
          <Button href={adminSiteHref("/admin/products/new", site.slug)}>Add product</Button>
        </div>
      </div>

      <AdminSiteSelector currentSite={site.slug} />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card title="Products by status">
          {countRow("Draft", stats.byStatus.draft)}
          {countRow("Published", stats.byStatus.published)}
          {countRow("Archived", stats.byStatus.archived)}
        </Card>
        <Card title="Products by verification">
          {countRow("Unverified", stats.byVerification.unverified)}
          {countRow("Pending", stats.byVerification.pending)}
          {countRow("Verified", stats.byVerification.verified)}
          {countRow("Disputed", stats.byVerification.disputed)}
        </Card>
        <Card title="Catalogue">
          {countRow("Site categories", stats.catalogue.categories)}
          {countRow("Subcategories (product types)", stats.catalogue.productTypes)}
          {countRow("Brands in this section (any status)", stats.catalogue.brands)}
          {countRow("Brands with published products", stats.catalogue.brandsPublished)}
          {countRow("Media files", stats.mediaCount)}
          {countRow("Sources", stats.sourceCount)}
          <p className="mt-2 text-sm">
            <Link
              href={adminSiteHref("/admin/categories", site.slug)}
              className="text-brand hover:underline"
            >
              Manage categories
            </Link>
            {" · "}
            <Link
              href={adminSiteHref("/admin/product-types", site.slug)}
              className="text-brand hover:underline"
            >
              Types
            </Link>
            {" · "}
            <Link
              href={adminSiteHref("/admin/brands", site.slug)}
              className="text-brand hover:underline"
            >
              Brands
            </Link>
          </p>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card title="Reported issues">
          {countRow("Open", stats.openIssues)}
          <p className="mt-2 text-sm">
            <Link href={adminSiteHref("/admin/issues", site.slug)} className="text-brand hover:underline">
              Open the review queue
            </Link>
          </p>
        </Card>
        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold text-ink">
            Verification queue
          </h3>
          {stats.verificationQueue.length === 0 ? (
            <div className="mt-3">
              <EmptyState
                title="Nothing waiting for verification"
                description="Products with a pending or unverified status appear here, newest first."
              />
            </div>
          ) : (
            <div className="mt-3">
              <Table
                caption="Products waiting for verification"
                headers={["Product", "Status", "Verification", ""]}
                rows={stats.verificationQueue.map((product) => [
                  <span key="name" className="font-medium text-ink">
                    {product.name}
                  </span>,
                  product.status,
                  product.verification_status,
                  <Link
                    key="edit"
                    href={`/admin/products/${product.id}`}
                    className="text-sm text-brand hover:underline"
                  >
                    Review
                  </Link>,
                ])}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card title={`${site.name} directory`}>
          {directory ? (
            <>
              {directory.listings ? (
                <>
                  {countRow("Detailed brands (full profiles)", directory.listings.detailedBrands)}
                  {countRow("Detailed products (full profiles)", directory.listings.detailedProducts)}
                  {countRow("Basic-only brands visible (noindex)", directory.listings.basicBrandsVisible)}
                  {countRow("Basic-only products visible (noindex)", directory.listings.basicProductsVisible)}
                  {countRow("Total brands visible on site", directory.listings.totalBrandsVisible)}
                  {countRow("Total products visible on site", directory.listings.totalProductsVisible)}
                  {countRow("Basic listings awaiting full profile", directory.listings.awaitingGraduation)}
                </>
              ) : null}
              {directory.catalogueDb ? (
                <>
                  {countRow("Supabase published products (this section)", directory.catalogueDb.publishedProducts)}
                  {countRow("Supabase brands behind published products", directory.catalogueDb.publishedBrands)}
                  {countRow("Supabase products, all statuses", directory.catalogueDb.totalProducts)}
                </>
              ) : null}
              {countRow("Staging (actionable)", directory.tiers.staging ?? "—")}
              {countRow("Basic approvals waiting", directory.queues.basicApprovals ?? "—")}
              {countRow("Graduation research queue", directory.queues.graduationResearch ?? "—")}
              {directory.graduationByEntity ? (
                <>
                  {countRow("…brands in graduation queue", directory.graduationByEntity.brands)}
                  {countRow("…products in graduation queue", directory.graduationByEntity.products)}
                </>
              ) : null}
              {!directory.stagingAvailable ? (
                <p className="mt-2 text-sm text-muted">
                  Staging tables not applied yet (migration 0019) —
                  counts are unavailable, not zero.
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-muted">
              Directory staging is not available for this section yet.
            </p>
          )}
          <p className="mt-2 text-sm">
            <Link href={adminSiteHref("/admin/directory", site.slug)} className="text-brand hover:underline">
              Open directory queues
            </Link>
          </p>
        </Card>
        <Card title="Catalogue completeness">
          {directory?.completeness ? (
            <>
              {countRow(`${site.name} detailed brands tracked`, directory.completeness.brands)}
              {countRow("Brands with recorded catalogue audit", directory.completeness.audited)}
              <p className="mt-2 text-sm text-muted">
                Scoped to the {site.name} detailed brands above.
                Audited only where an official-catalogue audit is
                recorded; internal only, never shown publicly.
              </p>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              Not available yet — catalogue-coverage records could
              not be read. No completeness figure is guessed.
            </p>
          )}
        </Card>
        <Card title="Analytics">
          {directory?.analytics.configured ? (
            <>
              {countRow("Aggregate views, 28 days", directory.analytics.last28Days)}
              <p className="mt-2 text-sm text-muted">
                Privacy-friendly daily aggregates only — no cookies,
                no per-visitor tracking.
              </p>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              Not configured. No analytics tracking runs today and
              nothing is being counted
              {directory?.analytics.tablePresent
                ? " — the aggregate table exists, but no collector is wired."
                : " — no aggregate collector is wired."}
            </p>
          )}
        </Card>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-ink">Recent activity <span className="text-sm font-normal text-muted">(all sites audit)</span></h3>
        {stats.recentAudit.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No admin activity yet"
              description="Audit rows appear here once an admin creates, updates, publishes or verifies a product."
            />
          </div>
        ) : (
          <div className="mt-3">
            <Table
              caption="Most recent admin audit rows"
              headers={["Action", "Table", "Record", "Actor", "When"]}
              rows={stats.recentAudit.map((row) => [
                row.action,
                row.table_name ?? "—",
                row.record_id ? row.record_id.slice(0, 8) : "—",
                row.actor_id ? row.actor_id.slice(0, 8) : "—",
                new Date(row.created_at).toLocaleString(),
              ])}
            />
          </div>
        )}
      </div>
    </div>
  );
}
