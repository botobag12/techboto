import Link from "next/link";
import { SITE } from "@/lib/site-config";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "TechBoto Privacy Policy — How We Handle Your Information",
  description:
    "How TechBoto collects, uses, stores and shares information: what we collect, the services that help run the site, cookies, retention, and your privacy rights in the United States and United Kingdom.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Privacy Policy — written specifically for TechBoto's actual
 * implementation. Only services that are genuinely connected are
 * named (Supabase, Sanity, Vercel).
 * Google Analytics, Search Console, advertising and affiliate
 * networks are NOT connected and are stated as not used. User
 * accounts, saved products and recently-viewed features do not
 * exist yet and are described as planned, never as live. No
 * company name, DPO or registration number is invented.
 * @returns {import("react").ReactElement}
 */
export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="At TechBoto, we respect your privacy and aim to be transparent about how information is collected, used, stored and shared when you visit or interact with our website. This policy explains what information may be collected, why it is needed, how it is handled and what choices may be available to you."
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "introduction", label: "1. Introduction" },
        { id: "information-we-collect", label: "2. Information We Collect" },
        { id: "how-we-use-information", label: "3. How We Use Information" },
        { id: "cookies", label: "4. Cookies and Similar Technologies" },
        { id: "third-party-services", label: "5. Third-Party Services" },
        { id: "data-sharing", label: "6. Data Sharing" },
        { id: "data-retention", label: "7. Data Retention" },
        { id: "data-security", label: "8. Data Security" },
        {
          id: "international-transfers",
          label: "9. International Data Transfers",
        },
        { id: "us-rights", label: "10. United States Privacy Rights" },
        { id: "uk-rights", label: "11. United Kingdom Privacy Rights" },
        { id: "childrens-privacy", label: "12. Children’s Privacy" },
        { id: "third-party-websites", label: "13. Third-Party Websites" },
        { id: "changes", label: "14. Changes to This Policy" },
        { id: "contact", label: "15. Contact Regarding Privacy" },
      ]}
    >
      <PolicySection id="introduction">1. Introduction</PolicySection>
      <PolicyParagraph>
        This policy covers the {SITE.fullName} website — an
        independent {SITE.name.toLowerCase()} information centre and directory of
        brands and products, with comparisons and compatibility
        tools. It applies to everyone who visits or interacts with
        the site, whether or not they have an account. TechBoto is
        the name of the website; no registered legal company name is
        stated here, because none has been established for publication
        yet. Where this policy says “we” or “us”, it means the people
        who operate TechBoto.
      </PolicyParagraph>

      <PolicySection id="information-we-collect">
        2. Information We Collect
      </PolicySection>
      <PolicyParagraph>
        We collect the minimum information needed to run the site, and
        only in the ways described here:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Contact information you send us.</strong>{" "}
          If you write to us through the{" "}
          <Link href="/contact" className={linkClass}>
            contact page
          </Link>{" "}
          — by email, phone or WhatsApp — we receive the contact
          details you use and the contents of your message.
        </li>
        <li>
          <strong className="text-ink">Account information, when accounts exist.</strong>{" "}
          Signing in is currently only for site administrators, whose
          accounts hold an email address and a display name. User
          accounts do not exist yet; when they launch, the only
          personal data collected will be an email address, a display
          name, and an optional country code.
        </li>
        <li>
          <strong className="text-ink">Compatibility check details.</strong>{" "}
          A compatibility check uses the device details you enter to
          run that check. Those details are not connected to your
          identity, and a stored check contains specification values
          only — no names, emails, IP addresses or free-text
          identifiers.
        </li>
        <li>
          <strong className="text-ink">Comparison tray.</strong>{" "}
          The products you add to a comparison are stored in your own
          browser, not on our servers.
        </li>
        <li>
          <strong className="text-ink">Technical and rate-limit information.</strong>{" "}
          Public write endpoints (such as compatibility checks and
          issue reports) are rate-limited to prevent abuse.
          The limiter stores only a hashed identifier — a raw IP
          address is never stored. Server logs contain request
          identifiers and outcomes only; they contain no personal
          data and no credentials.
        </li>
      </ul>
      <PolicyParagraph>
        We do not collect sensitive personal information, and we do
        not track your browsing behaviour. We do not run analytics
        today — no analytics cookies, no per-visitor tracking — and
        there is no advertising or affiliate tracking on the site.
        Directory discovery data is about brands and products, not
        about visitors. If privacy-friendly analytics are ever added,
        they will be daily aggregates by site section only (no
        cookies, IP addresses, user agents or visitor identifiers),
        and this policy will be updated before they go live.
      </PolicyParagraph>

      <PolicySection id="how-we-use-information">
        3. How We Use Information
      </PolicySection>
      <PolicyParagraph>
        Information is used only for the purposes described here:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>Operating and maintaining the website.</li>
        <li>
          Responding to your inquiries and acting on corrections you
          report.
        </li>
        <li>
          Providing account functionality, where applicable — today
          that means administrator sign-in only.
        </li>
        <li>Running compatibility checks you ask for.</li>
        <li>
          Preventing spam, abuse and security incidents, including
          rate limiting and spam protection on public write endpoints.
        </li>
        <li>Maintaining website reliability.</li>
        <li>Meeting applicable legal obligations.</li>
      </ul>
      <PolicyParagraph>
        We do not use your information to show you advertising, and we
        do not sell personal information.
      </PolicyParagraph>

      <PolicySection id="cookies">
        4. Cookies and Similar Technologies
      </PolicySection>
      <PolicyParagraph>
        Cookies are small files stored in your browser. This is how
        TechBoto uses them:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Essential cookies.</strong>{" "}
          Session cookies for administrator sign-in today, and for
          user accounts if they launch. The site needs these to keep
          a signed-in user signed in; ordinary browsing sets none.
        </li>
        <li>
          <strong className="text-ink">Functional storage.</strong>{" "}
          Your comparison tray is kept in your browser&apos;s local
          storage so it survives between visits on the same device.
          Clearing your browser data removes it.
        </li>
        <li>
          <strong className="text-ink">Analytics cookies.</strong>{" "}
          None. We do not use analytics cookies.
        </li>
        <li>
          <strong className="text-ink">Advertising cookies and affiliate tracking.</strong>{" "}
          None. We do not use advertising cookies or affiliate
          tracking technologies.
        </li>
      </ul>
      <PolicyParagraph>
        You can control cookies through your browser settings —
        including blocking or deleting them — though blocking essential
        cookies may stop sign-in from working. See the{" "}
        <Link href="/cookie-policy" className={linkClass}>
          cookie policy
        </Link>{" "}
        for the full list. We do not operate a consent banner, because
        the site sets no non-essential cookies that would require one.
      </PolicyParagraph>

      <PolicySection id="third-party-services">
        5. Third-Party Services
      </PolicySection>
      <PolicyParagraph>
        A small number of services help run TechBoto. Only the
        services below are connected; each processes data only as
        needed to run the site:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Supabase</strong> — hosts the
          structured catalogue (brands, products, specifications,
          compatibility rules, directory staging) and sign-in.
        </li>
        <li>
          <strong className="text-ink">Sanity</strong> — hosts the
          editorial content: detailed brand and product profiles,
          guides and blog articles.
        </li>
        <li>
          <strong className="text-ink">Vercel</strong> — hosts the
          website itself.
        </li>
      </ul>
      <PolicyParagraph>
        We do not use Google Analytics, advertising networks or
        affiliate networks. Google Search Console is a website
        management and search performance service we may use to see
        how the site appears in search results; it does not collect
        visitor-level personal information through the website.
      </PolicyParagraph>

      <PolicySection id="data-sharing">6. Data Sharing</PolicySection>
      <PolicyParagraph>
        Information may be shared only in these situations:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          With the service providers listed above, only as needed to
          run the site.
        </li>
        <li>
          With infrastructure providers that host those services, under
          their own privacy commitments.
        </li>
        <li>
          With legal authorities, where legally required to do so.
        </li>
      </ul>
      <PolicyParagraph>
        We do not sell personal information, and we do not share it
        with advertisers or affiliate partners — there are none. We
        do not promise that data can never be disclosed in any
        circumstance; the situations above are the ones that apply to
        how the site actually works.
      </PolicyParagraph>

      <PolicySection id="data-retention">7. Data Retention</PolicySection>
      <PolicyParagraph>
        Information is kept only as long as reasonably necessary for
        the purposes described in this policy, subject to applicable
        legal requirements and legitimate operational needs. The one
        specific period established today is that rate-limit records
        are deleted after 24 hours. Messages you send us are kept
        only as long as needed to deal with them. Account data, once
        user accounts exist, is kept while the account is active and
        deleted when you delete your account.
      </PolicyParagraph>

      <PolicySection id="data-security">8. Data Security</PolicySection>
      <PolicyParagraph>
        We use reasonable technical and organisational measures to
        protect information: access to the database and administration
        is restricted to authorised administrators, credentials are
        kept out of the public code, public write endpoints are
        rate-limited, and raw IP addresses are never stored. No
        system can be promised to be completely secure, and we do not
        claim that ours is — but the measures above reflect how the
        site is actually run.
      </PolicyParagraph>

      <PolicySection id="international-transfers">
        9. International Data Transfers
      </PolicySection>
      <PolicyParagraph>
        TechBoto primarily serves readers in the United States and
        the United Kingdom, and uses international service providers
        to run the site, so information may be processed in more than
        one country. Those providers process data under their own
        privacy commitments and the safeguards they provide for
        cross-border processing. We do not state specific data hosting
        locations, because they depend on the providers&apos;
        infrastructure and can change.
      </PolicyParagraph>

      <PolicySection id="us-rights">
        10. United States Privacy Rights
      </PolicySection>
      <PolicyParagraph>
        United States privacy law is state-by-state, and not every
        state privacy statute applies to every website — whether one
        applies depends on the business, where it operates, and
        thresholds such as how many residents&apos; data it handles.
        TechBoto does not claim to be subject to every state privacy
        law. Where an applicable US state law gives you rights, those
        may include access to the personal information held about
        you, correction of inaccurate information, deletion, data
        portability, opting out of certain processing such as the sale
        of personal information (which TechBoto does not do), and
        non-discrimination for exercising your rights. Some laws also
        allow requests through an authorised agent. To make a request,
        use the contact method in section 15 and say which right you
        are exercising and which state you are in, so we can check
        what applies.
      </PolicyParagraph>

      <PolicySection id="uk-rights">
        11. United Kingdom Privacy Rights
      </PolicySection>
      <PolicyParagraph>
        For readers in the United Kingdom, relevant requirements
        include the UK GDPR and the Data Protection Act 2018. Your
        rights may include access to the personal data held about you,
        rectification of inaccurate data, erasure, restriction of
        processing, data portability, and objection to processing —
        including objection to any automated decision-making, which
        TechBoto does not use to make decisions about individuals.
        To raise a privacy request, use the contact method in section
        15. No Data Protection Officer has been appointed and no ICO
        registration number is claimed, because neither has been
        established.
      </PolicyParagraph>

      <PolicySection id="childrens-privacy">
        12. Children’s Privacy
      </PolicySection>
      <PolicyParagraph>
        TechBoto is a general product-information service and is not
        directed at children. We do not knowingly collect personal
        information from children where that is prohibited by
        applicable law, and we operate no age-verification system. If
        you believe a child has shared personal information with us,
        please contact us using the method in section 15 and we will
        delete it.
      </PolicyParagraph>

      <PolicySection id="third-party-websites">
        13. Third-Party Websites
      </PolicySection>
      <PolicyParagraph>
        TechBoto links to manufacturer websites, retailers and other
        external resources. Those websites have their own privacy
        practices, and you should review their policies before giving
        them your information. This policy covers only the TechBoto
        website.
      </PolicyParagraph>

      <PolicySection id="changes">14. Changes to This Policy</PolicySection>
      <PolicyParagraph>
        This policy may be updated — for example, when user accounts
        or analytics launch. When it changes, the “Last updated” date
        at the top of this page will change and the new version will
        apply from that date.
      </PolicyParagraph>

      <PolicySection id="contact">
        15. Contact Regarding Privacy
      </PolicySection>
      <PolicyParagraph>
        To ask about this policy, ask what personal data we hold about
        you, or ask us to correct or delete it, please{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>
        . The contact page lists the current ways to reach us. How
        the site is used is governed by the{" "}
        <Link href="/terms" className={linkClass}>
          terms
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
