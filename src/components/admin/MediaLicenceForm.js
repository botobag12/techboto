"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

/**
 * Edit a media row's licence and descriptive fields (Phase 4,
 * slice 2). Product, brand, category, media type and storage path
 * are immutable — the storage path is the file's identity. A
 * commercial-use claim needs licence evidence; clearing evidence
 * while commercial use is confirmed is refused by the server.
 * Saving records who last verified the licence (reviewed_by).
 * @param {object} props
 * @param {object} props.media - The product_media row.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   update Server Action.
 * @returns {import("react").ReactElement}
 */
export default function MediaLicenceForm({ media, action }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";
  const dateValue = (value) =>
    value ? new Date(value).toISOString().slice(0, 10) : "";

  return (
    <form action={formAction} className="max-w-2xl space-y-5">
      {state?.error ? (
        <p role="alert" className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {state.error}
        </p>
      ) : null}
      {state?.ok ? (
        <p role="status" className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink">
          Saved.
        </p>
      ) : null}

      <div>
        <label htmlFor="alt_text" className={labelClasses}>
          Alt text
        </label>
        <input
          id="alt_text"
          name="alt_text"
          required
          defaultValue={media.alt_text ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="caption" className={labelClasses}>
          Caption
        </label>
        <input
          id="caption"
          name="caption"
          defaultValue={media.caption ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="source_name" className={labelClasses}>
          Source
        </label>
        <input
          id="source_name"
          name="source_name"
          required
          defaultValue={media.source_name ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="creator" className={labelClasses}>
          Creator
        </label>
        <input
          id="creator"
          name="creator"
          defaultValue={media.creator ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="licence" className={labelClasses}>
          Licence
        </label>
        <input
          id="licence"
          name="licence"
          required
          defaultValue={media.licence ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="commercial_use_allowed" className={labelClasses}>
          Commercial use allowed
        </label>
        <select
          id="commercial_use_allowed"
          name="commercial_use_allowed"
          defaultValue={
            media.commercial_use_allowed === true
              ? "true"
              : media.commercial_use_allowed === false
                ? "false"
                : ""
          }
          className={inputClasses}
        >
          <option value="">Unknown — not confirmed</option>
          <option value="true">Yes, confirmed</option>
          <option value="false">No, not allowed</option>
        </select>
        <p className="mt-1 text-xs text-muted">
          &ldquo;Yes&rdquo; needs licence evidence below — an evidence URL or
          a permission reference.
        </p>
      </div>

      <div>
        <label htmlFor="licence_evidence_url" className={labelClasses}>
          Licence evidence URL
        </label>
        <input
          id="licence_evidence_url"
          name="licence_evidence_url"
          type="url"
          defaultValue={media.licence_evidence_url ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="permission_reference" className={labelClasses}>
          Permission reference
        </label>
        <input
          id="permission_reference"
          name="permission_reference"
          defaultValue={media.permission_reference ?? ""}
          className={inputClasses}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="licence_verified_at" className={labelClasses}>
            Licence verified
          </label>
          <input
            id="licence_verified_at"
            name="licence_verified_at"
            type="date"
            defaultValue={dateValue(media.licence_verified_at)}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="licence_expires_at" className={labelClasses}>
            Licence expires
          </label>
          <input
            id="licence_expires_at"
            name="licence_expires_at"
            type="date"
            defaultValue={dateValue(media.licence_expires_at)}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="review_due_at" className={labelClasses}>
            Review due
          </label>
          <input
            id="review_due_at"
            name="review_due_at"
            type="date"
            defaultValue={dateValue(media.review_due_at)}
            className={inputClasses}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="attribution_required"
          defaultChecked={media.attribution_required ?? false}
        />
        Attribution required
      </label>

      <div>
        <label htmlFor="attribution_text" className={labelClasses}>
          Attribution text
        </label>
        <input
          id="attribution_text"
          name="attribution_text"
          defaultValue={media.attribution_text ?? ""}
          className={inputClasses}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="is_ai_generated"
          defaultChecked={media.is_ai_generated ?? false}
        />
        AI-generated illustration (never a product photograph)
      </label>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save media"}
      </Button>
    </form>
  );
}
