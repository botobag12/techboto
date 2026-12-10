"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";

/**
 * Brand create/edit form (Phase 4, slice 3).
 *
 * The slug is the public URL key (/brands/[slug]) and is set once,
 * at creation — on the edit form it is shown as read-only text.
 * The logo is not edited here: brand logos are media rows managed
 * on the Media page, so brands.logo_media_id is left alone.
 * @param {object} props
 * @param {object|null} props.brand - The brand row when editing,
 *   null when creating.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function BrandForm({ brand, action, submitLabel }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !brand;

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
        <label htmlFor="brand-name" className={labelClasses}>
          Name
        </label>
        <input
          id="brand-name"
          name="name"
          type="text"
          required
          maxLength={200}
          defaultValue={brand?.name ?? ""}
          className={inputClasses}
        />
      </div>

      {isCreate ? (
        <div>
          <label htmlFor="brand-slug" className={labelClasses}>
            Slug
          </label>
          <input
            id="brand-slug"
            name="slug"
            type="text"
            required
            maxLength={200}
            placeholder="logitech"
            className={inputClasses}
          />
          <p className="mt-1 text-xs text-muted">
            Lowercase letters, numbers and hyphens only. This is the
            public URL and cannot change later.
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">
          Slug: <strong className="text-ink">{brand.slug}</strong> — the
          public URL key, set at creation and never changed.
        </p>
      )}

      <div>
        <label htmlFor="brand-description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="brand-description"
          name="description"
          rows={3}
          defaultValue={brand?.description ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="brand-website" className={labelClasses}>
          Website URL
        </label>
        <input
          id="brand-website"
          name="website_url"
          type="url"
          maxLength={500}
          placeholder="https://www.example.com"
          defaultValue={brand?.website_url ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="brand-country" className={labelClasses}>
          Country of origin
        </label>
        <input
          id="brand-country"
          name="country_of_origin"
          type="text"
          maxLength={2}
          placeholder="US"
          defaultValue={brand?.country_of_origin ?? ""}
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Two-letter ISO country code, e.g. US, JP, DE.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="brand-is-active"
          name="is_active"
          type="checkbox"
          defaultChecked={brand?.is_active ?? true}
          className="h-4 w-4"
        />
        <label htmlFor="brand-is-active" className="text-sm text-ink">
          Active — shown in public navigation
        </label>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
