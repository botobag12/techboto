"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Product-type create/edit form (Phase 4, slice 3).
 *
 * The owning category and the slug are set once, at creation:
 * the slug is part of the comparison segment lock and the
 * category is fixed by the composite foreign key from products —
 * on the edit form both are shown as read-only text.
 * @param {object} props
 * @param {object|null} props.productType - The product-type row
 *   when editing, null when creating.
 * @param {object[]} props.categories
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function ProductTypeForm({
  productType,
  categories,
  action,
  submitLabel,
}) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !productType;
  const [categoryId, setCategoryId] = useState(
    productType?.category_id ?? categories[0]?.id ?? "",
  );

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";
  const categoryName =
    categories.find((c) => c.id === productType?.category_id)?.name ?? "—";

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
          <label htmlFor="product-type-category" className={labelClasses}>
            Category
          </label>
          <select
            id="product-type-category"
            name="category_id"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            required
            className={inputClasses}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Category: <strong className="text-ink">{categoryName}</strong> —
          set at creation and never changed.
        </p>
      )}

      <div>
        <label htmlFor="product-type-name" className={labelClasses}>
          Name
        </label>
        <input
          id="product-type-name"
          name="name"
          type="text"
          required
          maxLength={200}
          defaultValue={productType?.name ?? ""}
          className={inputClasses}
        />
      </div>

      {isCreate ? (
        <div>
          <label htmlFor="product-type-slug" className={labelClasses}>
            Slug
          </label>
          <input
            id="product-type-slug"
            name="slug"
            type="text"
            required
            maxLength={200}
            placeholder="mirrorless-camera"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Lowercase letters, numbers and hyphens only. Unique within
            the category, and cannot change later.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Slug: <strong className="text-ink">{productType.slug}</strong> —
          set at creation and never changed.
        </p>
      )}

      <div>
        <label htmlFor="product-type-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="product-type-description"
          name="description"
          rows={3}
          defaultValue={productType?.description ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="product-type-segment" className={labelClasses}>
          Segment
        </label>
        <input
          id="product-type-segment"
          name="segment"
          type="text"
          maxLength={200}
          placeholder="Entry-level"
          defaultValue={productType?.segment ?? ""}
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Optional segment label used by the comparison same-class rule.
        </p>
      </div>

      <div>
        <label htmlFor="product-type-sort-order" className={labelClasses}>
          Sort order
        </label>
        <input
          id="product-type-sort-order"
          name="sort_order"
          type="number"
          min={0}
          max={10000}
          step={1}
          defaultValue={productType?.sort_order ?? 0}
          className={inputClasses}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="product-type-is-active"
          name="is_active"
          type="checkbox"
          defaultChecked={productType?.is_active ?? true}
          className="h-4 w-4"
        />
        <label htmlFor="product-type-is-active" className="text-sm text-ink">
          Active — shown in public navigation
        </label>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
