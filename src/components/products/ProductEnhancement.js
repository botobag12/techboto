import { getProductEnhancement } from "@/lib/products/enhancements";

/**
 * Enhanced product detail for impression-getting products: design
 * and build, dimensions in millimetres with a labelled schematic
 * (not a product photograph), parts, how it works, combinations
 * and pre-buy checks. Facts come from official manufacturer
 * sources recorded in the enhancement data; missing facts stay
 * absent rather than invented. Compatibility verdicts still come
 * only from the deterministic checker.
 * @param {object} props
 * @param {string} props.slug Product slug.
 * @param {string} props.name Product display name.
 * @returns {import("react").ReactElement|null}
 */
export default function ProductEnhancement({ slug, name }) {
  const data = getProductEnhancement(slug);
  if (!data) return null;
  const d = data.dimensions;
  const maxDim = d ? Math.max(d.width || 0, d.depth || 0, d.height || 0) : 0;
  const bar = (value) =>
    value && maxDim ? `${Math.max(8, Math.round((value / maxDim) * 100))}%` : "0%";

  return (
    <section aria-label={`${name} design, dimensions and combinations`} className="mt-12">
      <p className="eyebrow">In detail</p>
      <h2 className="mt-2 text-2xl font-bold text-ink">
        Design, dimensions and combinations
      </h2>
      {data.intro ? (
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">{data.intro}</p>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {d ? (
          <div className="rounded-xl border border-line bg-surface p-5">
            <h3 className="font-bold text-ink">Dimensions and fit</h3>
            <dl className="mt-4 space-y-3">
              {[
                ["Width", d.width],
                ["Depth", d.depth],
                ["Height", d.height],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <div className="flex items-baseline justify-between text-sm">
                      <dt className="font-medium text-muted">{label}</dt>
                      <dd className="tnum font-semibold text-ink">{value} mm</dd>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-brand/10" aria-hidden="true">
                      <div
                        className="h-2 rounded-full bg-brand"
                        style={{ width: bar(value) }}
                      />
                    </div>
                  </div>
                ))}
            </dl>
            {data.weight ? (
              <p className="mt-4 text-sm text-muted">
                <span className="font-medium text-ink">Weight:</span> {data.weight}
              </p>
            ) : null}
            {d.note ? <p className="mt-2 text-sm leading-relaxed text-muted">{d.note}</p> : null}
            <p className="mt-3 text-xs text-muted">
              Schematic bars are proportional to the manufacturer dimensions
              above; they are not a product photograph.
            </p>
          </div>
        ) : null}

        {data.build?.length ? (
          <div className="rounded-xl border border-line bg-white p-5">
            <h3 className="font-bold text-ink">How it is built</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {data.build.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {data.parts?.length ? (
          <div className="rounded-xl border border-line bg-white p-5">
            <h3 className="font-bold text-ink">Parts and what is combined</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.parts.map((part) => (
                <li
                  key={part}
                  className="rounded-full border border-brand/25 bg-brand/5 px-3 py-1 text-sm font-medium text-ink"
                >
                  {part}
                </li>
              ))}
            </ul>
            {data.partsNote ? (
              <p className="mt-3 text-sm leading-relaxed text-muted">{data.partsNote}</p>
            ) : null}
          </div>
        ) : null}

        {data.process?.length ? (
          <div className="rounded-xl border border-line bg-surface p-5">
            <h3 className="font-bold text-ink">How it works, step by step</h3>
            <ol className="mt-3 space-y-3">
              {data.process.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      {data.combinations?.length ? (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white">
          <h3 className="border-b border-line px-5 py-4 font-bold text-ink">
            Combinations to check
          </h3>
          <dl>
            {data.combinations.map((row) => (
              <div
                key={row.with}
                className="grid gap-1 border-b border-line px-5 py-3 last:border-b-0 sm:grid-cols-[240px_1fr] sm:gap-4"
              >
                <dt className="text-sm font-semibold text-ink">{row.with}</dt>
                <dd className="text-sm leading-relaxed text-muted">{row.result}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line px-5 py-3 text-xs text-muted">
            These are requirement checks, not a verdict for your home or setup.
            Use the compatibility checker above for the deterministic result;
            missing information stays Unknown.
          </p>
        </div>
      ) : null}

      {data.checks?.length ? (
        <div className="mt-6 rounded-xl border border-line bg-surface p-5">
          <h3 className="font-bold text-ink">Measure and confirm before you buy</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
            {data.checks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {data.sources?.length ? (
        <p className="mt-4 text-xs text-muted">
          Enhancement facts checked 2027-01-01 against official sources:{" "}
          {data.sources.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? " · " : ""}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand hover:underline"
              >
                {source.title}
              </a>
            </span>
          ))}
          .
        </p>
      ) : null}
    </section>
  );
}
