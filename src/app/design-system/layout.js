import { redirect } from "next/navigation";
import { decideAdminAccess, getCurrentUserWithRole } from "@/lib/auth/guards.js";

// The design-system showcase is never static: the guard reads the
// session on every visit.
export const dynamic = "force-dynamic";

// Never indexed (robots.txt also disallows /design-system).
export const metadata = {
  robots: { index: false, follow: false },
};

/**
 * Design-system layout — the same admin guard as /admin, applied
 * here instead of a production 404, so the team can still open the
 * showcase on any environment once signed in as an admin.
 *
 * The guard decision itself is shared (decideAdminAccess in
 * src/lib/auth/access.js); only the sign-in return target differs —
 * an unauthenticated visitor is sent to sign in and comes back to
 * /design-system, while a signed-in non-admin is sent home.
 * @param {{children: import("react").ReactNode}} props
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function DesignSystemLayout({ children }) {
  const decision = decideAdminAccess(await getCurrentUserWithRole());
  if (decision.action === "redirect-login") {
    redirect("/auth/login?next=/design-system");
  }
  if (decision.action === "redirect-home") {
    redirect("/");
  }
  return <>{children}</>;
}
