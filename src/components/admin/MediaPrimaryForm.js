"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

/**
 * Primary-image controls for one media row (Phase 4, slice 2).
 *
 * Setting a primary image updates the row's is_primary, clears
 * its siblings, and points products.primary_media_id at it (the
 * publish gate reads that column). Clearing does the reverse.
 * @param {object} props
 * @param {string} props.productId
 * @param {string} props.mediaId
 * @param {boolean} props.isPrimary
 * @param {(state: object, formData: FormData) => Promise<object>} props.setPrimaryAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.clearPrimaryAction
 * @returns {import("react").ReactElement}
 */
export default function MediaPrimaryForm({
  productId,
  mediaId,
  isPrimary,
  setPrimaryAction,
  clearPrimaryAction,
}) {
  const [setState, setFormAction, setPending] = useActionState(
    setPrimaryAction,
    { ok: false },
  );
  const [clearState, clearFormAction, clearPending] = useActionState(
    clearPrimaryAction,
    { ok: false },
  );
  const error = setState?.error ?? clearState?.error;
  const saved = setState?.ok || clearState?.ok;

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <h3 className="text-base font-semibold text-ink">Primary image</h3>
      {error ? (
        <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="mt-3 text-sm text-ink">Saved.</p>
      ) : null}
      {isPrimary ? (
        <form action={clearFormAction} className="mt-3">
          <p className="text-sm text-muted">
            This is the product&apos;s primary image — the one the publish
            gate checks for a confirmed commercial licence.
          </p>
          <div className="mt-3">
            <Button type="submit" disabled={clearPending} variant="secondary">
              {clearPending ? "Clearing…" : "Clear primary image"}
            </Button>
          </div>
        </form>
      ) : (
        <form action={setFormAction} className="mt-3">
          <p className="text-sm text-muted">
            Make this the product&apos;s primary image. Its siblings stop
            being primary, and the product points at this image.
          </p>
          <div className="mt-3">
            <Button type="submit" disabled={setPending}>
              {setPending ? "Setting…" : "Set as primary image"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
