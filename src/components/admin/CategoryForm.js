"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

/**
 * Category create/edit form (Phase 4, slice 3).
 *
 * The slug is the public URL key (/categories/[slug]) and is set
 * once, at creation — on the edit form it is shown as read-only
 * text. The image is not edited here: category thumbnails are
 * files under public/images/categories (design work), not media
 * rows, so categories.image_id is left alone.
 * @param {object} props
 * @param {object|null} props.category - The category row when
 *   editing, null when creating.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function CategoryForm({ category, action, submitLabel }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !category;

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

      <div>
        <label htmlFor="category-name" className={labelClasses}>
          Name
        </label>
        <input
          id="category-name"
          name="name"
          type="text"
          required
          maxLength={200}
          defaultValue={category?.name ?? ""}
          className={inputClasses}
        />
      </div>

      {isCreate ? (
        <div>
          <label htmlFor="category-slug" className={labelClasses}>
            Slug
          </label>
          <input
            id="category-slug"
            name="slug"
            type="text"
            required
            maxLength={200}
            placeholder="photography"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Lowercase letters, numbers and hyphens only. This is the
            public URL and cannot change later.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Slug: <strong className="text-ink">{category.slug}</strong> —
          the public URL key, set at creation and never changed.
        </p>
      )}

      <div>
        <label htmlFor="category-short-name" className={labelClasses}>
          Short name
        </label>
        <input
          id="category-short-name"
          name="short_name"
          type="text"
          maxLength={100}
          defaultValue={category?.short_name ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="category-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="category-description"
          name="description"
          rows={3}
          defaultValue={category?.description ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="category-icon" className={labelClasses}>
          Icon key
        </label>
        <input
          id="category-icon"
          name="icon_key"
          type="text"
          maxLength={100}
          placeholder="camera"
          defaultValue={category?.icon_key ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="category-sort-order" className={labelClasses}>
          Sort order
        </label>
        <input
          id="category-sort-order"
          name="sort_order"
          type="number"
          min={0}
          max={10000}
          step={1}
          defaultValue={category?.sort_order ?? 0}
          className={inputClasses}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="category-is-active"
          name="is_active"
          type="checkbox"
          defaultChecked={category?.is_active ?? true}
          className="h-4 w-4"
        />
        <label htmlFor="category-is-active" className="text-sm text-ink">
          Active — shown in public navigation
        </label>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
