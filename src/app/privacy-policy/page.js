import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Privacy policy",
  description:
    "What personal data TechBoto collects, what it never collects, and how rate limiting and logs handle your information.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

/**
 * Privacy policy — grounded in SECURITY.md: minimum personal data
 * (email, display name, optional country code), no browsing-behaviour
 * tracking beyond anonymous aggregated analytics (only if added later,
 * with a privacy review), hashed rate-limit keys with raw IPs never
 * stored, and no personal data in server logs. Accounts do not exist
 * yet, so the account-data paragraphs describe what happens when
 * they launch, not what happens today.
 * @returns {import("react").ReactElement}
 */
export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Privacy policy" }]}
      />
      <p className="eyebrow mt-6">Legal</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: December 2026.</p>

      <p className="mt-4 leading-relaxed text-muted">
        TechBoto collects the minimum personal data needed to run the
        platform, and nothing more. This policy explains what that is.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Browsing without an account</h2>
      <p className="mt-4 leading-relaxed text-muted">
        You can browse categories, products, comparisons and guides
        without signing in and without giving us any personal
        information. We do not track your browsing behaviour. If
        anonymous, aggregated analytics are ever added, they will
        require a privacy review first and this policy will be updated
        before they go live.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Accounts (coming later)</h2>
      <p className="mt-4 leading-relaxed text-muted">
        User accounts do not exist yet. When they launch, the only
        personal data collected will be an email address, a display
        name, and an optional country code — the minimum needed for
        saved comparisons, saved device profiles and saved
        compatibility checks. Your saved items will be visible only to
        you, and you will be able to delete your account and its data.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Rate limiting and logs</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Public write endpoints (such as reporting incorrect information
        and running compatibility checks) are rate-limited to prevent
        abuse. The limiter stores only a hashed identifier — a raw IP
        address is never stored — and rate-limit records are pruned
        after 24 hours. Server logs contain request identifiers and
        outcomes only; they contain no personal data and no credentials.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Cookies</h2>
      <p className="mt-4 leading-relaxed text-muted">
        The site uses session cookies for sign-in once accounts exist.
        There are no advertising or tracking cookies. See the{" "}
        <a href="/cookie-policy" className="text-brand hover:underline">
          cookie policy
        </a>{" "}
        for the full list.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Changes to this policy</h2>
      <p className="mt-4 leading-relaxed text-muted">
        If this policy changes — for example, when accounts or analytics
        launch — the “Last updated” date above will change and the new
        version will apply from that date.
      </p>
    </div>
  );
}
