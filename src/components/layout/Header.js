"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBar from "./SearchBar";

const NAV_LINKS = [
  { label: "Categories", href: "/categories" },
  { label: "Compare", href: "/compare" },
  { label: "Compatibility", href: "/compatibility" },
  { label: "Guides", href: "/guides" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

/**
 * Header — navy site header with wordmark, primary navigation and
 * search. The mobile menu is a simple disclosure; the desktop nav is
 * always visible.
 * @returns {import("react").ReactElement}
 */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 bg-brand text-white shadow-md">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="TechBoto home">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-base font-bold text-brand shadow-sm">
              TB
            </span>
            <span className="text-xl font-bold tracking-tight">TechBoto</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10 ${
                  isActive(link.href) ? "bg-white/15 font-semibold" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden w-72 lg:block">
            <SearchBar placeholder="Search products…" />
          </div>

          <button
            type="button"
            className="rounded-md border border-white/40 px-3 py-1.5 text-sm transition-colors hover:bg-white/10 md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        <div className="pb-3 lg:hidden">
          <SearchBar placeholder="Search products…" />
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-white/20 bg-brand-dark shadow-lg md:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10 ${
                    isActive(link.href) ? "bg-white/15 font-semibold" : ""
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
