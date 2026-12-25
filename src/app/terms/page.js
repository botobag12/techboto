import Link from "next/link";
import { SITE } from "@/lib/site-config";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "TechBoto Terms & Conditions — Website Usage and Terms",
  description:
    "The terms governing use of " + SITE.fullName + ": an independent " + SITE.name.toLowerCase() + " information centre and directory — brand profiles, products, comparisons and compatibility, not a store.",
  alternates: {
    canonical: "/terms",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Terms & Conditions — written for TechBoto as it actually is: an
 * independent discovery, research, comparison and compatibility
 * platform, not a seller. The compatibility section lists all FOUR
 * statuses (the brief's §7 lists three, but Conditional exists in
 * the implementation). Governing law is a clearly-marked
 * placeholder: the owner has not confirmed a jurisdiction, and
 * none is invented here.
 * @returns {import("react").ReactElement}
 */
export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Terms & Conditions"
      intro={"Welcome to " + SITE.fullName + ". These Terms & Conditions govern your access to and use of the website, including its " + SITE.name.toLowerCase() + " brand and product directory, comparisons, compatibility tools, buying guides and other available features. By accessing or using the website, you agree to these terms to the extent permitted by applicable law."}
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "about-techboto", label: "1. About TechBoto" },
        { id: "acceptance", label: "2. Acceptance of Terms" },
        { id: "changes", label: "3. Changes to These Terms" },
        { id: "accuracy", label: "4. Website Information and Accuracy" },
        { id: "product-listings", label: "5. Product Listings" },
        { id: "comparisons", label: "6. Product Comparisons" },
        { id: "compatibility", label: "7. Compatibility Checker" },
        { id: "guides", label: "8. Buying Guides and Editorial Content" },
        { id: "affiliates", label: "9. Affiliate Links and External Websites" },
        { id: "intellectual-property", label: "10. Intellectual Property" },
        { id: "acceptable-use", label: "11. Acceptable Use" },
        { id: "user-submissions", label: "12. User Submissions" },
        { id: "privacy", label: "13. Privacy" },
        { id: "availability", label: "14. Website Availability" },
        { id: "disclaimers", label: "15. Disclaimers" },
        { id: "liability", label: "16. Limitation of Liability" },
        { id: "indemnity", label: "17. Indemnity" },
        { id: "governing-law", label: "18. Governing Law and Jurisdiction" },
        { id: "severability", label: "19. Severability" },
        { id: "contact", label: "20. Contact Information" },
      ]}
    >
      <PolicySection id="about-techboto">1. About TechBoto</PolicySection>
      <PolicyParagraph>
        {SITE.fullName} is an independent {SITE.name.toLowerCase()} information
        centre: worldwide brand profiles, {SITE.name.toLowerCase()} products,
        specifications, comparisons, compatibility information,
        educational blogs, buying guides and related research
        resources. It does not sell products, take orders or handle
        payments, and exact prices are never displayed — at most a
        relative price position against similar products.
      </PolicyParagraph>

      <PolicySection id="acceptance">2. Acceptance of Terms</PolicySection>
      <PolicyParagraph>
        By accessing or using the website you agree to these terms to
        the extent permitted by applicable law. If you do not agree,
        please do not use the site. These terms apply to all visitors,
        whether or not they have an account.
      </PolicyParagraph>

      <PolicySection id="changes">3. Changes to These Terms</PolicySection>
      <PolicyParagraph>
        These terms may change as the platform grows — for example,
        when user accounts, saved comparisons or affiliate links
        launch. The “Last updated” date at the top of this page will
        change with any revision, and the latest version displayed
        here is the version that applies.
      </PolicyParagraph>

      <PolicySection id="accuracy">
        4. Website Information and Accuracy
      </PolicySection>
      <PolicyParagraph>
        Product information comes from manufacturer documentation and
        other relevant sources, as described in the{" "}
        <Link href="/data-accuracy" className={linkClass}>
          data accuracy policy
        </Link>
        . Specifications, availability, prices and compatibility
        information can change. Always verify critical details with
        the relevant manufacturer or seller before purchasing.
        Specifications that are not confirmed are shown as “Not
        specified”, never guessed.
      </PolicyParagraph>

      <PolicySection id="product-listings">5. Product Listings</PolicySection>
      <PolicyParagraph>
        Brand and product information is provided for research and
        comparison purposes. Unless explicitly stated otherwise,
        TechBoto is not the manufacturer, seller, distributor or
        warranty provider of any listed brand or product, and a
        listing is not an endorsement by or of the brand. The
        directory has two public tiers: detailed profiles (researched
        editorial in Sanity joined to verified Supabase catalogue
        data) and basic listings (human-approved, source-labelled,
        marked as basic, kept out of search-engine indexes and the
        sitemap, with no compatibility verdict). Discovery staging
        is private and nothing is published automatically. Product
        names, trademarks, logos and manufacturer information belong
        to their respective owners; logos are shown only to identify
        the brand, with provenance recorded. Each detailed product
        carries a verification status.
      </PolicyParagraph>

      <PolicySection id="comparisons">6. Product Comparisons</PolicySection>
      <PolicyParagraph>
        Comparisons are intended to help you understand the
        differences between products. They are based on available
        specifications and documented information, within a single
        product type — a smart lock is compared with smart locks, not
        with cameras — because only products of the same kind can be
        compared fairly. Basic listings are not compared or
        recommended until they graduate to detailed profiles. A comparison is not independent laboratory
        testing, and the final recommendation on a comparison page
        reflects only the specifications shown on that page; it is not
        a judgement about which product is best for you.
      </PolicyParagraph>

      <PolicySection id="compatibility">7. Compatibility Checker</PolicySection>
      <PolicyParagraph>
        Compatibility results are based on available product
        information, specifications and documented compatibility
        rules, as explained in full in the{" "}
        <Link href="/compatibility-methodology" className={linkClass}>
          compatibility methodology
        </Link>
        . Results are classified as:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Compatible</strong> — the
          product meets the requirement.
        </li>
        <li>
          <strong className="text-ink">Conditional</strong> — it
          works, but only under a stated condition, such as needing
          an adapter or a specific setting.
        </li>
        <li>
          <strong className="text-ink">Incompatible</strong> — the
          product does not meet the requirement, or the requirement
          is unsupported in that configuration.
        </li>
        <li>
          <strong className="text-ink">Unknown</strong> — there is
          not enough verified information to establish a reliable
          result.
        </li>
      </ul>
      <PolicyParagraph>
        Compatible does not necessarily guarantee that every feature
        will work in every configuration. Incompatible refers to an
        identified limitation or unsupported configuration. Unknown
        means sufficient information is not available to establish a
        reliable result. Always verify critical compatibility
        requirements with the manufacturer before purchasing.
      </PolicyParagraph>

      <PolicySection id="guides">
        8. Buying Guides and Editorial Content
      </PolicySection>
      <PolicyParagraph>
        Blogs and buying guides are informational resources. They are
        not guarantees of product performance or suitability for every
        individual. Recommendations are based on available information
        and editorial judgement at the time of writing. How articles
        are written, sourced and corrected is explained in the{" "}
        <Link href="/editorial-policy" className={linkClass}>
          editorial policy
        </Link>
        . Where affiliate links exist, they are disclosed as described
        in the{" "}
        <Link href="/affiliate-disclosure" className={linkClass}>
          affiliate disclosure
        </Link>{" "}
        — none exist today.
      </PolicyParagraph>

      <PolicySection id="affiliates">
        9. Affiliate Links and External Websites
      </PolicySection>
      <PolicyParagraph>
        TechBoto has no affiliate relationships and no affiliate links
        today. It may participate in affiliate programmes in the
        future; if it does, some external links may generate a
        commission without additional cost to the visitor, and those
        links will be clearly marked where they appear. External
        websites operate independently and have their own terms,
        policies, pricing and purchasing processes. A link to an
        external site is not an endorsement of that site, and TechBoto
        is not responsible for its content or for anything you buy
        from it.
      </PolicyParagraph>

      <PolicySection id="intellectual-property">
        10. Intellectual Property
      </PolicySection>
      <PolicyParagraph>
        Original TechBoto content, design elements, graphics, branding
        and website materials are protected by applicable intellectual
        property laws. You may use the website for personal,
        non-commercial research. You may not copy, redistribute or
        exploit the site&apos;s content or materials without
        permission, beyond what the law allows for personal use.
        Product trademarks, brand logos and manufacturer-owned
        materials remain the property of their respective owners.
        TechBoto claims no ownership of third-party trademarks,
        logos or product photographs. Manufacturer product photos
        and brand logos are used editorially to identify products
        and brands, with their source and basis for use recorded,
        and are removed promptly if a brand raises a legitimate
        objection; where no logo is cleared, a neutral initial tile
        is shown instead.
      </PolicyParagraph>

      <PolicySection id="acceptable-use">11. Acceptable Use</PolicySection>
      <PolicyParagraph>
        When using the site, you must not:
      </PolicyParagraph>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>Attempt unauthorised access to the site or its systems.</li>
        <li>
          Disrupt website functionality or interfere with other
          people&apos;s use of it.
        </li>
        <li>
          Introduce malicious code or attempt to probe the site for
          vulnerabilities.
        </li>
        <li>
          Abuse website forms or systems, including submitting false
          reports about product data.
        </li>
        <li>
          Scrape or harvest information in ways prohibited by
          applicable law or by the site&apos;s technical restrictions.
        </li>
        <li>Misrepresent yourself or impersonate another person.</li>
        <li>Violate applicable laws.</li>
        <li>Infringe intellectual property rights.</li>
      </ul>
      <PolicyParagraph>
        Public write endpoints are rate-limited. Misuse may lead to
        your access being restricted.
      </PolicyParagraph>

      <PolicySection id="user-submissions">12. User Submissions</PolicySection>
      <PolicyParagraph>
        If you submit feedback, corrections or other information —
        for example, through the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>{" "}
        — we may use it to review, respond to and correct the site,
        including publishing a correction based on what you reported.
        You keep ownership of what you submit; you give us only the
        rights reasonably needed to review it, respond to it, and use
        it to fix or improve the site. Do not submit information you
        do not have the right to share, and do not submit personal
        information about other people.
      </PolicyParagraph>

      <PolicySection id="privacy">13. Privacy</PolicySection>
      <PolicyParagraph>
        Personal information is handled according to the{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>
        , which explains what is collected, how it is used, and your
        rights. By using the site you agree to that handling as
        described there.
      </PolicyParagraph>

      <PolicySection id="availability">
        14. Website Availability
      </PolicySection>
      <PolicyParagraph>
        TechBoto aims to maintain website availability, but does not
        guarantee uninterrupted access. The site may be unavailable
        during maintenance, or because of factors outside our control,
        such as a hosting or network outage.
      </PolicyParagraph>

      <PolicySection id="disclaimers">15. Disclaimers</PolicySection>
      <PolicyParagraph>
        The website provides informational content. Technology
        information should not be interpreted as a guarantee that a
        product will meet a particular user&apos;s requirements. Users
        should verify important information with manufacturers and
        sellers before purchasing. See the{" "}
        <Link href="/disclaimer" className={linkClass}>
          disclaimer
        </Link>{" "}
        for the full statement.
      </PolicyParagraph>

      <PolicySection id="liability">
        16. Limitation of Liability
      </PolicySection>
      <PolicyParagraph>
        To the extent permitted by applicable law, TechBoto is not
        liable for decisions made from the information on the site,
        for a manufacturer changing a specification or price, or for a
        product not working in your particular setup. This limitation
        covers the informational nature of the service — it does not
        attempt to exclude liability where the law does not permit
        exclusion, including liability for death or personal injury
        caused by negligence, fraud, or any other liability that
        cannot legally be limited. Nothing in these terms affects
        your statutory rights as a consumer where those apply.
      </PolicyParagraph>

      <PolicySection id="indemnity">17. Indemnity</PolicySection>
      <PolicyParagraph>
        If your misuse of the site causes us loss — for example, by
        submitting information you had no right to share, or by
        breaking the acceptable-use rules in section 11 — you agree
        to compensate us for the loss and costs reasonably arising
        from that misuse, to the extent permitted by applicable law.
        This covers losses caused by your actions, not losses caused
        by us.
      </PolicyParagraph>

      <PolicySection id="governing-law">
        18. Governing Law and Jurisdiction
      </PolicySection>
      <PolicyParagraph>
        <strong className="text-ink">
          To be confirmed by the owner.
        </strong>{" "}
        The governing law and jurisdiction for these terms have not
        yet been confirmed, because the operating legal entity has not
        been established. No jurisdiction is assumed here — not the
        United States, not the United Kingdom, and no other — simply
        because those are the site&apos;s primary audiences. This
        section will be completed once the owner confirms the legal
        entity and the intended governing law.
      </PolicyParagraph>

      <PolicySection id="severability">19. Severability</PolicySection>
      <PolicyParagraph>
        If any provision of these terms is found unenforceable, the
        remaining provisions continue in effect to the extent legally
        permitted, and the unenforceable provision will be read as
        narrowly as needed for the rest to stand.
      </PolicyParagraph>

      <PolicySection id="contact">20. Contact Information</PolicySection>
      <PolicyParagraph>
        For questions about these terms, or about anything on the
        site, please{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>
        . The contact page lists the current ways to reach TechBoto.
        No business address, registered entity or telephone number is
        stated here, because none has been established for
        publication. You can also read more about what TechBoto is on
        the{" "}
        <Link href="/about" className={linkClass}>
          about page
        </Link>
        .
      </PolicyParagraph>
    </PolicyPage>
  );
}
