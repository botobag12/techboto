"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import DeleteForm from "@/components/admin/DeleteForm";

/**
 * Lifecycle actions for one rule version (Phase 4, slice 2).
 *
 * What is offered depends on status: a draft may be activated or
 * deleted; an active version may be retired; any non-retired
 * version may spawn a new draft version. Activation retires the
 * previously active version of the same feature first (the
 * partial unique index allows exactly one active version).
 * @param {object} props
 * @param {object} props.rule
 * @param {(state: object, formData: FormData) => Promise<object>} props.newVersionAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.activateAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.retireAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.deleteAction
 * @returns {import("react").ReactElement}
 */
export default function RuleActions({
  rule,
  newVersionAction,
  activateAction,
  retireAction,
  deleteAction,
}) {
  const [newState, newFormAction, newPending] = useActionState(
    newVersionAction,
    { ok: false },
  );
  const [activateState, activateFormAction, activatePending] = useActionState(
    activateAction,
    { ok: false },
  );
  const [retireState, retireFormAction, retirePending] = useActionState(
    retireAction,
    { ok: false },
  );
  const error =
    newState?.error ?? activateState?.error ?? retireState?.error;
  const saved = newState?.ok || activateState?.ok || retireState?.ok;

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <h3 className="text-base font-semibold text-ink">Version actions</h3>
      {error ? (
        <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="mt-3 text-sm text-ink">Saved.</p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-3">
        {rule.status !== "retired" ? (
          <form action={newFormAction}>
            <Button type="submit" disabled={newPending} variant="secondary">
              {newPending ? "Creating…" : "Create new version"}
            </Button>
          </form>
        ) : null}
        {rule.status === "draft" ? (
          <form action={activateFormAction}>
            <Button type="submit" disabled={activatePending}>
              {activatePending ? "Activating…" : "Activate this version"}
            </Button>
          </form>
        ) : null}
        {rule.status === "active" ? (
          <form action={retireFormAction}>
            <Button type="submit" disabled={retirePending} variant="secondary">
              {retirePending ? "Retiring…" : "Retire this version"}
            </Button>
          </form>
        ) : null}
        {rule.status === "draft" ? (
          <DeleteForm
            action={deleteAction}
            label="Delete this draft"
            confirmLabel="Delete this draft"
          />
        ) : null}
      </div>
      {rule.status === "draft" ? (
        <p className="mt-3 text-sm text-muted">
          Activating this draft retires the currently active version of the
          same feature.
        </p>
      ) : null}
    </div>
  );
}
