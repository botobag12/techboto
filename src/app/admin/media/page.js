import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  listAdminMedia,
  getMediaReviewQueue,
  licenceStatus,
  reviewReasons,
} from "@/lib/admin/media";
import { adminMediaListSchema, MEDIA_TYPES } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";
import Card from "@/components/ui/Card";

/**
 * Admin media registry (Phase 4, slice 2).
 *
 * The licence review queue sits above the registry: media whose
 * review is due, whose licence has expired, or whose commercial
 * use is not confirmed. The registry below is the full list, with
 * media-type and licence filters and a needs-review filter. The
 * listing reads searchParams, so it lives behind a Suspense
 * boundary (the Phase 3 pattern).
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Media | TechBoto Admin",
};

const LICENCE_TONE = {
  licensed: "green",
  unlicensed: "red",
  unknown: "slate",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function MediaList({ searchParams }) {
  const parsed = adminMediaListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        q: parsed.data.q,
        mediaType: parsed.data.media_type ?? "",
        licence: parsed.data.licence ?? "",
        needsReview: parsed.data.needs_review ?? false,
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, q: "", mediaType: "", licence: "", needsReview: false, page: 1 };

  let result = null;
  let queue = null;
  let loadError = null;
  try {
    const client = getSupabaseAdminClient();
    const [list, reviewQueue] = await Promise.all([
      listAdminMedia(client, { ...filters, perPage: 12 }),
      filters.needsReview
        ? Promise.resolve(null)
        : getMediaReviewQueue(client, { limit: 5, categorySlug: site.slug }),
    ]);
    result = list;
    queue = reviewQueue;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Media list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const buildHref = (page, extra = {}) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (filters.mediaType) params.set("media_type", filters.mediaType);
    if (filters.licence) params.set("licence", filters.licence);
    if (filters.needsReview || extra.needs_review) params.set("needs_review", "on");
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/media?${query}` : "/admin/media";
  };

  const productName = (id) => result.products.get(id)?.name ?? "—";

  return (
    <div>
      {queue && queue.rows.length > 0 ? (
        <Card>
          <h3 className="text-base font-semibold text-ink">
            Needs review ({queue.rows.length}
            {queue.rows.length >= 5 ? "+" : ""})
          </h3>
          <ul className="mt-3 space-y-2">
            {queue.rows.map((row) => (
              <li key={row.id} className="text-sm">
                <Link
                  href={`/admin/media/${row.id}`}
                  className="font-medium text-brand hover:underline"
                >
                  {row.alt_text}
                </Link>
                <span className="text-muted">
                  {" — "}
                  {reviewReasons(row).join("; ")}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">
            <Link
              href={buildHref(1, { needs_review: true })}
              className="text-brand hover:underline"
            >
              View all media needing review →
            </Link>
          </p>
        </Card>
      ) : null}

      <div className={queue && queue.rows.length > 0 ? "mt-6" : ""}>
        {result.total === 0 ? (
          <EmptyState
            title="No media found"
            description={
              filters.q || filters.mediaType || filters.licence || filters.needsReview
                ? "Nothing matches these filters — clear them or register media."
                : "No media is registered yet. Register product images with their licence evidence."
            }
            action={<Button href={adminSiteHref("/admin/media/new", site.slug)}>Register media</Button>}
          />
        ) : (
          <div>
            <p className="mb-3 text-sm text-muted">
              {result.total} media row{result.total === 1 ? "" : "s"} · page{" "}
              {result.page} of {result.totalPages}
            </p>
            <Table
              caption="Media registry"
              headers={["Image", "Type", "Licence", "Review due", "Product", ""]}
              rows={result.media.map((row) => [
                <span key="alt">
                  <span className="font-medium text-ink">{row.alt_text}</span>
                  <span className="block text-xs text-muted">
                    {row.source_name}
                    {row.is_primary ? " · Primary" : ""}
                    {row.is_ai_generated ? " · AI illustration" : ""}
                  </span>
                </span>,
                row.media_type,
                <Badge
                  key="licence"
                  tone={LICENCE_TONE[licenceStatus(row)] ?? "neutral"}
                >
                  {licenceStatus(row)}
                </Badge>,
                row.review_due_at
                  ? new Date(row.review_due_at).toISOString().slice(0, 10)
                  : "—",
                row.product_id ? productName(row.product_id) : "—",
                <Link
                  key="edit"
                  href={`/admin/media/${row.id}`}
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
                buildHref={(page) => buildHref(page)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminMediaPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} media</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/media/new", site.slug)}>Register media</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        The licence registry: every image with its source, licence and
        evidence. Commercial use is only ever &ldquo;allowed&rdquo; when it
        is confirmed with evidence — unknown is never treated as yes.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/media" />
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
            placeholder="Alt text, source or caption"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-type" className="mb-1 block text-sm font-medium text-ink">
            Type
          </label>
          <select
            id="admin-type"
            name="media_type"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            {MEDIA_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="admin-licence" className="mb-1 block text-sm font-medium text-ink">
            Licence
          </label>
          <select
            id="admin-licence"
            name="licence"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            <option value="licensed">Licensed</option>
            <option value="unlicensed">Not licensed</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-ink">
          <input type="checkbox" name="needs_review" value="on" />
          Needs review only
        </label>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading media…</p>}
        >
          <MediaList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
