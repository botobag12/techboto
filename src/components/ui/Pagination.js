import Link from "next/link";

/**
 * Pagination — previous/next plus numbered pages. `buildHref(page)`
 * returns the URL for a page; the current page is marked with
 * aria-current and is not a link.
 * @param {object} props
 * @param {number} props.page Current page (1-based).
 * @param {number} props.totalPages
 * @param {(page: number) => string} props.buildHref
 * @param {(page: number, event: object) => void} [props.onNavigate]
 *   Client navigation handler attached to each link itself (a
 *   wrapper handler runs after Next Link starts navigating).
 * @returns {import("react").ReactElement|null}
 */
export default function Pagination({ page, totalPages, buildHref, onNavigate }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (
      p === 1 ||
      p === totalPages ||
      Math.abs(p - page) <= 1
    ) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }

  const linkClasses =
    "rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink shadow-sm hover:border-brand hover:text-brand";
  const currentClasses =
    "rounded-md border border-brand bg-brand px-3 py-1.5 text-sm font-medium text-white shadow-sm";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-2">
      {page > 1 ? (
        <Link href={buildHref(page - 1)} onClick={onNavigate ? (e) => onNavigate(page - 1, e) : undefined} className={linkClasses} aria-label="Previous page">
          ← Previous
        </Link>
      ) : null}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`ellipsis-${i}`} className="px-1 text-sm text-muted" aria-hidden="true">
            …
          </span>
        ) : p === page ? (
          <span key={p} className={currentClasses} aria-current="page">
            {p}
          </span>
        ) : (
          <Link key={p} href={buildHref(p)} onClick={onNavigate ? (e) => onNavigate(p, e) : undefined} className={linkClasses} aria-label={`Page ${p}`}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={buildHref(page + 1)} onClick={onNavigate ? (e) => onNavigate(page + 1, e) : undefined} className={linkClasses} aria-label="Next page">
          Next →
        </Link>
      ) : null}
    </nav>
  );
}
