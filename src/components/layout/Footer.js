import Link from "next/link";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "All categories", href: "/categories" },
      { label: "Compare products", href: "/compare" },
      { label: "Check compatibility", href: "/compatibility/check" },
      { label: "Guides", href: "/guides" },
      { label: "Search", href: "/search" },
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
    ],
  },
];

/**
 * Footer — navy-dark site footer with link columns and the brand line.
 * @returns {import("react").ReactElement}
 */
export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <p className="text-lg font-bold">TechBoto</p>
            <p className="mt-2 text-sm text-white/70">
              Independent technology product discovery, comparison and
              compatibility. Not a store.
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
                    <Link href={link.href} className="text-sm hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-white/20 pt-4 text-xs text-white/60">
          TechBoto is an independent product intelligence platform. Product
          data is verified against manufacturer specifications; compatibility
          results are computed from explicit rules, never guessed.
        </p>
        <p className="mt-3 text-xs text-white/40">
          <Link href="/admin" className="hover:text-white/70 hover:underline">
            Admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
