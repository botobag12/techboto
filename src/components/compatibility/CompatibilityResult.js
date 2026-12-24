"use client";

import { useCallback, useRef, useState } from "react";
import ProductThumb from "@/components/products/ProductThumb";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/compatibility/StatusBadge";
import { fitScoreBreakdown } from "@/lib/compatibility/engine";
import { siteFeatureRequirementLabel } from "@/lib/compatibility/site-workflow";
import {
  countUpValue,
  featureRowDelay,
  prefersReducedMotion,
} from "@/lib/compatibility/result-animation";

/**
 * The fit score counting up from 0 to its final value
 * (about 600ms), with the score bar filling alongside it — one
 * animation loop drives both, so the number and the bar never
 * drift apart. Started from a ref callback — not an effect —
 * following the lint-safe pattern in src/components/Reveal.js:
 * the React 19 linter forbids setState in an effect, and a
 * requestAnimationFrame tick is not an effect. The ref callback
 * depends on the target, so a new score restarts the count-up;
 * its cleanup cancels the pending frame on unmount. With reduced
 * motion the final value shows immediately. The number starts at
 * 0 on the server too, so hydration matches. The animated number
 * is hidden from assistive technology (it changes sixty times a
 * second); the final value is in a visually hidden span and on
 * the bar itself.
 * @param {object} props
 * @param {number} props.target The final fit score.
 * @param {{ compatible: number, conditional: number, incompatible: number, unknown: number, assessed: number }} props.breakdown
 *   The counts behind the score (see fitScoreBreakdown).
 * @returns {import("react").ReactElement}
 */
function FitScoreMeter({ target, breakdown }) {
  const [value, setValue] = useState(0);
  const rafRef = useRef(null);

  const startRef = useCallback(
    (element) => {
      if (!element) return undefined;
      const durationMs = 600;
      const start = performance.now();
      const tick = (now) => {
        if (prefersReducedMotion() || target === 0) {
          setValue(target);
          return;
        }
        setValue(countUpValue(now - start, durationMs, target));
        if (now - start < durationMs) {
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    },
    [target],
  );

  return (
    <div ref={startRef} className="mt-3">
      <p className="text-sm text-ink">
        <strong>
          Fit score: <span aria-hidden="true">{value}</span>
          <span className="sr-only">{target}</span> / 100.
        </strong>{" "}
        <span className="text-muted">
          {breakdown.compatible} compatible · {breakdown.conditional}{" "}
          conditional · {breakdown.incompatible} incompatible ·{" "}
          {breakdown.unknown} unknown, of {breakdown.assessed} assessed.
        </span>
      </p>
      <div
        className="mt-2 h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface"
        role="img"
        aria-label={`Fit score ${target} out of 100`}
      >
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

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
  const breakdown =
    result.fitScore === null ? null : fitScoreBreakdown(result.featureResults);

  return (
    <div>
      <div className="result-enter">
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={result.overallStatus} />
            <p className="font-semibold text-ink">{result.summary}</p>
          </div>
          <p className="mt-2 text-sm text-muted">{result.recommendation}</p>
          {result.answersUsed?.length ? (
            <div className="mt-3">
              <p className="text-sm font-semibold text-ink">Your answers used</p>
              <ul className="mt-2 flex flex-wrap gap-2" aria-label="Answers used in this check">
                {result.answersUsed.map((answer) => (
                  <li key={answer.key} className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-muted">
                    <span className="font-medium text-ink">{answer.label}:</span> {answer.value}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {result.fitScore !== null && breakdown !== null ? (
            <>
              <FitScoreMeter target={result.fitScore} breakdown={breakdown} />
              <p className="mt-2 text-sm text-muted">
                A fit score is a weighted summary of the features
                assessed. Features we could not verify count as 0, so
                unproven is never compatible. It is not a probability
                that the product will work.
              </p>
            </>
          ) : null}
        </Card>
      </div>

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
            {result.featureResults.map((feature, index) => (
              <tr
                key={feature.featureKey}
                className="result-row border-b border-line last:border-b-0"
                style={{ animationDelay: `${featureRowDelay(index)}ms` }}
              >
                <td className="px-4 py-3 align-top">
                  <span className="font-medium text-ink">
                    {feature.featureLabel}
                  </span>
                  <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
                    {siteFeatureRequirementLabel(feature, result.answersUsed)}
                  </span>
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
