import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/guards.js";
import { signOutAction } from "@/lib/auth/actions";
import AdminNav from "@/components/admin/AdminNav";
import LogoMark from "@/components/LogoMark";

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
 * compatibility rules and reported issues in slice 2; categories,
 * product types and brands in slice 3; Directory (staging queue,
 * basic approvals, graduation research — human approval only,
 * nothing auto-publishes) for the Smart Home directory. Sign-in lives at
 * /auth/login (slice 3) and the header signs out from there.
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
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-ink">
            <LogoMark className="h-8 w-8" />
            TechBoto Admin
          </h1>
          <div className="flex items-baseline gap-4">
            <Link href="/" className="text-sm text-brand hover:underline">
              Back to site
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="text-sm text-muted hover:text-brand hover:underline"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
        <Suspense fallback={null}><AdminNav /></Suspense>
      </header>
      <main>{children}</main>
    </div>
  );
}
