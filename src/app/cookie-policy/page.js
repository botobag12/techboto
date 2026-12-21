import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Cookie policy",
  description:
    "Which cookies TechBoto uses: session cookies for sign-in only, no advertising or tracking cookies.",
  alternates: {
    canonical: "/cookie-policy",
  },
};

/**
 * Cookie policy — grounded in SECURITY.md: sessions are cookie-based
 * (Supabase SSR) once accounts exist, there is no advertising or
 * tracking cookie, and any future analytics requires a privacy review
 * and a policy update first.
 * @returns {import("react").ReactElement}
 */
export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Cookie policy" }]}
      />
      <p className="eyebrow mt-6">Legal</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Cookie policy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: December 2026.</p>

      <p className="mt-4 leading-relaxed text-muted">
        TechBoto uses as few cookies as possible. This policy lists
        them all.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Session cookies</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Administrator sign-in sessions are kept in cookies so the
        site can remember that an admin is signed in; the same will
        apply to user accounts if they launch. These cookies are
        strictly necessary for signed-in use, hold no advertising or
        tracking information, and ordinary browsing without signing
        in sets no session cookie.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">What we do not use</h2>
      <p className="mt-4 leading-relaxed text-muted">
        There are no advertising cookies and no third-party tracking
        cookies on the site. Rate limiting does not use cookies: it
        stores only a hashed identifier, never a raw IP address.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">If analytics are added</h2>
      <p className="mt-4 leading-relaxed text-muted">
        No analytics run on the site today. If privacy-friendly
        analytics are ever added, they will be daily aggregates by
        site section only — no cookies, IP addresses, user agents or
        visitor identifiers — they will require a privacy review
        first, and this policy — and the{" "}
        <a href="/privacy-policy" className="text-brand hover:underline">
          privacy policy
        </a>{" "}
        — will be updated before they go live.
      </p>
    </div>
  );
}
