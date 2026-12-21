"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin section navigation, with the current section highlighted.
 * Only links to pages that exist: Dashboard, Products, Categories,
 * Types, Brands, Specs, Media, Rules, Issues, Sources, and the
 * Smart Home Directory queues (staging, basic approvals,
 * graduation research).
 * @returns {import("react").ReactElement}
 */
export default function AdminNav() {
  const pathname = usePathname();
  const site = resolveAdminSite(useSearchParams().get("site")).slug;
  const link = (href, label) => {
    const active =
      href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={adminSiteHref(href, site)}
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
    <nav className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Admin">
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
      {link("/admin/directory", "Directory")}
    </nav>
  );
}
