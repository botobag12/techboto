/**
 * Admin dashboard (placeholder).
 *
 * Phase 2 provides the layout guard and role checks; the dashboard
 * itself — catalogue management, compatibility rules, reported
 * issues, users and the audit log — is built in Phase 4. This page
 * exists so the guard is exercisable end to end.
 * @returns {import("react").JSX.Element} The placeholder dashboard.
 */
export default function AdminDashboardPage() {
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink">Dashboard</h2>
      <p className="mt-2 max-w-2xl text-muted">
        The admin dashboard lands in Phase 4: product and category
        management, compatibility rules, reported data issues, user
        management and the audit log. If you can read this, the admin
        guard is working — only signed-in admins reach this page.
      </p>
    </div>
  );
}
