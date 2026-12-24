import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  CANDIDATE_STATUSES,
  directoryListSchema,
  getDirectoryOverview,
  listBasicListings,
  listGraduationQueue,
  listStagingCandidates,
} from "@/lib/admin/directory";
import {
  approveBasicAction,
  archiveBasicAction,
  markDetailedDraftAction,
  quarantineCandidateAction,
  recordGraduationAction,
  rejectCandidateAction,
} from "./actions";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Table from "@/components/ui/Table";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin directory — the human side of the sectioned TechBoto directory. Counts reconcile with the public merged listing
 * dataset; analytics aggregates are not collected today.
 *
 * Sections: tier/quality/source/completeness/analytics status,
 * the staging queue with basic-approval decisions, approved basic
 * listings (noindex, out of sitemap) with archive/graduation
 * recording, and the graduation research queue. Every decision is
 * a human Server Action behind requireAdmin with an audit row;
 * nothing here auto-publishes a detailed Sanity profile or a
 * catalogue entry. When a table is absent (migration not applied)
 * the section says so instead of showing invented numbers.
 * Internal counts on this page are never rendered publicly.
 */
export const metadata = {
  title: "Directory | TechBoto Admin",
};

const inputClass =
  "w-full rounded-md border border-line px-2 py-1 text-sm text-ink";
const buttonClass =
  "rounded-md border border-line bg-white px-2.5 py-1 text-sm font-medium text-ink hover:border-brand hover:text-brand";
const primaryButtonClass =
  "rounded-md bg-brand px-2.5 py-1 text-sm font-medium text-white hover:bg-brand-dark";

/**
 * Label/count row used in the status cards.
 * @param {string} label
 * @param {number|string|null} value
 * @returns {import("react").ReactElement}
 */
function countRow(label, value) {
  return (
    <p className="flex items-baseline justify-between border-b border-line py-2 text-sm last:border-b-0">
      <span className="text-muted">{label}</span>
      <span className="tnum text-lg font-semibold text-ink">
        {value === null || value === undefined ? "—" : value}
      </span>
    </p>
  );
}

/**
 * Human-readable provenance labels for a sources array.
 * @param {object[]} sources
 * @returns {string}
 */
function sourceLabels(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return "No source recorded";
  return sources
    .map((source) =>
      typeof source === "string"
        ? source
        : (source.title ?? source.publisher ?? source.source_id ?? source.url ?? "source"),
    )
    .join("; ");
}

/**
 * Human decision forms for one staging candidate.
 * @param {object} props
 * @param {object} props.candidate
 * @returns {import("react").ReactElement}
 */
function CandidateActions({ candidate }) {
  const noteField = (
    <input
      type="text"
      name="note"
      placeholder="Review note"
      aria-label={`Review note for ${candidate.name}`}
      className={inputClass}
    />
  );
  return (
    <div className="flex min-w-52 flex-col gap-2">
      {candidate.status === "basic-candidate" ? (
        <form action={approveBasicAction.bind(null, candidate.id)} className="flex flex-col gap-1">
          {noteField}
          <button type="submit" className={primaryButtonClass}>
            Approve basic listing (noindex)
          </button>
        </form>
      ) : null}
      {["detailed-candidate", "basic-candidate", "basic-approved"].includes(
        candidate.status,
      ) ? (
        <form action={markDetailedDraftAction.bind(null, candidate.id)} className="flex flex-col gap-1">
          {noteField}
          <button type="submit" className={buttonClass}>
            Queue graduation research
          </button>
        </form>
      ) : null}
      {["discovered", "basic-candidate", "detailed-candidate"].includes(
        candidate.status,
      ) ? (
        <form action={quarantineCandidateAction.bind(null, candidate.id)} className="flex flex-col gap-1">
          {noteField}
          <button type="submit" className={buttonClass}>
            Quarantine
          </button>
        </form>
      ) : null}
      {["discovered", "quarantined", "basic-candidate", "detailed-candidate"].includes(
        candidate.status,
      ) ? (
        <form action={rejectCandidateAction.bind(null, candidate.id)} className="flex flex-col gap-1">
          {noteField}
          <button type="submit" className={buttonClass}>
            Reject (note required)
          </button>
        </form>
      ) : null}
    </div>
  );
}

/**
 * Directory status cards and queues.
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
async function DirectoryContent({ searchParams, site }) {
  const params = await searchParams;
  const parsed = directoryListSchema.safeParse(params);
  const filters = parsed.success
    ? {
        status: parsed.data.status ?? "",
        entityType: parsed.data.entity_type ?? "",
        q: parsed.data.q ?? "",
        minQuality: parsed.data.min_quality ?? null,
        page: parsed.data.page,
      }
    : { status: "", entityType: "", q: "", minQuality: null, page: 1 };

  let overview;
  let staging;
  let basic;
  let graduation;
  try {
    const client = getSupabaseAdminClient();
    [overview, staging, basic, graduation] = await Promise.all([
      getDirectoryOverview(client, { siteKey: site.isAll ? "all" : site.slug }),
      listStagingCandidates(client, { ...filters, siteKey: site.isAll ? "all" : site.slug }),
      listBasicListings(client, { status: "basic-approved", limit: 50, siteKey: site.isAll ? "all" : site.slug }),
      listGraduationQueue(client, { siteKey: site.isAll ? "all" : site.slug }),
    ]);
  } catch (error) {
    return (
      <EmptyState
        title="Directory data unavailable"
        description={`The directory queues could not load: ${
          error instanceof Error ? error.message : "Unknown error."
        }`}
      />
    );
  }

  const filterHref = (status) => {
    const query = new URLSearchParams();
    query.set("site", site.slug);
    if (status) query.set("status", status);
    if (filters.entityType) query.set("entity_type", filters.entityType);
    if (filters.q) query.set("q", filters.q);
    if (filters.minQuality !== null) query.set("min_quality", String(filters.minQuality));
    const text = query.toString();
    return text ? `/admin/directory?${text}` : "/admin/directory";
  };

  return (
    <div>
      {params.notice ? (
        <p className="mb-4 rounded-md border border-line bg-surface px-4 py-3 text-sm text-ink">
          {params.notice}
        </p>
      ) : null}
      {params.error ? (
        <p className="mb-4 rounded-md border border-line bg-surface px-4 py-3 text-sm font-medium text-ink">
          {params.error}
        </p>
      ) : null}

      <p className="max-w-3xl text-sm leading-relaxed text-muted">
        Three tiers: private staging candidates from free discovery
        sources, human-approved basic listings (source-labelled,
        always noindex, out of the sitemap), and detailed profiles —
        Sanity editorial joined by slug to verified Supabase catalogue
        data. The quality gate only recommends; a named human approves
        every public step, and nothing on this page auto-publishes a
        detailed profile.
      </p>

      {!overview.stagingAvailable ? (
        <div className="mt-6">
          <EmptyState
            title="Directory staging tables not applied yet"
            description="Migration 0019 (directory discovery staging) has not been applied to this database, so there is no staging queue to show. Counts below read as unavailable rather than zero — apply the reviewed migration, then run a discovery job."
          />
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card title="Directory tiers">
          {overview.listings ? (
            <>
              {countRow("Detailed brands (full profiles)", overview.listings.detailedBrands)}
              {countRow("Detailed products (full profiles)", overview.listings.detailedProducts)}
              {countRow("Basic-only brands visible (noindex)", overview.listings.basicBrandsVisible)}
              {countRow("Basic-only products visible (noindex)", overview.listings.basicProductsVisible)}
              {countRow("Total brands visible on site", overview.listings.totalBrandsVisible)}
              {countRow("Total products visible on site", overview.listings.totalProductsVisible)}
            </>
          ) : null}
          {overview.catalogueDb ? (
            <>
              {countRow("Supabase published products (this section)", overview.catalogueDb.publishedProducts)}
              {countRow("Supabase brands behind published products", overview.catalogueDb.publishedBrands)}
              {countRow("Supabase products, all statuses", overview.catalogueDb.totalProducts)}
            </>
          ) : null}
          {countRow("Staging (actionable)", overview.tiers.staging)}
          {countRow("Detailed draft (research)", overview.tiers.detailedDraft)}
          {countRow("Graduated from basic", overview.tiers.graduated)}
        </Card>
        <Card title="Queues">
          {countRow("Basic approvals waiting", overview.queues.basicApprovals)}
          {countRow("Basic listings awaiting full profile", overview.listings?.awaitingGraduation ?? null)}
          {countRow("Graduation research", overview.queues.graduationResearch)}
          {overview.graduationByEntity ? (
            <>
              {countRow("…brands in graduation queue", overview.graduationByEntity.brands)}
              {countRow("…products in graduation queue", overview.graduationByEntity.products)}
            </>
          ) : null}
          {countRow("Quarantined", overview.queues.quarantined)}
          <p className="mt-2 text-sm text-muted">
            Approving a basic listing never publishes a detailed
            profile; graduation is recorded only after a human has
            published in Sanity and verified the catalogue entry.
          </p>
        </Card>
        <Card title="Analytics status">
          {overview.analytics.configured ? (
            <>
              {countRow("Aggregate views, 28 days", overview.analytics.last28Days)}
              {overview.analytics.topPaths.map((row) =>
                countRow(row.pathGroup, row.views),
              )}
              <p className="mt-2 text-sm text-muted">
                Daily aggregates only — no cookies, no IP addresses,
                no per-visitor rows.
              </p>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              Not configured. No analytics tracking runs on the site
              today and nothing is being counted
              {overview.analytics.tablePresent
                ? " — the aggregate table exists, but no collector is wired."
                : " — no aggregate collector is wired."}
            </p>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Card title="Staging quality">
          {overview.quality ? (
            <>
              {countRow("Scored 80–100", overview.quality.bands["80-100"])}
              {countRow("Scored 50–79", overview.quality.bands["50-79"])}
              {countRow("Scored 0–49", overview.quality.bands["0-49"])}
              {countRow("Unscored", overview.quality.unscored)}
              {Object.entries(overview.quality.decisions).map(([decision, count]) =>
                countRow(`Gate: ${decision}`, count),
              )}
            </>
          ) : (
            <p className="text-sm text-muted">
              Unavailable until migration 0019 is applied.
            </p>
          )}
        </Card>
        <Card title="Discovery sources">
          {overview.sources && overview.sources.length > 0 ? (
            overview.sources.map((row) => countRow(row.sourceId, row.candidates))
          ) : (
            <p className="text-sm text-muted">
              {overview.stagingAvailable
                ? "No candidates discovered yet."
                : "Unavailable until migration 0019 is applied."}
            </p>
          )}
          {overview.recentRuns && overview.recentRuns.length > 0 ? (
            <p className="mt-2 text-sm text-muted">
              Last run: {overview.recentRuns[0].source_id} ·{" "}
              {overview.recentRuns[0].status} ·{" "}
              {overview.recentRuns[0].candidates_new} new
            </p>
          ) : null}
        </Card>
        <Card title="Catalogue completeness">
          {overview.completeness ? (
            <>
              {countRow(`${site.name} detailed brands tracked`, overview.completeness.brands)}
              {countRow("Brands with recorded catalogue audit", overview.completeness.audited)}
              {Object.entries(overview.completeness.byStatus).map(([status, count]) =>
                countRow(status, count),
              )}
              {overview.completeness.dueNext.length > 0 ? (
                <p className="mt-2 text-sm text-muted">
                  Next audits due:{" "}
                  {overview.completeness.dueNext
                    .map((row) => `${row.brand_name} (${row.next_audit_due})`)
                    .join(", ")}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              Not available yet — catalogue-coverage records could
              not be read. No completeness figure is guessed.
            </p>
          )}
        </Card>
      </div>

      <h3 className="mt-10 text-lg font-semibold text-ink">Staging queue</h3>
      <form method="get" action="/admin/directory" className="mt-3 flex flex-wrap items-end gap-3" aria-label="Search staging queue">
        <input type="hidden" name="site" value={site.slug} />
          {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Search candidates
          <input type="search" name="q" defaultValue={filters.q} placeholder="Brand, product, model or slug" inputMode="search" className="rounded-md border border-line px-3 py-2 text-base text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Entity
          <select name="entity_type" defaultValue={filters.entityType} className="rounded-md border border-line bg-white px-2 py-2 text-sm text-ink">
            <option value="">Brands + products</option>
            <option value="brand">Brands</option>
            <option value="product">Products</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Min quality
          <input type="number" name="min_quality" min="0" max="100" defaultValue={filters.minQuality ?? ""} placeholder="0–100" className="w-24 rounded-md border border-line px-3 py-2 text-sm text-ink" />
        </label>
        <button type="submit" className="btn-primary px-4 py-2">Filter queue</button>
        {filters.q || filters.entityType || filters.minQuality !== null ? (
          <Link href={filterHref(filters.status)} className="btn-secondary px-4 py-2">Clear search</Link>
        ) : null}
      </form>
      <nav aria-label="Candidate status filter" className="mt-3 flex flex-wrap gap-3 text-sm">
        <Link
          href={filterHref("")}
          className={!filters.status ? "font-medium text-brand" : "text-muted hover:text-brand"}
        >
          All
        </Link>
        {CANDIDATE_STATUSES.map((status) => (
          <Link
            key={status}
            href={filterHref(status)}
            className={
              filters.status === status
                ? "font-medium text-brand"
                : "text-muted hover:text-brand"
            }
          >
            {status}
            {overview.candidateCounts ? ` (${overview.candidateCounts[status] ?? 0})` : ""}
          </Link>
        ))}
      </nav>

      {!staging.available ? (
        <div className="mt-4">
          <EmptyState
            title="No staging queue yet"
            description="Apply reviewed migration 0019, then run an operator discovery job. Candidates land here for human approval — never auto-published."
          />
        </div>
      ) : staging.candidates.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="Nothing in this state"
            description="No staging candidates match this filter right now."
          />
        </div>
      ) : (
        <div className="mt-4">
          <p className="mb-3 text-sm text-muted">
            {staging.total} candidate{staging.total === 1 ? "" : "s"} · page{" "}
            {staging.page} of {staging.totalPages}
          </p>
          <Table
            caption="Directory staging candidates"
            headers={["Candidate", "Quality", "Sources", "Status", "Decision"]}
            rows={staging.candidates.map((candidate) => [
              <span key="name">
                <span className="font-medium text-ink">{candidate.name}</span>
                <span className="block text-xs text-muted">
                  {candidate.entity_type} · {candidate.slug}
                  {candidate.brand_name ? ` · ${candidate.brand_name}` : ""}
                  {candidate.model ? ` · ${candidate.model}` : ""}
                </span>
                {candidate.summary ? (
                  <span className="mt-1 block text-xs text-muted">{candidate.summary}</span>
                ) : null}
                {candidate.official_website_url ? (
                  <span className="block text-xs text-muted">
                    {candidate.official_website_url}
                  </span>
                ) : null}
              </span>,
              <span key="quality">
                {candidate.quality_score ?? "Unscored"}
                {candidate.quality_decision ? (
                  <span className="block text-xs text-muted">
                    gate: {candidate.quality_decision}
                  </span>
                ) : null}
                {Array.isArray(candidate.quality_blockers) &&
                candidate.quality_blockers.length > 0 ? (
                  <span className="block text-xs text-muted">
                    blockers: {candidate.quality_blockers.join(", ")}
                  </span>
                ) : null}
              </span>,
              <span key="sources" className="text-xs text-muted">
                {candidate.source_id}
                <span className="block">{sourceLabels(candidate.sources)}</span>
              </span>,
              <Badge key="status" tone="neutral">
                {candidate.status}
              </Badge>,
              <CandidateActions key="actions" candidate={candidate} />,
            ])}
          />
          {staging.totalPages > 1 ? (
            <nav aria-label="Staging queue pages" className="mt-4 flex gap-2 text-sm">
              {staging.page > 1 ? (
                <Link className="btn-secondary px-3 py-1.5" href={`${filterHref(filters.status)}${filterHref(filters.status).includes("?") ? "&" : "?"}page=${staging.page - 1}`}>← Previous</Link>
              ) : null}
              {staging.page < staging.totalPages ? (
                <Link className="btn-secondary px-3 py-1.5" href={`${filterHref(filters.status)}${filterHref(filters.status).includes("?") ? "&" : "?"}page=${staging.page + 1}`}>Next →</Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      )}

      <h3 className="mt-10 text-lg font-semibold text-ink">
        Basic listings (approved, noindex)
      </h3>
      {!basic.available ? (
        <div className="mt-4">
          <EmptyState
            title="Basic listings unavailable"
            description="Migration 0019 has not been applied yet."
          />
        </div>
      ) : basic.listings.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No approved basic listings"
            description="Approve a basic-candidate above and it appears here: source-labelled, noindex, out of the sitemap, until it graduates to a detailed profile."
          />
        </div>
      ) : (
        <div className="mt-4">
          <Table
            caption="Approved basic listings"
            headers={["Listing", "Approved", "Sources", "Actions"]}
            rows={basic.listings.map((listing) => [
              <span key="name">
                <span className="font-medium text-ink">{listing.name}</span>
                <span className="block text-xs text-muted">
                  {listing.entity_type} · {listing.slug} · noindex
                </span>
              </span>,
              listing.approved_at
                ? new Date(listing.approved_at).toISOString().slice(0, 10)
                : "—",
              <span key="sources" className="text-xs text-muted">
                {sourceLabels(listing.sources)}
              </span>,
              <div key="actions" className="flex min-w-60 flex-col gap-3">
                <form
                  action={recordGraduationAction.bind(null, listing.id)}
                  className="flex flex-col gap-1"
                >
                  <input
                    type="text"
                    name="graduated_to_slug"
                    defaultValue={listing.slug}
                    aria-label={`Detailed profile slug for ${listing.name}`}
                    className={inputClass}
                  />
                  <label className="flex items-start gap-2 text-xs text-muted">
                    <input type="checkbox" name="confirmed_detailed_published" />
                    Detailed profile already published in Sanity and
                    catalogue entry verified by a human
                  </label>
                  <input
                    type="text"
                    name="note"
                    placeholder="Graduation note"
                    aria-label={`Graduation note for ${listing.name}`}
                    className={inputClass}
                  />
                  <button type="submit" className={buttonClass}>
                    Record graduation
                  </button>
                </form>
                <form
                  action={archiveBasicAction.bind(null, listing.id)}
                  className="flex flex-col gap-1"
                >
                  <input
                    type="text"
                    name="note"
                    placeholder="Archive note"
                    aria-label={`Archive note for ${listing.name}`}
                    className={inputClass}
                  />
                  <button type="submit" className={buttonClass}>
                    Archive basic listing
                  </button>
                </form>
              </div>,
            ])}
          />
        </div>
      )}

      <h3 className="mt-10 text-lg font-semibold text-ink">
        Graduation research queue
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
        Detailed-worthy candidates waiting for researched Sanity
        profiles and verified Supabase specs/compatibility. Research
        and publish by hand — this queue never publishes anything.
      </p>
      {!graduation.available ? (
        <div className="mt-4">
          <EmptyState
            title="Graduation queue unavailable"
            description="Migration 0019 has not been applied yet."
          />
        </div>
      ) : graduation.candidates.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="Nothing waiting for graduation research"
            description="Detailed-candidates and detailed drafts appear here, highest quality score first."
          />
        </div>
      ) : (
        <div className="mt-4">
          <Table
            caption="Graduation research queue"
            headers={["Candidate", "Quality", "Status", "Sources"]}
            rows={graduation.candidates.map((candidate) => [
              <span key="name">
                <span className="font-medium text-ink">{candidate.name}</span>
                <span className="block text-xs text-muted">
                  {candidate.entity_type} · {candidate.slug}
                  {candidate.sanity_document_id
                    ? ` · Sanity ${candidate.sanity_document_id}`
                    : " · no Sanity draft recorded"}
                </span>
              </span>,
              candidate.quality_score ?? "Unscored",
              <Badge key="status" tone="navy">
                {candidate.status}
              </Badge>,
              <span key="sources" className="text-xs text-muted">
                {sourceLabels(candidate.sources)}
              </span>,
            ])}
          />
        </div>
      )}
    </div>
  );
}

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {import("react").ReactElement}
 */
export default async function AdminDirectoryPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  const directoryLive = site.slug === "smart-home" || site.slug === "nas-storage" || site.isAll;
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">{site.name} directory</h2>
      <AdminSiteSelector currentSite={site.slug} basePath="/admin/directory" />
      {!directoryLive ? (
        <div className="mt-6"><EmptyState title={`${site.name} directory not launched yet`} description="The same staging → basic listing → detailed profile queue will serve this subdomain; no separate admin or database is needed." /></div>
      ) : null}
      <div className="mt-4">
        {directoryLive ? (
          <Suspense fallback={<p className="text-sm text-muted">Loading directory queues…</p>}>
            <DirectoryContent searchParams={searchParams} site={site} />
          </Suspense>
        ) : null}
      </div>
    </div>
  );
}
