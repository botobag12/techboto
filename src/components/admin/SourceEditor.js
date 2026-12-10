"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Table from "@/components/ui/Table";
import EmptyState from "@/components/ui/EmptyState";

/**
 * Source editor for one product (DATABASE_SCHEMA.md §2.7).
 *
 * Every fact on a product traces to a source, and publication
 * requires at least one source row — so the add form is part of the
 * product edit page, not a later slice.
 * @param {object} props
 * @param {string} props.productId
 * @param {object[]} props.sources - The product's product_sources
 *   rows, oldest first.
 * @param {(state: object, formData: FormData) => Promise<object>} props.addAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.deleteAction
 * @returns {import("react").ReactElement}
 */
export default function SourceEditor({
  productId,
  sources,
  addAction,
  deleteAction,
}) {
  const [addState, addFormAction, addPending] = useActionState(addAction, {
    ok: false,
  });
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteAction,
    { ok: false },
  );
  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";

  return (
    <div>
      {sources.length === 0 ? (
        <EmptyState
          title="No sources yet"
          description="Add at least one source before this product can be published — every fact traces to a source."
        />
      ) : (
        <Table
          caption="Sources for this product"
          headers={["Title", "Type", "Publisher", "Checked", ""]}
          rows={sources.map((source) => [
            source.url ? (
              <a
                key="title"
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="text-brand hover:underline"
              >
                {source.title}
              </a>
            ) : (
              source.title
            ),
            source.source_type,
            source.publisher ?? "—",
            source.accessed_at ?? "—",
            <form key="delete" action={deleteFormAction}>
              <input type="hidden" name="source_id" value={source.id} />
              <button
                type="submit"
                disabled={deletePending}
                className="text-sm text-muted underline hover:text-brand disabled:opacity-50"
              >
                Delete
              </button>
            </form>,
          ])}
        />
      )}
      {deleteState?.error ? (
        <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {deleteState.error}
        </p>
      ) : null}

      <form action={addFormAction} className="mt-5 space-y-4 rounded-lg border border-line bg-surface p-4">
        <h4 className="text-sm font-semibold text-ink">Add a source</h4>
        {addState?.error ? (
          <p role="alert" className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
            {addState.error}
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`source-type-${productId}`} className={labelClasses}>
              Source type
            </label>
            <select id={`source-type-${productId}`} name="source_type" required className={inputClasses}>
              <option value="manufacturer_website">Manufacturer website</option>
              <option value="manufacturer_spec_sheet">Manufacturer spec sheet</option>
              <option value="manual">Manual</option>
              <option value="press_release">Press release</option>
              <option value="licensed_provider">Licensed provider</option>
              <option value="own_measurement">Own measurement</option>
            </select>
          </div>
          <div>
            <label htmlFor={`source-title-${productId}`} className={labelClasses}>
              Title
            </label>
            <input
              id={`source-title-${productId}`}
              name="title"
              required
              maxLength={500}
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`source-url-${productId}`} className={labelClasses}>
              URL (https)
            </label>
            <input
              id={`source-url-${productId}`}
              name="url"
              type="url"
              maxLength={2000}
              placeholder="https://…"
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`source-publisher-${productId}`} className={labelClasses}>
              Publisher
            </label>
            <input
              id={`source-publisher-${productId}`}
              name="publisher"
              maxLength={200}
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`source-accessed-${productId}`} className={labelClasses}>
              Date checked
            </label>
            <input
              id={`source-accessed-${productId}`}
              name="accessed_at"
              type="date"
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`source-notes-${productId}`} className={labelClasses}>
              Notes
            </label>
            <input
              id={`source-notes-${productId}`}
              name="notes"
              maxLength={2000}
              className={inputClasses}
            />
          </div>
        </div>
        <Button type="submit" size="sm" disabled={addPending}>
          {addPending ? "Adding…" : "Add source"}
        </Button>
      </form>
    </div>
  );
}
