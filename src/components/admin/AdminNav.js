"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Admin section navigation, with the current section highlighted.
 * Only links to pages that exist: Dashboard, Products, Categories,
 * Types, Brands, Specs, Media, Rules, Issues, Sources (Phase 4,
 * slices 1–3).
 * @returns {import("react").ReactElement}
 */
export default function AdminNav() {
  const pathname = usePathname();
  const link = (href, label) => {
    const active =
      href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={
          active
            ? "font-medium text-brand"
            : "text-muted hover:text-brand"
        }
      >
        {label}
      </Link>
    );
  };

  return (
    <nav className="mt-4 flex gap-6 text-sm" aria-label="Admin">
      {link("/admin", "Dashboard")}
      {link("/admin/products", "Products")}
      {link("/admin/categories", "Categories")}
      {link("/admin/product-types", "Types")}
      {link("/admin/brands", "Brands")}
      {link("/admin/spec-definitions", "Specs")}
      {link("/admin/media", "Media")}
      {link("/admin/rules", "Rules")}
      {link("/admin/issues", "Issues")}
      {link("/admin/sources", "Sources")}
    </nav>
  );
}
