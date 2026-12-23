import Table from "@/components/ui/Table";

/**
 * DifferenceSummary — the plain-language verdict first, then the
 * biggest differences (ARCHITECTURE.md §6). The verdict comes from
 * the scoring module with its basis shown in a disclosure: every
 * counted specification, its weight, and who led it. The margin
 * column states the difference in plain terms — an absolute gap and
 * a percentage where one can be expressed.
 * @param {object} props
 * @param {import("@/lib/compare/engine").ComparisonResult} props.comparison
 * @param {import("@/lib/compare/scoring").ComparisonScore} props.score
 * @param {Array<object>} [props.priceIndicators] Relative price
 *   indicator per product, in products order.
 * @returns {import("react").ReactElement}
 */
export default function DifferenceSummary({ comparison, score, priceIndicators = [] }) {
  const { products } = comparison;
  const biggestDifferences = comparison.availableDifferences ?? comparison.biggestDifferences;
  const summary = comparison.summary;

  const nameOf = (productId) => {
    const product = products.find((item) => item.id === productId);
    return product ? product.name : "Unknown product";
  };

  /**
   * The margin in plain terms: "21.5 MP (89% more)", "Different",
   * or "Differs in 3 items" for lists.
   * @param {import("@/lib/compare/engine").ComparedSpec} row
   * @returns {string}
   */
  function formatMargin(row) {
    if (row.definition.data_type === "list") {
      if (row.margin === null || row.margin === 0) return "Different";
      return `Differs in ${row.margin} item${row.margin === 1 ? "" : "s"}`;
    }
    if (row.margin === null) return "Different";
    const unit = row.definition.unit ? ` ${row.definition.unit}` : "";
    const absolute = `${trimNumber(row.margin)}${unit}`;
    if (row.marginPct === null) return absolute;
    return `${absolute} (${trimNumber(row.marginPct)}% more)`;
  }

  /**
   * Round to two decimals and drop trailing zeros, so margins read
   * as "21.5" rather than "21.499999999999996".
   * @param {number} value
   * @returns {string}
   */
  function trimNumber(value) {
    return String(Math.round(value * 100) / 100);
  }

  return (
    <section aria-labelledby="verdict-heading">
      <p className="eyebrow">Verdict</p>
      <h2 id="verdict-heading" className="mt-2 text-2xl font-bold">
        The short version
      </h2>
      <p className="mt-3 max-w-3xl text-muted">{score.summary}</p>
      {summary ? (
        <p className="mt-3 max-w-3xl text-sm text-muted">
          <strong className="text-ink">{summary.availableFeatures} available features compared</strong>
          {" "}({summary.fullySpecified} specified for every product, {summary.partiallySpecified} recorded
          for some but not others). {summary.unspecifiedCells} value{summary.unspecifiedCells === 1 ? "" : "s"} remain
          Not specified and are listed separately below — they count for nobody.
        </p>
      ) : null}
      {priceIndicators.length ? (
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {products.map((product, i) => (
            <li key={product.id} className="rounded-full border border-line bg-surface px-3 py-1">
              <span className="font-medium text-ink">{product.name}</span>
              <span className="text-muted"> · Price indicator: {priceIndicators[i]?.label ?? "Not specified"}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <details className="mt-4 max-w-3xl rounded-lg border border-line bg-surface px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-ink">
          How the score was worked out
        </summary>
        <p className="mt-2 text-sm text-muted">
          Every specification with a single leader gives that product
          points — 1 point, or 2 when the specification is a key
          specification. Specifications that are tied, equal, have no
          clear direction, or are missing a value give nobody points.
          Price is not part of the score: the price comparison below
          ranks these products relatively, without showing exact prices.
        </p>
        {score.breakdown.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm">
            {score.breakdown.map((entry) => (
              <li key={entry.key} className="flex flex-wrap gap-x-2">
                <span className="font-medium text-ink">{entry.label}</span>
                <span className="text-muted">
                  {entry.weight} point{entry.weight === 1 ? "" : "s"} —{" "}
                  {entry.leaderProductIds.length === 1
                    ? `leads: ${nameOf(entry.leaderProductIds[0])}`
                    : entry.leaderProductIds.length > 1
                      ? `tied: ${entry.leaderProductIds.map(nameOf).join(", ")}`
                      : entry.status === "same"
                        ? "equal"
                        : entry.status === "similar"
                          ? "nearly equal"
                          : "no leader"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            No specification had a value for every product, so nothing
            could be scored.
          </p>
        )}
      </details>

      {biggestDifferences.length > 0 ? (
        <div className="mt-6">
          <h3 className="text-lg font-semibold">Biggest differences</h3>
          <div className="mt-3">
            <Table
              caption="The specifications where these products differ most"
              headers={[
                "Specification",
                ...products.map((product) => product.name),
                "Margin",
                "Leads",
              ]}
              rows={biggestDifferences.map((row) => [
                row.definition.unit
                  ? `${row.definition.label} (${row.definition.unit})`
                  : row.definition.label,
                ...row.values.map((value) =>
                  value.present ? value.display : "Not specified",
                ),
                row.status === "missing" ? "Recorded for some only" : formatMargin(row),
                row.leaderProductIds.length > 0
                  ? row.leaderProductIds.map(nameOf).join(", ")
                  : "—",
              ])}
            />
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">
          No recorded feature differs enough to highlight. The full
          table below compares every available feature and lists the
          unspecified values separately.
        </p>
      )}
    </section>
  );
}
