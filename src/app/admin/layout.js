import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards.js";

// The admin area is never static: every page reads the session.
export const dynamic = "force-dynamic";

/**
 * Admin area layout.
 *
 * Phase 2 scope is the guard: every /admin page requires an admin
 * session (requireAdmin redirects otherwise). The sections
 * themselves — products, categories, compatibility rules, reported
 * issues, users — land in Phase 4; the nav grows with them.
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
        <nav className="mt-4 flex gap-6 text-sm" aria-label="Admin">
          <Link href="/admin" className="font-medium text-brand">
            Dashboard
          </Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
