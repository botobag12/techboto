import ProductThumb from "@/components/products/ProductThumb";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/compatibility/StatusBadge";

/**
 * CompatibilityResult — the verdict of one check, shared by the
 * full compatibility checker and the product-page modal.
 *
 * A big verdict at the top (status, one-line summary,
 * recommendation and the fit score with its honest caveat that it
 * is not a probability), then the per-feature table with the reason
 * for every feature, then the "what to check before buying" list
 * for the features that came back Unknown. Actions (share link,
 * full check, another device) are the caller's children, rendered
 * below the table.
 * @param {object} props
 * @param {import("@/lib/compatibility/engine").CompatibilityResult} props.result
 * @param {string} props.productName
 * @param {{ src: string, alt: string } | null} [props.productImage]
 * @param {import("react").ReactNode} [props.children] Actions
 *   rendered under the result.
 * @returns {import("react").ReactElement}
 */
export default function CompatibilityResult({
  result,
  productName,
  productImage = null,
  children = null,
}) {
  return (
    <div>
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={result.overallStatus} />
          <p className="font-semibold text-ink">{result.summary}</p>
        </div>
        <p className="mt-2 text-sm text-muted">{result.recommendation}</p>
        {result.fitScore !== null &&
        result.overallStatus !== "incompatible" ? (
          <p className="mt-3 text-sm text-ink">
            <strong>Fit score: {result.fitScore} / 100.</strong>{" "}
            <span className="text-muted">
              A fit score is a weighted summary of the features we could
              check. It is not a probability that the product will work.
            </span>
          </p>
        ) : null}
      </Card>

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface">
              <th scope="col" className="px-4 py-3 font-semibold text-ink">
                Feature
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">
                Result
              </th>
              <th scope="col" className="px-4 py-3 font-semibold text-ink">
                What it means
              </th>
            </tr>
          </thead>
          <tbody>
            {result.featureResults.map((feature) => (
              <tr
                key={feature.featureKey}
                className="border-b border-line last:border-b-0"
              >
                <td className="px-4 py-3 align-top">
                  <span className="font-medium text-ink">
                    {feature.featureLabel}
                  </span>
                  {feature.isMandatory ? (
                    <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
                      Mandatory
                    </span>
                  ) : null}
                  {feature.detail ? (
                    <span className="mt-1 block text-xs text-muted">
                      {feature.detail}
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3 align-top">
                  <StatusBadge status={feature.status} />
                </td>
                <td className="px-4 py-3 align-top text-muted">
                  {feature.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.unknownQuestions.length > 0 ? (
        <div className="mt-4">
          <Card title="What to check before buying">
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              {result.unknownQuestions.map((question, index) => (
                <li key={index}>{question}</li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      {children ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <ProductThumb image={productImage} name={productName} />
          <span className="flex flex-wrap items-center gap-3">{children}</span>
        </div>
      ) : null}
    </div>
  );
}
