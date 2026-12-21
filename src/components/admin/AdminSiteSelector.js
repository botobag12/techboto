import Link from "next/link";
import { ADMIN_SITES, adminSiteHref } from "@/lib/admin/sites";

/**
 * Section switcher for the one shared admin dashboard.
 * @param {object} props
 * @param {string} props.currentSite
 * @param {string} [props.basePath]
 * @returns {import("react").ReactElement}
 */
export default function AdminSiteSelector({ currentSite, basePath = "/admin" }) {
  const options = [
    ...ADMIN_SITES,
    { slug: "all", name: "All sites", status: "combined" },
  ];
  return (
    <section aria-label="Website section" className="mt-5 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold text-ink">Website section</h3>
        <p className="text-xs text-muted">One admin · one Supabase database · filtered by site</p>
      </div>
      <nav className="mt-3 flex flex-wrap gap-2" aria-label="Choose website section">
        {options.map((site) => {
          const active = currentSite === site.slug;
          return (
            <Link
              key={site.slug}
              href={adminSiteHref(basePath, site.slug)}
              aria-current={active ? "page" : undefined}
              className={active
                ? "rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-full border border-line bg-white px-3 py-1.5 text-sm text-muted hover:border-brand hover:text-brand"}
            >
              {site.name}
              <span className={active ? "ml-1 text-xs text-white/80" : "ml-1 text-xs text-muted"}>
                {site.status}
              </span>
            </Link>
          );
        })}
      </nav>
    </section>
  );
}
