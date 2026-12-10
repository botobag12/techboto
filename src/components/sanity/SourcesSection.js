/**
 * SourcesSection — the authoritative references an article cites
 * (content strategy §9). Renders nothing when the article has no
 * usable sources; entries without both a title and a URL are skipped.
 * Sources are external links, so they open in a new tab.
 * @param {object} props
 * @param {Array<{ title?: string, url?: string }>|null|undefined} props.sources
 * @returns {import("react").ReactElement|null}
 */
export default function SourcesSection({ sources }) {
  const entries = Array.isArray(sources)
    ? sources.filter((source) => source && source.title && source.url)
    : [];
  if (entries.length === 0) return null;

  return (
    <section aria-label="Sources" className="mt-10 border-t border-line pt-8">
      <h2 className="text-2xl font-bold">Sources</h2>
      <ul className="mt-4 space-y-2">
        {entries.map((source, i) => (
          <li key={source.url || `source-${i}`}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand hover:underline"
            >
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
