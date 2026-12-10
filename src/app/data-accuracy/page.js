import Link from "next/link";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "Data Accuracy Policy",
  description:
    "How TechBoto gathers product data from official manufacturer sources, how verification works, what 'Not specified' means, and how errors are corrected.",
  alternates: {
    canonical: "/data-accuracy",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Data Accuracy Policy — how product information is gathered,
 * verified and corrected, and where its limits are. Grounded in
 * the real implementation: manufacturer sources, verification
 * statuses, the publish gate, and "Not specified" for unconfirmed
 * values.
 * @returns {import("react").ReactElement}
 */
export default function DataAccuracyPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Data Accuracy Policy"
      intro="TechBoto's value is accurate information. This page explains where product data comes from, how it is checked, what the verification labels mean, and what happens when something is wrong."
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "how-we-gather-data", label: "How we gather data" },
        { id: "verification", label: "Verification" },
        { id: "not-specified", label: "What “Not specified” means" },
        { id: "prices", label: "Prices" },
        { id: "compatibility-data", label: "Compatibility data" },
        { id: "what-can-still-be-wrong", label: "What can still be wrong" },
        { id: "how-we-fix-errors", label: "How we fix errors" },
        { id: "what-we-dont-do", label: "What we don’t do" },
      ]}
    >
      <PolicySection id="how-we-gather-data">
        How we gather data
      </PolicySection>
      <PolicyParagraph>
        Product data comes from official manufacturer websites,
        specification sheets and manuals — publicly available
        information, used only where it is allowable. Every
        specification value traces to a recorded source, so any fact
        on a product page can be traced back to where it came from.
        We do not copy specification data from competing comparison
        sites, and we do not scrape sources whose terms prohibit it.
      </PolicyParagraph>

      <PolicySection id="verification">Verification</PolicySection>
      <PolicyParagraph>
        Every product carries a verification status: unverified,
        pending, verified or disputed. A product is only published
        once it is verified, has at least one recorded source, and —
        where it has a primary image — that image is cleared for the
        editorial use described on the page. Products are added as
        they are verified, so the catalogue grows over time rather
        than starting with unchecked entries.
      </PolicyParagraph>

      <PolicySection id="not-specified">
        What “Not specified” means
      </PolicySection>
      <PolicyParagraph>
        Where a specification cannot be confirmed from an allowed
        source, it is left empty and shown as “Not specified”. A
        missing value is never estimated, interpolated or filled in
        from a guess, and it never counts for or against a product in
        a comparison. In a compatibility check, a missing value makes
        the affected feature Unknown — never Compatible.
      </PolicyParagraph>

      <PolicySection id="prices">Prices</PolicySection>
      <PolicyParagraph>
        Prices in the background data are manufacturer list prices
        recorded when the product was gathered. They change over time
        and differ between sellers, so they are time-sensitive: check
        the current price with the seller before buying. Exact prices
        are never displayed on the site — only a relative position
        against similar products.
      </PolicyParagraph>

      <PolicySection id="compatibility-data">
        Compatibility data
      </PolicySection>
      <PolicyParagraph>
        Compatibility is checked by explicit, versioned rules applied
        to verified specifications — not by guesswork. Active rule
        versions are never edited in place; a change creates a new
        version, so a past result can always be traced to the rules
        that produced it. How the checks work is explained in full in
        the{" "}
        <Link href="/compatibility-methodology" className={linkClass}>
          compatibility methodology
        </Link>
        .
      </PolicyParagraph>

      <PolicySection id="what-can-still-be-wrong">
        What can still be wrong
      </PolicySection>
      <PolicyParagraph>
        Even with sourcing and verification, information can be out of
        date: manufacturers revise specifications, discontinue
        products, and change prices. Some specifications cannot yet be
        represented exactly in our data — for example, where a
        standard has no value in our definitions — and in those cases
        the value is omitted rather than forced into a wrong one.
        Availability shown anywhere on the site is a guide, not a
        live stock check.
      </PolicyParagraph>

      <PolicySection id="how-we-fix-errors">How we fix errors</PolicySection>
      <PolicyParagraph>
        If you spot an error, please report it through the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>{" "}
        — tell us the product, what is wrong, and a source if you
        have one. Reports are checked against the manufacturer&apos;s
        own information, and genuine corrections are fixed. Buying
        guides are refreshed when the products or facts in them change,
        rather than being replaced with a new page.
      </PolicyParagraph>

      <PolicySection id="what-we-dont-do">What we don’t do</PolicySection>
      <PolicyParagraph>
        We do not invent specifications, prices, test results,
        ratings or guarantees. We do not present AI-generated
        illustrations as product photographs, and we do not claim
        that every product has been independently tested — our
        checking is source verification against manufacturer
        documentation, as described on the{" "}
        <Link href="/methodology" className={linkClass}>
          methodology page
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
