"use client";

import { useActionState } from "react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import EmptyState from "@/components/ui/EmptyState";

/**
 * Price record editor for one product (DATABASE_SCHEMA.md §2.13).
 *
 * Admin-only: exact prices live in price_records and are never
 * shown on any public surface — the public site shows only the
 * relative price_position badge, which the admin sets on the
 * product form. Records are deactivated, never deleted, so the
 * history of collected prices is kept.
 * @param {object} props
 * @param {string} props.productId
 * @param {object[]} props.prices - The product's price_records rows,
 *   newest first.
 * @param {(state: object, formData: FormData) => Promise<object>} props.addAction
 * @param {(state: object, formData: FormData) => Promise<object>} props.deactivateAction
 * @returns {import("react").ReactElement}
 */
export default function PriceEditor({
  productId,
  prices,
  addAction,
  deactivateAction,
}) {
  const [addState, addFormAction, addPending] = useActionState(addAction, {
    ok: false,
  });
  const [deactivateState, deactivateFormAction, deactivatePending] =
    useActionState(deactivateAction, { ok: false });
  const inputClasses =
    "w-full rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none";
  const labelClasses = "mb-1 block text-sm font-medium text-ink";
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        Admin only — exact prices are never shown publicly. The public
        site shows only the relative price position set on the product.
      </p>
      {prices.length === 0 ? (
        <EmptyState
          title="No price records yet"
          description="Add a price record from a permitted source when one is available."
        />
      ) : (
        <Table
          caption="Price records for this product"
          headers={["Merchant", "Price", "Collected", "Source", "Status", ""]}
          rows={prices.map((price) => [
            price.merchant_url ? (
              <a
                key="merchant"
                href={price.merchant_url}
                target="_blank"
                rel="noreferrer"
                className="text-brand hover:underline"
              >
                {price.merchant_name}
              </a>
            ) : (
              price.merchant_name
            ),
            `${price.price} ${price.currency}`,
            price.collected_at,
            price.source_type,
            <Badge key="status" tone={price.is_active ? "navy" : "neutral"}>
              {price.is_active ? "Active" : "Inactive"}
            </Badge>,
            price.is_active ? (
              <form key="deactivate" action={deactivateFormAction}>
                <input type="hidden" name="price_id" value={price.id} />
                <button
                  type="submit"
                  disabled={deactivatePending}
                  className="text-sm text-muted underline hover:text-brand disabled:opacity-50"
                >
                  Deactivate
                </button>
              </form>
            ) : (
              "—"
            ),
          ])}
        />
      )}
      {deactivateState?.error ? (
        <p role="alert" className="mt-3 rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
          {deactivateState.error}
        </p>
      ) : null}

      <form action={addFormAction} className="mt-5 space-y-4 rounded-lg border border-line bg-surface p-4">
        <h4 className="text-sm font-semibold text-ink">Add a price record</h4>
        {addState?.error ? (
          <p role="alert" className="rounded-md border border-red bg-status-incompatibleSoft px-3 py-2 text-sm text-status-incompatible">
            {addState.error}
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`price-merchant-${productId}`} className={labelClasses}>
              Merchant
            </label>
            <input
              id={`price-merchant-${productId}`}
              name="merchant_name"
              required
              maxLength={200}
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-url-${productId}`} className={labelClasses}>
              Merchant URL (https)
            </label>
            <input
              id={`price-url-${productId}`}
              name="merchant_url"
              type="url"
              maxLength={2000}
              placeholder="https://…"
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-amount-${productId}`} className={labelClasses}>
              Price
            </label>
            <input
              id={`price-amount-${productId}`}
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              required
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-currency-${productId}`} className={labelClasses}>
              Currency (ISO code)
            </label>
            <input
              id={`price-currency-${productId}`}
              name="currency"
              required
              maxLength={3}
              defaultValue="USD"
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-collected-${productId}`} className={labelClasses}>
              Collected date
            </label>
            <input
              id={`price-collected-${productId}`}
              name="collected_at"
              type="date"
              required
              defaultValue={today}
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-source-${productId}`} className={labelClasses}>
              Source type
            </label>
            <select id={`price-source-${productId}`} name="source_type" required className={inputClasses}>
              <option value="manual_entry">Manual entry</option>
              <option value="authorised_api">Authorised API</option>
              <option value="affiliate_feed">Affiliate feed</option>
            </select>
          </div>
          <div>
            <label htmlFor={`price-permission-${productId}`} className={labelClasses}>
              Permission reference
            </label>
            <input
              id={`price-permission-${productId}`}
              name="permission_reference"
              maxLength={500}
              className={inputClasses}
            />
          </div>
          <div>
            <label htmlFor={`price-affiliate-${productId}`} className={labelClasses}>
              Affiliate link (only with permission)
            </label>
            <input
              id={`price-affiliate-${productId}`}
              name="affiliate_link"
              type="url"
              maxLength={2000}
              placeholder="https://…"
              className={inputClasses}
            />
          </div>
        </div>
        <Button type="submit" size="sm" disabled={addPending}>
          {addPending ? "Adding…" : "Add price record"}
        </Button>
      </form>
    </div>
  );
}
