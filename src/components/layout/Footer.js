import Link from "next/link";
import LogoMark from "@/components/LogoMark";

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
      { label: "Smart home products", href: "/products" },
      { label: "Smart home brands", href: "/brands" },
      { label: "Search", href: "/search" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Controllers & hubs", href: "/categories/smart-home?type=smart-hub" },
      { label: "Lighting", href: "/categories/smart-home?type=smart-lighting" },
      { label: "Security & cameras", href: "/categories/smart-home?type=security-camera" },
      { label: "Locks & access", href: "/categories/smart-home?type=smart-lock" },
      { label: "Climate & sensors", href: "/categories/smart-home?type=smart-thermostat" },
    ],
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
              TechBoto Smart Home
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              The smart home information centre: 100 brands, 1,534 products, descriptions, guides, blogs, comparisons and compatibility. Not a store.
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
            TechBoto is an independent smart home information centre.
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
