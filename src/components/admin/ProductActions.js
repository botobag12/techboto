"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

/**
 * Publication and verification controls for one product.
 *
 * The publish gate (DATABASE_SCHEMA.md §2.8) is enforced
 * server-side by the publish action; this component shows the three
 * legs as information so the admin can see what is missing before
 * pressing publish, and surfaces the server's refusal message when
 * a leg fails. The licence override fields appear only when a
 * primary image exists whose commercial use is not confirmed — the
 * override needs a recorded reason and is audit-logged.
 * @param {object} props
 * @param {object} props.product - The products row.
 * @param {number} props.sourceCount
 * @param {object|null} props.primaryMedia - The primary media row,
 *   or null when the product has no primary image.
 * @param {object[]} props.sources - The product's sources (for the
 *   verification form's source picker).
 * @param {object[]} props.verificationHistory - Newest first.
 * @param {(state: object, formData: FormData) => Promise<object>} props.publishAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.unpublishAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.archiveAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.verifyAction
 * @returns {import("react").ReactElement}
 */
export default function ProductActions({
  product,
  sourceCount,
  primaryMedia,
  sources,
  verificationHistory,
  publishAction,
  unpublishAction,
  archiveAction,
  verifyAction,
}) {
  const [publishState, publishFormAction, publishPending] = useActionState(
    publishAction,
    { ok: false },
  );
  const [unpublishState, unpublishFormAction, unpublishPending] =
    useActionState(unpublishAction, { ok: false });
  const [archiveState, archiveFormAction, archivePending] = useActionState(
    archiveAction,
    { ok: false },
  );
  const [verifyState, verifyFormAction, verifyPending] = useActionState(
    verifyAction,
    { ok: false },
  );

  const isVerified = product.verification_status === "verified";
  const hasSources = sourceCount >= 1;
  const imageLicensed =
    !primaryMedia || primaryMedia.commercial_use_allowed === true;
  const imageLegApplies = primaryMedia !== null;
  const imageNotAi = !primaryMedia?.is_ai_generated;
  const attributionReady =
    !primaryMedia?.attribution_required ||
    Boolean((primaryMedia.attribution_text || "").trim());

  const gateRow = (label, ready, detail) => (
    <li className="flex items-baseline justify-between gap-4 border-b border-line py-2 text-sm last:border-b-0">
      <span className="text-ink">{label}</span>
      <span className="text-right">
        <Badge tone={ready ? "navy" : "neutral"}>
          {ready ? "Ready" : "Blocked"}
        </Badge>
        {detail ? <span className="ml-2 text-xs text-muted">{detail}</span> : null}
      </span>
    </li>
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-ink">Publication</h3>
        <p className="mt-1 text-sm text-muted">
          Status: <strong className="text-ink">{product.status}</strong> ·
          Verification:{" "}
          <strong className="text-ink">{product.verification_status}</strong>
        </p>
        <ul className="mt-3">
          {gateRow("Verified", isVerified)}
          {gateRow(
            "At least one source",
            hasSources,
            `${sourceCount} recorded`,
          )}
          {imageLegApplies
            ? gateRow(
                "Primary image licensed for commercial use",
                imageLicensed,
                imageLicensed ? "" : "not confirmed",
              )
            : gateRow(
                "Primary image licensed for commercial use",
                true,
                "no primary image",
              )}
          {imageLegApplies
            ? gateRow(
                "Primary image is a real product photograph (not AI-generated)",
                imageNotAi,
                imageNotAi ? "" : "AI illustration — replace it",
              )
            : null}
          {imageLegApplies && primaryMedia.attribution_required
            ? gateRow(
                "Required attribution text present",
                attributionReady,
                attributionReady ? "" : "attribution text missing",
              )
            : null}
        </ul>

        {publishState?.error ? (
          <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
            {publishState.error}
          </p>
        ) : null}
        {publishState?.ok ? (
          <p role="status" className="mt-3 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
            Published.
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {product.status !== "published" ? (
            <form action={publishFormAction}>
              {!imageLicensed && imageLegApplies ? (
                <div className="mb-3 space-y-2 rounded-md border border-line bg-surface p-3">
                  <label className="flex items-start gap-2 text-sm text-ink">
                    <input type="checkbox" name="licence_override" value="on" className="mt-0.5" />
                    <span>
                      Publish with a licence override — the primary
                      image is not confirmed for commercial use.
                    </span>
                  </label>
                  <label className="block text-sm font-medium text-ink">
                    Override reason (required, audit-logged)
                    <input
                      type="text"
                      name="licence_override_reason"
                      maxLength={500}
                      className="mt-1 w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none"
                    />
                  </label>
                </div>
              ) : null}
              <Button type="submit" disabled={publishPending}>
                {publishPending ? "Publishing…" : "Publish"}
              </Button>
            </form>
          ) : null}
          {product.status === "published" ? (
            <form action={unpublishFormAction}>
              <Button
                type="submit"
                variant="secondary"
                disabled={unpublishPending}
              >
                {unpublishPending ? "Unpublishing…" : "Unpublish"}
              </Button>
            </form>
          ) : null}
          {product.status !== "archived" ? (
            <form action={archiveFormAction}>
              <Button
                type="submit"
                variant="secondary"
                disabled={archivePending}
              >
                {archivePending ? "Archiving…" : "Archive"}
              </Button>
            </form>
          ) : null}
        </div>
        {unpublishState?.error ? (
          <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
            {unpublishState.error}
          </p>
        ) : null}
        {archiveState?.error ? (
          <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
            {archiveState.error}
          </p>
        ) : null}
      </div>

      <div>
        <h3 className="text-base font-semibold text-ink">Verification</h3>
        <form action={verifyFormAction} className="mt-3 space-y-3">
          {verifyState?.error ? (
            <p role="alert" className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
              {verifyState.error}
            </p>
          ) : null}
          {verifyState?.ok ? (
            <p role="status" className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
              Verification updated.
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="new_status" className="mb-1 block text-sm font-medium text-ink">
                New status
              </label>
              <select
                id="new_status"
                name="new_status"
                required
                defaultValue={product.verification_status}
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="unverified">Unverified</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="disputed">Disputed</option>
              </select>
            </div>
            <div>
              <label htmlFor="verify_source_id" className="mb-1 block text-sm font-medium text-ink">
                Source relied on (optional)
              </label>
              <select
                id="verify_source_id"
                name="source_id"
                defaultValue=""
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
              >
                <option value="">None</option>
                {sources.map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="verify_note" className="mb-1 block text-sm font-medium text-ink">
              Reviewer note
            </label>
            <textarea
              id="verify_note"
              name="note"
              rows={2}
              maxLength={2000}
              className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
          <Button type="submit" size="sm" disabled={verifyPending}>
            {verifyPending ? "Updating…" : "Update verification"}
          </Button>
        </form>

        {verificationHistory.length > 0 ? (
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-ink">History</h4>
            <ul className="mt-2 divide-y divide-line text-sm">
              {verificationHistory.map((entry) => (
                <li key={entry.id} className="py-2">
                  <span className="text-ink">
                    {entry.previous_status ?? "—"} → {entry.new_status}
                  </span>{" "}
                  <span className="text-muted">
                    · {new Date(entry.reviewed_at).toLocaleDateString()}
                    {entry.reviewed_by
                      ? ` · reviewer ${entry.reviewed_by.slice(0, 8)}`
                      : " · reviewer unknown"}
                  </span>
                  {entry.notes ? (
                    <span className="block text-muted">{entry.notes}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No verification history yet.
          </p>
        )}
      </div>
    </div>
  );
}
