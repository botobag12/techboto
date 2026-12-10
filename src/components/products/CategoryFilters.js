import Link from "next/link";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
];

/**
 * CategoryFilters — product-type and sort controls for a category
 * page. A plain GET form, so filtering works without JavaScript and
 * the filtered view is shareable by URL. Submitting resets the page
 * to 1 (the form carries no page field).
 * @param {object} props
 * @param {import("@/lib/products/queries").ProductType[]} props.productTypes
 * @param {string} [props.activeType] Active product-type slug, or "".
 * @param {string} [props.sort] Active sort value.
 * @param {string} props.basePath Category page path, for the clear link.
 * @returns {import("react").ReactElement}
 */
export default function CategoryFilters({
  productTypes,
  activeType = "",
  sort = "newest",
  basePath,
}) {
  const filtersActive = activeType !== "" || sort !== "newest";

  return (
    <form
      method="get"
      className="flex flex-wrap items-end gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm"
    >
      <div>
        <label
          htmlFor="filter-type"
          className="block text-sm font-medium text-ink"
        >
          Product type
        </label>
        <select
          id="filter-type"
          name="type"
          defaultValue={activeType}
          className="mt-1 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
        >
          <option value="">All product types</option>
          {productTypes.map((type) => (
            <option key={type.id} value={type.slug}>
              {type.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor="filter-sort"
          className="block text-sm font-medium text-ink"
        >
          Sort by
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={sort}
          className="mt-1 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
      >
        Apply filters
      </button>
      {filtersActive ? (
        <Link
          href={basePath}
          className="rounded-md px-3 py-2 text-sm font-medium text-brand hover:underline"
        >
          Clear filters
        </Link>
      ) : null}
    </form>
  );
}
