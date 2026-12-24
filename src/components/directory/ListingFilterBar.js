import Link from "next/link";
import {
  AVAILABILITY_FILTERS,
  ECOSYSTEM_FILTERS,
  PRICE_FILTERS,
  PROTOCOL_FILTERS,
  SORT_OPTIONS,
  TIER_FILTERS,
  activeFilterCount,
} from "@/lib/directory/listing-filters";

function FilterSelect({ label, name, value, options }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
      {label}
      <select
        name={name}
        defaultValue={value ?? ""}
        className="w-full rounded-md border border-line bg-white px-2 py-2 text-sm text-ink"
      >
        <option value="">All</option>
        {options.map(([slug, text]) => (
          <option key={slug} value={slug}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Search + filter bar for directory listings. A plain GET form, so
 * every filtered view is a shareable URL; the listing browser
 * intercepts submission to page through the cached listing API
 * without a full reload, keeping the same URL. Only the filter
 * groups a page opts into are shown.
 * @param {object} props
 * @param {string} props.action form action path, e.g. "/products"
 * @param {object} props.filters parsed listing filters
 * @param {string} props.searchLabel search input label/placeholder
 * @param {Array<[string,string]>} [props.brandOptions] [slug, name]
 * @param {Array<[string,string]>} [props.typeOptions] [slug, name]
 * @param {boolean} [props.showProtocol]
 * @param {boolean} [props.showEcosystem]
 * @param {boolean} [props.showPrice]
 * @param {boolean} [props.showAvailability]
 * @param {boolean} [props.showTier]
 * @param {boolean} [props.showSort]
 * @param {(event: object) => void} [props.onSubmit] Client submit
 *   handler; without it the form navigates with a plain GET.
 * @param {(event: object) => void} [props.onClear] Client Clear
 *   handler, attached to the Clear link itself: a wrapper-div
 *   handler runs after Next Link has already started its own
 *   navigation, which left stale filter state on screen.
 * @returns {import("react").ReactElement}
 */
export default function ListingFilterBar({
  action,
  filters,
  searchLabel,
  brandOptions,
  typeOptions,
  showProtocol = false,
  showEcosystem = false,
  showPrice = false,
  showAvailability = false,
  showTier = false,
  showSort = true,
  onSubmit,
  onClear,
}) {
  const active = activeFilterCount(filters);
  return (
    <form
      method="get"
      action={action}
      onSubmit={onSubmit}
      className="mt-6 rounded-xl border border-line bg-white p-4 shadow-sm"
      aria-label="Search and filter listings"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-muted">
          Search
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder={searchLabel}
            inputMode="search"
            className="w-full rounded-md border border-line px-3 py-2 text-base text-ink"
          />
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="btn-primary px-5 py-2">
            Search
          </button>
          {active ? (
            <Link href={action} onClick={onClear} className="btn-secondary px-4 py-2">
              Clear ({active})
            </Link>
          ) : null}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {brandOptions?.length ? (
          <FilterSelect label="Brand" name="brand" value={filters.brand} options={brandOptions} />
        ) : null}
        {typeOptions?.length ? (
          <FilterSelect label="Category" name="type" value={filters.type} options={typeOptions} />
        ) : null}
        {showProtocol ? (
          <FilterSelect label="Protocol" name="protocol" value={filters.protocol} options={PROTOCOL_FILTERS} />
        ) : null}
        {showEcosystem ? (
          <FilterSelect label="Ecosystem" name="ecosystem" value={filters.ecosystem} options={ECOSYSTEM_FILTERS} />
        ) : null}
        {showPrice ? (
          <FilterSelect label="Price band" name="price" value={filters.price} options={PRICE_FILTERS} />
        ) : null}
        {showAvailability ? (
          <FilterSelect label="Available in" name="availability" value={filters.availability} options={AVAILABILITY_FILTERS} />
        ) : null}
        {showTier ? (
          <FilterSelect label="Listing type" name="tier" value={filters.tier} options={TIER_FILTERS} />
        ) : null}
        {showSort ? (
          <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted">
            Sort
            <select
              name="sort"
              defaultValue={filters.sort}
              className="w-full rounded-md border border-line bg-white px-2 py-2 text-sm text-ink"
            >
              {SORT_OPTIONS.map(([slug, text]) => (
                <option key={slug} value={slug}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-muted">
        Filters use verified specifications and recorded availability only — a
        product with no recorded value is never shown as supporting a protocol
        or ecosystem. Price bands are relative; we never publish exact prices.
      </p>
    </form>
  );
}
