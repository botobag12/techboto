"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Two-step delete control for admin detail pages.
 *
 * The first click arms the delete (the button changes to a confirm
 * label); the second submits the Server Action. The server refuses
 * when the row cannot be deleted (e.g. still in use) and the error
 * is shown here.
 * @param {object} props
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   delete Server Action.
 * @param {string} props.label - The initial button label.
 * @param {string} props.confirmLabel - The arming button label.
 * @returns {import("react").ReactElement}
 */
export default function DeleteForm({ action, label, confirmLabel }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const [armed, setArmed] = useState(false);

  return (
    <form action={formAction}>
      {state?.error ? (
        <p role="alert" className="mb-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {state.error}
        </p>
      ) : null}
      {armed ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isPending} variant="danger">
            {isPending ? "Deleting…" : "Yes, delete it"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setArmed(false)}
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setArmed(true)}
        >
          {confirmLabel}
        </Button>
      )}
      <p className="mt-2 text-xs text-muted">{label}</p>
    </form>
  );
}
