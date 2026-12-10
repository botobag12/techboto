"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import { formatSpecValue } from "@/lib/products/spec-values";

/**
 * Specification editor for one product.
 *
 * One small form per definition of the product's type, each posting
 * its own value to the upsert action. Values are parsed and
 * validated server-side against the definition with the same Zod
 * contract the database trigger mirrors (DATABASE_SCHEMA.md §8), so
 * a bad value is refused with a readable message instead of a
 * database error. List values are entered comma-separated.
 * @param {object} props
 * @param {string} props.productId
 * @param {object[]} props.definitions - The product type's
 *   specification_definitions, in display order.
 * @param {object[]} props.specs - The stored product_specifications
 *   rows for this product.
 * @param {(state: object, formData: FormData) => Promise<object>} props.upsertAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.deleteAction
 * @returns {import("react").ReactElement}
 */
export default function SpecEditor({
  productId,
  definitions,
  specs,
  upsertAction,
  deleteAction,
}) {
  const [upsertState, upsertFormAction, upsertPending] = useActionState(
    upsertAction,
    { ok: false },
  );
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteAction,
    { ok: false },
  );
  const byDefinitionId = new Map(
    specs.map((spec) => [spec.spec_definition_id, spec]),
  );

  /**
   * The raw stored value, as the input's default value (the display
   * override is not edited here — it is set when the value is
   * entered from a verified source).
   * @param {object} definition
   * @param {object|undefined} row
   * @returns {string}
   */
  function rawInputValue(definition, row) {
    if (!row) return "";
    if (definition.data_type === "list") {
      return Array.isArray(row.value_json) ? row.value_json.join(", ") : "";
    }
    if (definition.data_type === "number") {
      return row.value_number === null || row.value_number === undefined
        ? ""
        : String(row.value_number);
    }
    if (definition.data_type === "boolean") {
      return row.value_boolean === null || row.value_boolean === undefined
        ? ""
        : String(row.value_boolean);
    }
    return row.value_text ?? "";
  }

  /**
   * The input control for one definition's data type.
   * @param {object} definition
   * @param {string} defaultValue
   * @returns {import("react").ReactElement}
   */
  function valueInput(definition, defaultValue) {
    const classes =
      "w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none";
    if (definition.data_type === "boolean") {
      return (
        <select name="value" defaultValue={defaultValue} className={classes}>
          <option value="">Not set</option>
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      );
    }
    if (definition.data_type === "enum") {
      return (
        <select name="value" defaultValue={defaultValue} className={classes}>
          <option value="">Not set</option>
          {(definition.enum_values ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }
    if (definition.data_type === "date") {
      return (
        <input name="value" type="date" defaultValue={defaultValue} className={classes} />
      );
    }
    if (definition.data_type === "number") {
      return (
        <input
          name="value"
          type="number"
          step="any"
          defaultValue={defaultValue}
          className={classes}
        />
      );
    }
    return (
      <input
        name="value"
        type="text"
        defaultValue={defaultValue}
        placeholder={
          definition.data_type === "list" ? "Comma-separated values" : undefined
        }
        className={classes}
      />
    );
  }

  return (
    <div>
      {upsertState?.error ? (
        <p role="alert" className="mb-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {upsertState.error}
        </p>
      ) : null}
      {deleteState?.error ? (
        <p role="alert" className="mb-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {deleteState.error}
        </p>
      ) : null}
      {definitions.length === 0 ? (
        <p className="text-sm text-muted">
          This product type has no specification definitions yet.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {definitions.map((definition) => {
            const row = byDefinitionId.get(definition.id);
            const stored = formatSpecValue(definition, row);
            return (
              <li key={definition.id} className="py-3">
                <form action={upsertFormAction} className="flex flex-wrap items-start gap-3">
                  <input
                    type="hidden"
                    name="spec_definition_id"
                    value={definition.id}
                  />
                  <div className="w-56 min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {definition.label}
                      {definition.unit ? ` (${definition.unit})` : ""}
                    </p>
                    <p className="text-xs text-muted">
                      {definition.area} · {definition.data_type}
                      {row?.is_verified ? " · verified" : ""}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Stored: {stored ?? "Not specified"}
                    </p>
                  </div>
                  <div className="min-w-48 flex-1">
                    {valueInput(definition, rawInputValue(definition, row))}
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={upsertPending}>
                      {upsertPending ? "Saving…" : "Save"}
                    </Button>
                  </div>
                </form>
                {row ? (
                  <form action={deleteFormAction} className="mt-1 pl-0">
                    <input type="hidden" name="spec_id" value={row.id} />
                    <button
                      type="submit"
                      disabled={deletePending}
                      className="text-xs text-muted underline hover:text-brand disabled:opacity-50"
                    >
                      Remove stored value
                    </button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
