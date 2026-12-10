import Link from "next/link";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "Disclaimer",
  description:
    "TechBoto provides general technology information for research. Product information, compatibility results and guides are guidance, not guarantees — always confirm important details with the manufacturer.",
  alternates: {
    canonical: "/disclaimer",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Disclaimer — the site's information is general research
 * guidance, not a guarantee. Points to the Terms for the
 * governing liability language.
 * @returns {import("react").ReactElement}
 */
export default function DisclaimerPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Disclaimer"
      intro="TechBoto provides general technology information to help you research products. This page explains what that information is — and what it is not."
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "information-only", label: "Information only" },
        { id: "product-information", label: "Product information" },
        { id: "compatibility-results", label: "Compatibility results" },
        { id: "prices", label: "Prices" },
        { id: "guides-and-articles", label: "Guides and articles" },
        { id: "external-links", label: "External links" },
        { id: "no-professional-advice", label: "No professional advice" },
      ]}
    >
      <PolicySection id="information-only">Information only</PolicySection>
      <PolicyParagraph>
        Everything on TechBoto — product specifications, comparisons,
        compatibility results, guides and blog articles — is general
        information provided to help you research technology products.
        It is not a guarantee that a product will meet your
        requirements, work in your setup, or perform in a particular
        way.
      </PolicyParagraph>

      <PolicySection id="product-information">
        Product information
      </PolicySection>
      <PolicyParagraph>
        Product specifications are gathered from official manufacturer
        sources and each product carries a verification status, as
        described in the{" "}
        <Link href="/data-accuracy" className={linkClass}>
          data accuracy policy
        </Link>
        . Specifications change, manufacturers revise their data, and
        mistakes happen. Always confirm a specification that matters
        to you with the manufacturer before buying. Specifications
        that are not confirmed are shown as “Not specified”, never
        guessed.
      </PolicyParagraph>

      <PolicySection id="compatibility-results">
        Compatibility results
      </PolicySection>
      <PolicyParagraph>
        Compatibility results are computed from explicit rules applied
        to verified specifications. They are guidance to help you
        decide, not a guarantee that a product will work in your
        setup. A result of “Compatible” does not replace checking the
        manufacturer&apos;s own compatibility information. How the
        checks work is explained in full in the{" "}
        <Link href="/compatibility-methodology" className={linkClass}>
          compatibility methodology
        </Link>
        .
      </PolicyParagraph>

      <PolicySection id="prices">Prices</PolicySection>
      <PolicyParagraph>
        TechBoto never displays exact prices. Where a price position
        is shown, it is only relative — cheaper, similarly priced, or
        more expensive than similar products — based on manufacturer
        list prices held in the background data. Those list prices
        change over time and differ between sellers, so a relative
        position is a guide, not a price you will pay.
      </PolicyParagraph>

      <PolicySection id="guides-and-articles">
        Guides and articles
      </PolicySection>
      <PolicyParagraph>
        The{" "}
        <Link href="/guides" className={linkClass}>
          buying guides
        </Link>{" "}
        and{" "}
        <Link href="/blog" className={linkClass}>
          blog articles
        </Link>{" "}
        are informational resources. A guide&apos;s recommendation is
        based on the information available at the time it was written
        and is not a guarantee that a product will suit every person
        or every setup.
      </PolicyParagraph>

      <PolicySection id="external-links">External links</PolicySection>
      <PolicyParagraph>
        TechBoto links to manufacturer websites and other external
        resources. Those sites are independent, with their own terms,
        prices and purchasing processes, and TechBoto is not
        responsible for their content or for anything you buy from
        them. TechBoto is not the seller, manufacturer, distributor
        or warranty provider of the products listed on the site.
      </PolicyParagraph>

      <PolicySection id="no-professional-advice">
        No professional advice
      </PolicySection>
      <PolicyParagraph>
        Nothing on the site is professional advice. In particular,
        assistive-technology content is general information, not
        medical or professional advice — if a choice affects your
        health, independence or access needs, please check it with a
        qualified professional. The full liability position is in the{" "}
        <Link href="/terms" className={linkClass}>
          terms
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
