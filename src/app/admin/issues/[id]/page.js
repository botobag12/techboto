import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAdminIssueById } from "@/lib/admin/issues";
import { setIssueStatusAction } from "../actions";
import IssueActions from "@/components/admin/IssueActions";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

/**
 * Reported-issue detail (Phase 4, slice 2).
 *
 * The report, the affected product (linked to its edit page),
 * reporter and resolution state. Resolve / dismiss / investigate
 * with a note; resolved and rejected are terminal.
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").JSX.Element>}
 */
export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const loaded = await getAdminIssueById(getSupabaseAdminClient(), id);
    if (!loaded) return { title: "Issue not found | TechBoto Admin" };
    return { title: `Issue ${loaded.issue.issue_type} | TechBoto Admin` };
  } catch {
    return { title: "Issue | TechBoto Admin" };
  }
}

const STATUS_TONE = {
  open: "red",
  investigating: "amber",
  resolved: "green",
  rejected: "neutral",
};

/**
 * @param {object} props
 * @param {Promise<{ id: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function AdminIssueDetailPage({ params }) {
  const { id } = await params;
  const loaded = await getAdminIssueById(getSupabaseAdminClient(), id);
  if (!loaded) notFound();
  const { issue, product } = loaded;
  const terminal = issue.status === "resolved" || issue.status === "rejected";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">
          {issue.issue_type}
          {issue.field_key ? ` — ${issue.field_key}` : ""}
        </h2>
        <Link
          href="/admin/issues"
          className="text-sm text-brand hover:underline"
        >
          Back to issues
        </Link>
      </div>

      <div className="mt-6">
        <Card>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
            <div>
              <dt className="text-muted">Status</dt>
              <dd>
                <Badge tone={STATUS_TONE[issue.status] ?? "neutral"}>
                  {issue.status}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-muted">Product</dt>
              <dd className="font-medium text-ink">
                {product ? (
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="text-brand hover:underline"
                  >
                    {product.name}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Reporter</dt>
              <dd className="font-medium text-ink">
                {issue.reporter_email ?? "Signed-in user"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Reported</dt>
              <dd className="font-medium text-ink">
                {new Date(issue.created_at).toISOString().slice(0, 10)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Resolved by</dt>
              <dd className="font-medium text-ink">{issue.resolved_by ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">Resolved at</dt>
              <dd className="font-medium text-ink">
                {issue.resolved_at
                  ? new Date(issue.resolved_at).toISOString().slice(0, 10)
                  : "—"}
              </dd>
            </div>
          </dl>
          <div className="mt-4 border-t border-line pt-4 text-sm">
            <dt className="text-muted">Description</dt>
            <dd className="mt-1 whitespace-pre-wrap text-ink">
              {issue.description}
            </dd>
          </div>
          {issue.admin_notes ? (
            <div className="mt-4 border-t border-line pt-4 text-sm">
              <dt className="text-muted">Admin notes</dt>
              <dd className="mt-1 whitespace-pre-wrap text-ink">
                {issue.admin_notes}
              </dd>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <h3 className="text-base font-semibold text-ink">Review</h3>
        {terminal ? (
          <p className="mt-2 text-sm text-muted">
            This issue is {issue.status} — a terminal state. It cannot be
            reopened from the admin.
          </p>
        ) : (
          <div className="mt-4">
            <IssueActions
              issue={issue}
              action={setIssueStatusAction.bind(null, id)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
