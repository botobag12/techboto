import Link from "next/link";
import LogoMark from "@/components/LogoMark";
import { SITE } from "@/lib/site-config";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Guides", href: "/guides" },
      { label: "All categories", href: "/categories" },
      { label: "Compare products", href: "/compare" },
      { label: "Check compatibility", href: "/compatibility" },
      { label: `${SITE.name} products`, href: "/products" },
      { label: `${SITE.name} brands`, href: "/brands" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    title: "Categories",
    links: SITE.types.slice(0, 5).map(([slug, name]) => ({
      label: name,
      href: `/categories/${SITE.categorySlug}?type=${slug}`,
    })),
  },
  {
    title: "Company",
    links: [
      { label: "About TechBoto", href: "/about" },
      { label: "Methodology", href: "/methodology" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookie policy", href: "/cookie-policy" },
      { label: "Affiliate disclosure", href: "/affiliate-disclosure" },
      { label: "Disclaimer", href: "/disclaimer" },
      { label: "Data accuracy", href: "/data-accuracy" },
      {
        label: "Compatibility methodology",
        href: "/compatibility-methodology",
      },
      { label: "Editorial policy", href: "/editorial-policy" },
    ],
  },
];

/**
 * Footer — navy-dark site footer with link columns and the brand line.
 * @returns {import("react").ReactElement}
 */
export default function Footer() {
  return (
    <footer className="border-t-4 border-brand bg-brand-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <p className="flex items-center gap-2.5 text-lg font-bold">
              <LogoMark className="h-8 w-8" />
              {SITE.fullName}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              {SITE.footerSummary}
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">
                {column.title}
              </h2>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-white/85 transition-colors hover:text-white hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/20 pt-5 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            TechBoto is an independent {SITE.name.toLowerCase()} information centre.
            Detailed profiles are verified against manufacturer
            specifications; basic listings are source-labelled and marked
            as basic. Compatibility results are computed from explicit
            rules, never guessed, and exact prices are never shown.
          </p>
          <p className="shrink-0">
            © 2026 TechBoto ·{" "}
            <Link href="/admin" className="hover:text-white/70 hover:underline">
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
