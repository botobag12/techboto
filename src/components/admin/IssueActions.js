"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Resolve / dismiss / investigate controls for a reported issue
 * (Phase 4, slice 2).
 *
 * Resolved and rejected are terminal — the server refuses any
 * change from them, and the form is not rendered for them.
 * Resolution needs a note so the decision is recorded.
 * @param {object} props
 * @param {object} props.issue
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   setIssueStatus Server Action.
 * @returns {import("react").ReactElement}
 */
export default function IssueActions({ issue, action }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const [status, setStatus] = useState("resolved");

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none";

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
        <label htmlFor="status" className="mb-1 block text-sm font-medium text-ink">
          New status
        </label>
        <select
          id="status"
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={inputClasses}
        >
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
          <option value="investigating">Investigating</option>
        </select>
        <p className="mt-1 text-xs text-muted">
          Resolved and rejected are final — an issue cannot be reopened
          from the admin.
        </p>
      </div>

      <div>
        <label htmlFor="note" className="mb-1 block text-sm font-medium text-ink">
          Resolution note
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          required={status === "resolved" || status === "rejected"}
          placeholder="What was checked, and what was done about it."
          className={inputClasses}
        />
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save status"}
      </Button>
    </form>
  );
}
