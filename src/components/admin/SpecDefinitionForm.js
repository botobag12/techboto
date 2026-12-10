"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Specification-definition create/edit form (Phase 4, slice 2).
 *
 * Key, product type and data type are set once, at creation: they
 * identify the definition, and changing them later would orphan
 * stored values — on the edit form they are shown as read-only
 * text. Allowed values (enum) and the list element type may only
 * change while the definition is unused; the server refuses
 * otherwise, and the form says so. An enum with no allowed values
 * is representable (it rejects every value, the V24 state) — the
 * form warns when the list is empty rather than forbidding it.
 * @param {object} props
 * @param {object|null} props.definition - The definition row when
 *   editing, null when creating.
 * @param {object[]} props.productTypes
 * @param {number} props.usageCount - Stored values referencing the
 *   definition (edit mode only).
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function SpecDefinitionForm({
  definition,
  productTypes,
  usageCount = 0,
  action,
  submitLabel,
}) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !definition;
  const [dataType, setDataType] = useState(definition?.data_type ?? "text");
  const [productTypeId, setProductTypeId] = useState(
    definition?.product_type_id ?? productTypes[0]?.id ?? "",
  );

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";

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

      {isCreate ? (
        <div>
          <label htmlFor="product_type_id" className={labelClasses}>
            Product type
          </label>
          <select
            id="product_type_id"
            name="product_type_id"
            value={productTypeId}
            onChange={(event) => setProductTypeId(event.target.value)}
            required
            className={inputClasses}
          >
            {productTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Product type:{" "}
          <strong className="text-ink">
            {productTypes.find((type) => type.id === definition.product_type_id)?.name ??
              definition.product_type_id}
          </strong>
        </p>
      )}

      {isCreate ? (
        <div>
          <label htmlFor="key" className={labelClasses}>
            Key
          </label>
          <input
            id="key"
            name="key"
            required
            placeholder="sensor_size"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Machine key: lowercase letters, numbers and underscores, starting
            with a letter. Unique within the product type.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Key: <strong className="text-ink">{definition.key}</strong>
        </p>
      )}

      <div>
        <label htmlFor="label" className={labelClasses}>
          Label
        </label>
        <input
          id="label"
          name="label"
          required
          defaultValue={definition?.label ?? ""}
          placeholder="Sensor size"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="area" className={labelClasses}>
          Area
        </label>
        <input
          id="area"
          name="area"
          required
          defaultValue={definition?.area ?? ""}
          placeholder="Imaging"
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Grouping for spec tables, e.g. Imaging, Power, Connectivity.
        </p>
      </div>

      {isCreate ? (
        <div>
          <label htmlFor="data_type" className={labelClasses}>
            Data type
          </label>
          <select
            id="data_type"
            name="data_type"
            value={dataType}
            onChange={(event) => setDataType(event.target.value)}
            required
            className={inputClasses}
          >
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="boolean">Yes / No</option>
            <option value="enum">Enum (fixed set of values)</option>
            <option value="date">Date</option>
            <option value="list">List</option>
          </select>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Data type: <strong className="text-ink">{definition.data_type}</strong>
        </p>
      )}

      {dataType === "enum" ? (
        <div>
          <label htmlFor="enum_values" className={labelClasses}>
            Allowed values
          </label>
          <textarea
            id="enum_values"
            name="enum_values"
            rows={3}
            defaultValue={(definition?.enum_values ?? []).join(", ")}
            placeholder="Full-frame, APS-C, Micro Four Thirds"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Comma-separated. An empty list is allowed but rejects every
            value — only leave it empty deliberately.
            {usageCount > 0
              ? ` This definition is used by ${usageCount} stored value(s), so the allowed values cannot change.`
              : ""}
          </p>
        </div>
      ) : null}

      {dataType === "list" ? (
        <div>
          <label htmlFor="list_element_type" className={labelClasses}>
            List element type
          </label>
          <select
            id="list_element_type"
            name="list_element_type"
            defaultValue={definition?.list_element_type ?? ""}
            required
            className={inputClasses}
          >
            <option value="">Choose…</option>
            <option value="text">Text</option>
            <option value="number">Number</option>
          </select>
          {usageCount > 0 ? (
            <p className="mt-1 text-xs text-muted">
              This definition is used by {usageCount} stored value(s), so the
              element type cannot change.
            </p>
          ) : null}
        </div>
      ) : null}

      <div>
        <label htmlFor="unit" className={labelClasses}>
          Unit
        </label>
        <input
          id="unit"
          name="unit"
          defaultValue={definition?.unit ?? ""}
          placeholder="MP"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="help_text" className={labelClasses}>
          Help text
        </label>
        <textarea
          id="help_text"
          name="help_text"
          rows={2}
          defaultValue={definition?.help_text ?? ""}
          placeholder="Plain-language explanation, shown as a tooltip."
          className={inputClasses}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="display_order" className={labelClasses}>
            Display order
          </label>
          <input
            id="display_order"
            name="display_order"
            type="number"
            min="0"
            step="1"
            defaultValue={definition?.display_order ?? 0}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="difference_threshold_pct" className={labelClasses}>
            Difference threshold (%)
          </label>
          <input
            id="difference_threshold_pct"
            name="difference_threshold_pct"
            type="number"
            min="0"
            max="100"
            step="0.01"
            defaultValue={definition?.difference_threshold_pct ?? ""}
            placeholder="Leave blank for none"
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label htmlFor="higher_is_better" className={labelClasses}>
          Higher is better
        </label>
        <select
          id="higher_is_better"
          name="higher_is_better"
          defaultValue={
            definition?.higher_is_better === true
              ? "true"
              : definition?.higher_is_better === false
                ? "false"
                : ""
          }
          className={inputClasses}
        >
          <option value="">No direction</option>
          <option value="true">Yes — higher is better</option>
          <option value="false">No — lower is better</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="is_comparable"
          defaultChecked={definition?.is_comparable ?? true}
        />
        Comparable (included in difference calculations)
      </label>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          name="is_key_spec"
          defaultChecked={definition?.is_key_spec ?? false}
        />
        Key spec (shown on cards and in the biggest-differences shortlist)
      </label>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
