import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

/**
 * Shared layout for policy pages (Privacy, Terms and the five
 * policy documents). Consistent structure per the brief §5:
 * title, introduction, effective + last-updated dates, a table of
 * contents with working anchor links, readable sections, and a
 * contact footer. Section headings in the page body carry the
 * matching id attributes — the TOC links to them.
 * @param {object} props
 * @param {string} props.eyebrow - Small uppercase label above the title.
 * @param {string} props.title - The page title (also the H1).
 * @param {string} [props.crumb] - Breadcrumb label (defaults to title).
 * @param {string} props.intro - The opening paragraph.
 * @param {string} props.effective - Effective date, e.g. "December 2026".
 * @param {string} props.updated - Last-updated date, e.g. "December 2026".
 * @param {Array<{id: string, label: string}>} props.toc - TOC entries.
 * @param {import("react").ReactNode} props.children - The sections.
 * @returns {import("react").ReactElement}
 */
export default function PolicyPage({
  eyebrow,
  title,
  crumb,
  intro,
  effective,
  updated,
  toc,
  children,
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: crumb ?? title }]}
      />
      <p className="eyebrow mt-6">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted">
        Effective: {effective} · Last updated: {updated}.
      </p>
      <p className="mt-4 leading-relaxed text-muted">{intro}</p>
      <nav
        aria-label="On this page"
        className="mt-8 rounded-lg border border-line bg-surface p-5"
      >
        <p className="text-sm font-semibold text-ink">On this page</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
          {toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-brand hover:underline"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {children}
      <div className="mt-10 border-t border-line pt-8">
        <p className="leading-relaxed text-muted">
          Questions about this page?{" "}
          <Link href="/contact" className="text-brand hover:underline">
            Contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

/**
 * The standard section heading for policy pages: an h2 with an
 * anchor id matching the TOC entry, in the site's section style.
 * @param {object} props
 * @param {string} props.id - The anchor id.
 * @param {import("react").ReactNode} props.children - Heading text.
 * @returns {import("react").ReactElement}
 */
export function PolicySection({ id, children }) {
  return (
    <h2
      id={id}
      className="mt-10 scroll-mt-20 border-t border-line pt-8 text-2xl font-bold"
    >
      {children}
    </h2>
  );
}

/**
 * The standard body paragraph for policy pages.
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @returns {import("react").ReactElement}
 */
export function PolicyParagraph({ children }) {
  return <p className="mt-4 leading-relaxed text-muted">{children}</p>;
}
