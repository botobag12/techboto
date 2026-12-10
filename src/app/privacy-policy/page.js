import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Privacy policy",
  description:
    "What personal data TechBoto collects, what it never collects, how your comparison tray and compatibility checks are handled, and how to ask us to delete your data.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Privacy policy — grounded in SECURITY.md: minimum personal data
 * (email, display name, optional country code), no browsing-behaviour
 * tracking beyond anonymous aggregated analytics (only if added later,
 * with a privacy review), hashed rate-limit keys with raw IPs never
 * stored, and no personal data in server logs. Accounts do not exist
 * yet, so the account-data paragraphs describe what happens when
 * they launch, not what happens today. The comparison tray lives in
 * the visitor's own browser (localStorage), not on our servers.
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
        platform, and nothing more. We do not sell personal data, share
        it for advertising, or track you around the web. This policy
        explains what we collect, why, and what you can do about it.
        If anything here is unclear,{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>{" "}
        and we will explain it.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Browsing without an account</h2>
      <p className="mt-4 leading-relaxed text-muted">
        You can{" "}
        <Link href="/categories" className={linkClass}>
          browse categories
        </Link>
        , products,{" "}
        <Link href="/compare" className={linkClass}>
          comparisons
        </Link>{" "}
        and{" "}
        <Link href="/guides" className={linkClass}>
          guides
        </Link>{" "}
        without signing in and without giving us any personal
        information. We do not track your browsing behaviour. If
        anonymous, aggregated analytics are ever added, they will
        require a privacy review first and this policy will be updated
        before they go live.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        When you contact us
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        If you write to us by email, phone or WhatsApp, we receive the
        contact details you use and the contents of your message. We
        use them only to reply to you and to act on what you report —
        for example, to correct a product specification or answer a
        question about compatibility. We do not share your messages
        with anyone else, and we keep them only as long as needed to
        deal with them.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Compatibility checks</h2>
      <p className="mt-4 leading-relaxed text-muted">
        A{" "}
        <Link href="/compatibility" className={linkClass}>
          compatibility check
        </Link>{" "}
        uses the device details you enter to run that check. Those
        details are not connected to your identity. If you are signed
        in and choose to save a device or a check, it is stored under
        your account and visible only to you.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Your comparison tray</h2>
      <p className="mt-4 leading-relaxed text-muted">
        The products you add to a comparison are stored in your own
        browser, not on our servers. Clearing your browser data removes
        them, and they are never sent to us unless you share a
        comparison link with someone yourself.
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
        <Link href="/cookie-policy" className={linkClass}>
          cookie policy
        </Link>{" "}
        for the full list.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Who helps run the site
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        A small number of services help run TechBoto: Supabase hosts
        the product database and sign-in, Sanity hosts the guides and
        blog articles, and Vercel hosts the website itself. They
        process data only as needed to run the site, and only under
        their own privacy commitments. We do not give your data to
        advertisers or data brokers.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">How long we keep data</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Rate-limit records are deleted after 24 hours. Messages you
        send us are kept only as long as needed to deal with them.
        Account data, once accounts exist, is kept while your account
        is active and deleted when you delete your account.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Your choices and rights</h2>
      <p className="mt-4 leading-relaxed text-muted">
        You can ask us what personal data we hold about you, ask us to
        correct it, or ask us to delete it. To do any of these,{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>{" "}
        and tell us what you would like. You can also browse the site
        without an account and without giving us any personal
        information at all.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Children</h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is a general product-information service and is not
        directed at children. We do not knowingly collect personal data
        from children. If you believe a child has shared personal data
        with us, please{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>{" "}
        and we will delete it.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Changes to this policy</h2>
      <p className="mt-4 leading-relaxed text-muted">
        If this policy changes — for example, when accounts or analytics
        launch — the “Last updated” date above will change and the new
        version will apply from that date. The{" "}
        <Link href="/terms" className={linkClass}>
          terms of use
        </Link>{" "}
        sit alongside this policy and explain the rules for using the
        site.
      </p>
    </div>
  );
}
