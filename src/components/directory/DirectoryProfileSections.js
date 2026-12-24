import PortableText from "@/components/sanity/PortableText";

/**
 * Detailed Sanity profile sections rendered on brand/product pages:
 * authoritative verdict, strengths/considerations, detailed body,
 * FAQs and official sources. Every field is optional and renders
 * only when the published Sanity document carries it — publishing
 * or editing the profile in Studio updates the page with no code
 * change. Compatibility verdicts never come from here; the
 * deterministic checker over verified Supabase specs decides those.
 * @param {object} props
 * @param {object|null} props.profile Published Sanity profile.
 * @param {string} props.name Brand/product display name.
 * @returns {import("react").ReactElement|null}
 */
export default function DirectoryProfileSections({ profile, name }) {
  if (!profile) return null;
  const verdict =
    typeof profile.verdict === "object" && profile.verdict
      ? profile.verdict
      : profile.verdict
        ? { summary: profile.verdict }
        : profile.recommendation
          ? { recommendation: profile.recommendation }
          : null;
  const strengths = profile.strengths ?? [];
  const considerations = profile.considerations ?? [];
  const faqs = (profile.faqs ?? []).filter((f) => f?.question && f?.answer);
  const sources = (profile.sources ?? []).filter((s) => s?.url);
  const specifications = (profile.specifications ?? []).filter(
    (s) => s?.label && s?.value,
  );
  const setupRequirements = (profile.setupRequirements ?? []).filter(Boolean);

  return (
    <section aria-label={`${name} detailed profile`} className="mt-10">
      {verdict ? (
        <div className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-xl font-bold text-ink">Our verdict</h2>
          {verdict.headline ? (
            <p className="mt-2 font-semibold text-ink">{verdict.headline}</p>
          ) : null}
          {verdict.summary ? (
            <p className="mt-2 leading-relaxed text-muted">{verdict.summary}</p>
          ) : null}
          {verdict.recommendation ? (
            <p className="mt-2 leading-relaxed text-muted">
              <strong className="text-ink">We recommend:</strong>{" "}
              {verdict.recommendation}
            </p>
          ) : null}
          {verdict.bestFor ? <p className="mt-2 leading-relaxed text-muted"><strong className="text-ink">Best for:</strong> {verdict.bestFor}</p> : null}
          {verdict.notFor ? <p className="mt-2 leading-relaxed text-muted"><strong className="text-ink">Not for:</strong> {verdict.notFor}</p> : null}
        </div>
      ) : null}

      {strengths.length || considerations.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {strengths.length ? (
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="font-bold text-ink">What we like</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                {strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {considerations.length ? (
            <div className="rounded-xl border border-line bg-white p-5">
              <h3 className="font-bold text-ink">Check before you buy</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                {considerations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {profile.body?.length ? (
        <div className="mt-6">
          <PortableText value={profile.body} />
        </div>
      ) : null}

      {specifications.length ? (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-ink">Specifications</h2>
          <dl className="mt-3 overflow-hidden rounded-xl border border-line bg-white">
            {specifications.map((spec) => (
              <div
                key={`${spec.label}-${spec.value}`}
                className="grid gap-1 border-b border-line px-4 py-3 last:border-b-0 sm:grid-cols-[220px_1fr] sm:gap-4"
              >
                <dt className="text-sm font-semibold text-ink">{spec.label}</dt>
                <dd className="text-sm leading-relaxed text-muted">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {setupRequirements.length ? (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-ink">Setup requirements</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-muted">
            {setupRequirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {profile.compatibilityNotes ? (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-ink">Compatibility notes</h2>
          <p className="mt-2 leading-relaxed text-muted">
            {profile.compatibilityNotes}
          </p>
        </div>
      ) : null}

      {faqs.length ? (
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-ink">Questions, answered</h2>
          <dl className="mt-4 space-y-5">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-semibold text-ink">{faq.question}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {sources.length ? (
        <div className="mt-10 border-t border-line pt-6">
          <h2 className="text-lg font-bold text-ink">Sources</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline"
                >
                  {source.title || source.url}
                </a>
                {source.official ? (
                  <span className="text-muted"> · official source</span>
                ) : null}
              </li>
            ))}
          </ul>
          {profile.lastVerifiedAt ? (
            <p className="mt-2 text-xs text-muted">
              Profile last verified {profile.lastVerifiedAt} against the
              sources above.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
