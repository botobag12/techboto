"use client";

import { useState } from "react";
import Link from "next/link";
import SearchBar from "./SearchBar";

const NAV_LINKS = [
  { label: "Categories", href: "/categories" },
  { label: "Compare", href: "/compare" },
  { label: "Compatibility", href: "/compatibility/check" },
  { label: "Guides", href: "/guides" },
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

  return (
    <header className="bg-brand text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-4 py-4">
          <Link href="/" className="text-xl font-bold tracking-tight" aria-label="TechBoto home">
            TechBoto
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-sm font-medium hover:underline">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden w-72 lg:block">
            <SearchBar placeholder="Search products…" />
          </div>

          <button
            type="button"
            className="rounded-md border border-white/40 px-3 py-1.5 text-sm md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        <div className="pb-4 lg:hidden">
          <SearchBar placeholder="Search products…" />
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-white/20 md:hidden">
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block py-2 text-sm font-medium hover:underline"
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
