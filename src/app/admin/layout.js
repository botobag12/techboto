import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards.js";
import AdminNav from "@/components/admin/AdminNav";

// The admin area is never static: every page reads the session.
export const dynamic = "force-dynamic";

// Admin pages are never indexed (robots.txt also disallows /admin).
export const metadata = {
  robots: { index: false, follow: false },
};

/**
 * Admin area layout.
 *
 * Every /admin page requires an admin session (requireAdmin
 * redirects otherwise). The nav lists the sections that exist:
 * Dashboard and Products in slice 1; specifications, sources/media,
 * compatibility rules and reported issues arrive in later slices.
 * @param {{children: import("react").ReactNode}} props - The admin
 *   page being rendered.
 * @returns {Promise<import("react").JSX.Element>} The admin shell.
 */
export default async function AdminLayout({ children }) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 border-b border-line pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold text-ink">TechBoto Admin</h1>
          <Link href="/" className="text-sm text-brand hover:underline">
            Back to site
          </Link>
        </div>
        <AdminNav />
      </header>
      <main>{children}</main>
    </div>
  );
}
