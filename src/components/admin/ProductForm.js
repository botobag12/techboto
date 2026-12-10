"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";

/**
 * Product create/edit form (ARCHITECTURE.md §3: ProductForm).
 *
 * Category and product type are set once, at creation: the
 * product_type_id immutability guard and the composite
 * (product_type_id, category_id) foreign key (DATABASE_SCHEMA.md
 * §2.4) make the pair effectively fixed after creation, so on the
 * edit form they are shown as read-only text. Status and
 * verification status change only through their dedicated actions
 * on the edit page, never through this form.
 * @param {object} props
 * @param {object|null} props.product - The product row when editing,
 *   null when creating.
 * @param {object[]} props.categories
 * @param {object[]} props.brands
 * @param {object[]} props.productTypes - All types; filtered by
 *   category client-side.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create or update Server Action.
 * @param {string} props.submitLabel
 * @returns {import("react").ReactElement}
 */
export default function ProductForm({
  product,
  categories,
  brands,
  productTypes,
  action,
  submitLabel,
}) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const isCreate = !product;
  const [categoryId, setCategoryId] = useState(
    product?.category_id ?? categories[0]?.id ?? "",
  );
  const typesForCategory = productTypes.filter(
    (type) => type.category_id === categoryId,
  );
  const [productTypeId, setProductTypeId] = useState(
    product?.product_type_id ?? typesForCategory[0]?.id ?? "",
  );

  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";

  const category = categories.find((item) => item.id === product?.category_id);
  const productType = productTypes.find(
    (item) => item.id === product?.product_type_id,
  );
  const brand = brands.find((item) => item.id === product?.brand_id);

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
        <label htmlFor="name" className={labelClasses}>
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={200}
          defaultValue={product?.name ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="slug" className={labelClasses}>
          Slug
        </label>
        <input
          id="slug"
          name="slug"
          required={!!product}
          maxLength={200}
          pattern="[a-z0-9-]+"
          title="Lowercase letters, numbers and hyphens only."
          defaultValue={product?.slug ?? ""}
          placeholder={
            isCreate ? "Leave blank to generate from the name" : undefined
          }
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Lowercase letters, numbers and hyphens only. The public URL is
          /products/{product?.slug ?? "slug"}.
        </p>
      </div>

      <div>
        <label htmlFor="brand_id" className={labelClasses}>
          Brand
        </label>
        <select
          id="brand_id"
          name="brand_id"
          required
          defaultValue={product?.brand_id ?? ""}
          className={inputClasses}
        >
          <option value="" disabled>
            Choose a brand
          </option>
          {brands.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {isCreate ? (
        <>
          <div>
            <label htmlFor="category_id" className={labelClasses}>
              Category
            </label>
            <select
              id="category_id"
              name="category_id"
              required
              value={categoryId}
              onChange={(event) => {
                const nextCategoryId = event.target.value;
                setCategoryId(nextCategoryId);
                const firstType = productTypes.find(
                  (type) => type.category_id === nextCategoryId,
                );
                setProductTypeId(firstType?.id ?? "");
              }}
              className={inputClasses}
            >
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product_type_id" className={labelClasses}>
              Product type
            </label>
            <select
              id="product_type_id"
              name="product_type_id"
              required
              value={productTypeId}
              onChange={(event) => setProductTypeId(event.target.value)}
              className={inputClasses}
            >
              {typesForCategory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted">
              Category and product type cannot be changed after creation.
            </p>
          </div>
        </>
      ) : (
        <div className="rounded-md border border-line bg-surface px-3 py-2 text-sm text-muted">
          Category: {category?.name ?? "—"} · Product type:{" "}
          {productType?.name ?? "—"} · Brand: {brand?.name ?? "—"}
          <span className="block text-xs">
            Category and product type cannot be changed after creation.
          </span>
        </div>
      )}

      <div>
        <label htmlFor="model" className={labelClasses}>
          Model
        </label>
        <input
          id="model"
          name="model"
          required
          maxLength={200}
          defaultValue={product?.model ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="tagline" className={labelClasses}>
          Tagline
        </label>
        <input
          id="tagline"
          name="tagline"
          maxLength={200}
          defaultValue={product?.tagline ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="description" className={labelClasses}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={5000}
          defaultValue={product?.description ?? ""}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="release_date" className={labelClasses}>
          Release date
        </label>
        <input
          id="release_date"
          name="release_date"
          type="date"
          defaultValue={product?.release_date ?? ""}
          className={inputClasses}
        />
        <p className="mt-1 text-xs text-muted">
          Only when verified — leave blank otherwise.
        </p>
      </div>

      <div>
        <label htmlFor="price_position" className={labelClasses}>
          Price position (relative only — never an exact price)
        </label>
        <select
          id="price_position"
          name="price_position"
          defaultValue={product?.price_position ?? ""}
          className={inputClasses}
        >
          <option value="">Not set</option>
          <option value="cheaper">Cheaper</option>
          <option value="similar">Similar</option>
          <option value="more_expensive">More expensive</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      <div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
