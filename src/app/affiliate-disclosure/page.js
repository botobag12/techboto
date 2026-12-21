import Link from "next/link";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "Affiliate Disclosure",
  description:
    "TechBoto has no affiliate relationships and no affiliate links today. How affiliate links would be disclosed if that ever changes.",
  alternates: {
    canonical: "/affiliate-disclosure",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Affiliate Disclosure — genuine and current: TechBoto has no
 * affiliate relationships and earns no commissions. If that ever
 * changes, this page and the affected links will say so clearly.
 * @returns {import("react").ReactElement}
 */
export default function AffiliateDisclosurePage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Affiliate Disclosure"
      intro="This page explains whether TechBoto earns money when you follow a link from the site and buy something. The short answer: it does not — there are no affiliate relationships and no affiliate links on the site today."
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "what-affiliate-links-are", label: "What affiliate links are" },
        { id: "our-current-position", label: "Our current position" },
        { id: "if-that-changes", label: "If that ever changes" },
        { id: "external-links", label: "External links" },
        { id: "questions", label: "Questions" },
      ]}
    >
      <PolicySection id="what-affiliate-links-are">
        What affiliate links are
      </PolicySection>
      <PolicyParagraph>
        An affiliate link is a link to a seller that pays the linking
        site a commission if a visitor follows it and buys something.
        The commission is usually paid by the seller and does not
        change the price the visitor pays — but the link still creates
        a financial interest in the recommendation, which is why it
        must be disclosed.
      </PolicyParagraph>

      <PolicySection id="our-current-position">
        Our current position
      </PolicySection>
      <PolicyParagraph>
        TechBoto has no affiliate relationships with any retailer,
        marketplace or affiliate network, and there are no affiliate
        links anywhere on the site. We earn no commissions from the
        brands or products listed, no listing — basic or detailed —
        is placed or recommended because a seller paid for it, and
        exact prices are never displayed. Brand and product pages
        link to the manufacturer&apos;s own website as the source of
        the data — those are source links, not affiliate links. See the{" "}
        <Link href="/terms" className={linkClass}>
          terms
        </Link>{" "}
        for the same statement in the site&apos;s governing terms.
      </PolicyParagraph>

      <PolicySection id="if-that-changes">If that ever changes</PolicySection>
      <PolicyParagraph>
        If TechBoto joins an affiliate programme in the future — for
        example, a network such as Awin — this page will be updated
        before any affiliate link goes live, and each affiliate link
        will be clearly marked where it appears, so you can tell which
        links earn a commission and which do not. Affiliate links
        would never decide which products are listed, how products
        are compared, or what a compatibility check concludes.
      </PolicyParagraph>

      <PolicySection id="external-links">External links</PolicySection>
      <PolicyParagraph>
        Links to manufacturer websites, retailers and other external
        resources open sites that TechBoto does not control. Those
        sites have their own terms, privacy practices, prices and
        purchasing processes. A link to a seller is not an endorsement
        of that seller, and TechBoto is not the seller of any product
        displayed on the site.
      </PolicyParagraph>

      <PolicySection id="questions">Questions</PolicySection>
      <PolicyParagraph>
        If you have a question about how TechBoto is funded or whether
        a particular link earns a commission, please{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>
        . You can also read how the site works on the{" "}
        <Link href="/about" className={linkClass}>
          about page
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
