import Badge from "@/components/ui/Badge";
import ProductThumb from "@/components/products/ProductThumb";
import { productCardImage } from "@/lib/products/media";

/**
 * AreaSection — one area of the full comparison table (e.g. Imaging,
 * Power). A collapsible section, controlled by the parent
 * CompareTable so Collapse all / Show all works across areas; rows
 * where the products differ are tinted so the differences stand out
 * at a glance. The header is the group-level summary: who leads the
 * area and how many specifications differ. A missing value renders
 * as "Not specified" and never counts for or against a product. The
 * sole leader of a specification is marked "Best"; tied leaders are
 * marked "Joint best". Specifications that are not comparable
 * (is_comparable is false) are shown for reference and marked
 * "Not compared".
 * @param {object} props
 * @param {import("@/lib/compare/engine").AreaComparison} props.areaComparison
 * @param {Array<import("@/lib/products/queries").Product>} props.products
 * @param {boolean} props.open Whether this area is expanded.
 * @param {() => void} props.onToggle Toggle this area.
 * @returns {import("react").ReactElement}
 */
export default function AreaSection({ areaComparison, products, open, onToggle }) {
  const { area, rows, leaderProductIds, wins } = areaComparison;
  const leaderName = leaderProductIds
    ? products.find((product) => product.id === leaderProductIds[0])?.name
    : null;
  const leaderWins = leaderProductIds ? wins[leaderProductIds[0]] : 0;
  const comparableRows = rows.filter(
    (row) => row.status !== "not-compared",
  ).length;
  const differences = rows.filter((row) => row.status === "different").length;
  const hasNotCompared = rows.some((row) => row.status === "not-compared");
  const availableRows = rows.filter((row) => row.values.some((value) => value.present));
  const unspecifiedRows = rows.filter((row) => row.values.every((value) => !value.present));

  const leaderLine = leaderName
    ? `Leads this area: ${leaderName} (${leaderWins} of ${comparableRows} specifications)`
    : comparableRows === 0
      ? "Nothing in this area is compared."
      : "No single leader in this area.";

  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <h3 className="m-0">
        <button
          type="button"
          className="flex w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 bg-surface px-4 py-3 text-left"
          aria-expanded={open}
          onClick={onToggle}
        >
          <svg
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-muted transition-transform ${
              open ? "rotate-90" : ""
            }`}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 3l5 5-5 5" />
          </svg>
          <span className="font-semibold text-ink">{area}</span>
          <span className="text-sm font-normal text-muted">{leaderLine}</span>
          <span className="ml-auto shrink-0">
            <Badge tone={differences > 0 ? "navy" : "neutral"}>
              {differences === 0
                ? "No differences"
                : `${differences} difference${differences === 1 ? "" : "s"}`}
            </Badge>
          </span>
        </button>
      </h3>
      {open ? (
        <>
          <div className="overflow-x-auto border-t border-line">
            <table className="w-full border-collapse bg-white text-left text-sm">
              <caption className="sr-only">{`${area} specifications compared`}</caption>
              <thead>
                <tr className="border-b border-line bg-surface">
                  <th
                    scope="col"
                    className="sticky left-0 bg-surface px-4 py-3 font-semibold text-ink"
                  >
                    Specification
                  </th>
                  {products.map((product) => {
                    const image = productCardImage(product);
                    return (
                      <th
                        key={product.id}
                        scope="col"
                        className="px-4 py-3 font-semibold text-ink"
                      >
                        <span className="flex flex-col items-start gap-2">
                          <ProductThumb
                            image={image ? { src: image.src, alt: "" } : null}
                            name={product.name}
                            size="sm"
                          />
                          {product.name}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {availableRows.map((row) => {
                  const differs = row.status === "different";
                  const rowClass = differs
                    ? "border-b border-line bg-brand-soft last:border-b-0"
                    : "border-b border-line last:border-b-0";
                  const firstCellClass = differs
                    ? "sticky left-0 bg-brand-soft px-4 py-3 font-medium text-ink"
                    : "sticky left-0 bg-white px-4 py-3 font-medium text-ink";
                  const label = row.definition.unit
                    ? `${row.definition.label} (${row.definition.unit})`
                    : row.definition.label;
                  return (
                    <tr key={row.definition.key} className={rowClass}>
                      <th scope="row" className={firstCellClass}>
                        {label}
                        {row.status === "not-compared" ? (
                          <span className="mt-1 block">
                            <Badge tone="neutral">Not compared</Badge>
                          </span>
                        ) : null}
                      </th>
                      {row.values.map((value) => {
                        const isSoleLeader =
                          row.leaderProductIds.length === 1 &&
                          row.leaderProductIds[0] === value.productId;
                        const isJointLeader =
                          row.leaderProductIds.length > 1 &&
                          row.leaderProductIds.includes(value.productId);
                        return (
                          <td
                            key={value.productId}
                            className="tnum px-4 py-3 align-top"
                          >
                            {value.present ? (
                              <>
                                <span
                                  className={isSoleLeader ? "font-semibold" : ""}
                                >
                                  {value.display}
                                </span>
                                {isSoleLeader ? (
                                  <span className="mt-1 block">
                                    <Badge tone="navy">Best</Badge>
                                  </span>
                                ) : null}
                                {isJointLeader ? (
                                  <span className="mt-1 block">
                                    <Badge tone="neutral">Joint best</Badge>
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <span className="text-muted">Not specified</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {unspecifiedRows.length ? (
            <details className="border-t border-line px-4 py-3 text-sm">
              <summary className="cursor-pointer font-medium text-ink">
                Not specified for any product here ({unspecifiedRows.length})
              </summary>
              <p className="mt-2 text-muted">
                {unspecifiedRows.map((row) => row.definition.label).join(", ")}
              </p>
            </details>
          ) : null}
          {hasNotCompared ? (
            <p className="border-t border-line px-4 py-3 text-sm text-muted">
              Specifications marked “Not compared” are shown for reference;
              they are not part of the difference calculation.
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
