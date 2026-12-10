"use client";

import { useActionState, useState } from "react";
import Button from "@/components/ui/Button";
import MediaUploadForm from "@/components/admin/MediaUploadForm";

/**
 * Register a media row (Phase 4, slice 2).
 *
 * A row may be registered with a storage path (after an upload)
 * or with only an original URL while the upload is arranged. A
 * commercial-use claim needs licence evidence — an evidence URL
 * or a permission reference — or the server refuses. Unknown
 * commercial use is never treated as yes.
 * @param {object} props
 * @param {object[]} props.products - Products for the picker.
 * @param {string} [props.defaultProductId] - Pre-selected product.
 * @param {(state: object, formData: FormData) => Promise<object>} props.action - The
 *   create Server Action.
 * @returns {import("react").ReactElement}
 */
export default function MediaForm({ products, defaultProductId = "", action }) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });
  const [productId, setProductId] = useState(defaultProductId);
  const [storagePath, setStoragePath] = useState("");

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

      <div>
        <label htmlFor="product_id" className={labelClasses}>
          Product
        </label>
        <select
          id="product_id"
          name="product_id"
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          className={inputClasses}
        >
          <option value="">No product (brand / category image)</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="media_type" className={labelClasses}>
          Media type
        </label>
        <select id="media_type" name="media_type" required className={inputClasses}>
          <option value="product_photo">Product photo</option>
          <option value="lifestyle">Lifestyle</option>
          <option value="logo">Logo</option>
          <option value="diagram">Diagram</option>
          <option value="editorial">Editorial</option>
        </select>
      </div>

      <div>
        <label htmlFor="alt_text" className={labelClasses}>
          Alt text
        </label>
        <input
          id="alt_text"
          name="alt_text"
          required
          placeholder="Descriptive alt text for the image"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="caption" className={labelClasses}>
          Caption
        </label>
        <input
          id="caption"
          name="caption"
          placeholder="Caption shown with the image"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="storage_path" className={labelClasses}>
          Storage path
        </label>
        <input
          id="storage_path"
          name="storage_path"
          value={storagePath}
          onChange={(event) => setStoragePath(event.target.value)}
          placeholder="products/<slug>/main.webp — filled in by an upload"
          className={inputClasses}
        />
      </div>

      <MediaUploadForm productId={productId} onUploaded={setStoragePath} />

      <div>
        <label htmlFor="original_url" className={labelClasses}>
          Original URL
        </label>
        <input
          id="original_url"
          name="original_url"
          type="url"
          placeholder="https://… where the file came from"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="source_name" className={labelClasses}>
          Source
        </label>
        <input
          id="source_name"
          name="source_name"
          required
          placeholder="Canon media resources"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="creator" className={labelClasses}>
          Creator
        </label>
        <input
          id="creator"
          name="creator"
          placeholder="Photographer or creator, where known"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="licence" className={labelClasses}>
          Licence
        </label>
        <input
          id="licence"
          name="licence"
          required
          placeholder="Manufacturer media use"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="commercial_use_allowed" className={labelClasses}>
          Commercial use allowed
        </label>
        <select
          id="commercial_use_allowed"
          name="commercial_use_allowed"
          defaultValue=""
          className={inputClasses}
        >
          <option value="">Unknown — not confirmed</option>
          <option value="true">Yes, confirmed</option>
          <option value="false">No, not allowed</option>
        </select>
        <p className="mt-1 text-xs text-muted">
          &ldquo;Yes&rdquo; needs licence evidence below — an evidence URL or
          a permission reference.
        </p>
      </div>

      <div>
        <label htmlFor="licence_evidence_url" className={labelClasses}>
          Licence evidence URL
        </label>
        <input
          id="licence_evidence_url"
          name="licence_evidence_url"
          type="url"
          placeholder="https://… licence terms or press-kit terms"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="permission_reference" className={labelClasses}>
          Permission reference
        </label>
        <input
          id="permission_reference"
          name="permission_reference"
          placeholder="e.g. Canon press-kit permission, email 2026-11-20, ref CPK-4417"
          className={inputClasses}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="licence_verified_at" className={labelClasses}>
            Licence verified
          </label>
          <input
            id="licence_verified_at"
            name="licence_verified_at"
            type="date"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="licence_expires_at" className={labelClasses}>
            Licence expires
          </label>
          <input
            id="licence_expires_at"
            name="licence_expires_at"
            type="date"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="review_due_at" className={labelClasses}>
            Review due
          </label>
          <input
            id="review_due_at"
            name="review_due_at"
            type="date"
            className={inputClasses}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" name="attribution_required" />
        Attribution required
      </label>

      <div>
        <label htmlFor="attribution_text" className={labelClasses}>
          Attribution text
        </label>
        <input
          id="attribution_text"
          name="attribution_text"
          placeholder="Exact attribution string, when required"
          className={inputClasses}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" name="is_ai_generated" />
        AI-generated illustration (never a product photograph)
      </label>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Register media"}
      </Button>
    </form>
  );
}
