import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Terms",
  description:
    "The terms for using TechBoto: an independent product discovery platform, not a store, with sourced specifications, relative prices only, and rule-based compatibility results that are guidance, not a guarantee.",
  alternates: {
    canonical: "/terms",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Terms page — plain-language terms for an independent discovery
 * platform: no sales, no exact prices, no affiliate links yet,
 * sourced data with a verification status, and compatibility results
 * as guidance from explicit rules, not a guarantee. Nothing here
 * claims a certification, partnership or permission that does not
 * exist.
 * @returns {import("react").ReactElement}
 */
export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Terms" }]}
      />
      <p className="eyebrow mt-6">Legal</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Terms</h1>
      <p className="mt-2 text-sm text-muted">Last updated: December 2026.</p>

      <p className="mt-4 leading-relaxed text-muted">
        These terms explain the rules for using TechBoto. By using the
        site, you agree to them. If you do not agree, please do not use
        the site. The{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>{" "}
        sits alongside these terms and explains how your personal data
        is handled.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">What TechBoto is</h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is an independent technology product discovery,
        comparison and compatibility platform. It is not a store: it
        does not sell products, take orders, or handle payments. It
        exists to help you research products and decide for yourself —
        what you buy, and where you buy it, is entirely your choice.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Using the site</h2>
      <p className="mt-4 leading-relaxed text-muted">
        You may use the site for personal research:{" "}
        <Link href="/categories" className={linkClass}>
          browse categories
        </Link>
        ,{" "}
        <Link href="/search" className={linkClass}>
          search for products
        </Link>
        , compare specifications, check compatibility, and read the{" "}
        <Link href="/guides" className={linkClass}>
          guides
        </Link>{" "}
        and{" "}
        <Link href="/blog" className={linkClass}>
          blog
        </Link>
        . Do not misuse the site: do not attempt to scrape its content
        in bulk, probe it for vulnerabilities, interfere with other
        people&apos;s use of it, or submit false reports about product
        data. Public write endpoints are rate-limited, and misuse may
        lead to your access being restricted.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Product information</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product specifications are gathered from official manufacturer
        sources and each product carries a verification status. We work
        to keep the information accurate and up to date, but
        specifications change, manufacturers revise their data, and
        mistakes happen. Products are added as they are verified, and
        the catalogue changes over time. Always confirm a specification
        that matters to you with the manufacturer before buying.
        Specifications that are not confirmed are shown as “Not
        specified”, never guessed. If you spot an error, please report
        it through the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>{" "}
        so it can be checked and fixed.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Prices</h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto never displays exact prices. Where a price position is
        shown, it is only relative — cheaper, similarly priced, or more
        expensive than similar products — based on manufacturer list
        prices held in the background data. Those list prices change
        over time and differ between sellers, so a relative position is
        a guide to how products sit against each other, not a price you
        will pay. Nothing on the site is an offer to sell.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Comparisons</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Comparisons run within a single product type — a camera is
        compared with cameras, not with lenses — because only products
        of the same kind can be compared fairly. The final
        recommendation on a comparison page reflects only the
        specifications shown on that page; it is not a judgement about
        which product is best for you.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Compatibility results</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Compatibility results are computed from explicit rules applied
        to verified specifications. They are guidance to help you
        decide, not a guarantee that a product will work in your setup.
        A result of “Compatible” does not replace checking the
        manufacturer’s own compatibility information, and a fit score —
        where shown — is a weighted summary of the features that could
        be checked, not a probability that the product will work. Read
        how the checks work on the{" "}
        <Link href="/methodology" className={linkClass}>
          methodology page
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Guides and articles</h2>
      <p className="mt-4 leading-relaxed text-muted">
        The guides and blog articles are general information to help
        you understand technology and make buying decisions. They are
        not professional advice. In particular, assistive-technology
        content is general information, not medical or professional
        advice — if a choice affects your health, independence or
        access needs, please check it with a qualified professional.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Links and affiliate disclosure</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product pages link to the manufacturer’s own website as the
        source of the data. There are no affiliate links on the site
        today, and no sponsored recommendations; if affiliate links are
        ever added, they will be clearly disclosed where they appear.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Accounts</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Signing in is currently only for site administrators. User
        accounts — for saved products, saved comparisons and saved
        device profiles — will be added later. When they launch, you
        will be responsible for keeping your sign-in details safe, and
        we may suspend an account that misuses the site.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Intellectual property</h2>
      <p className="mt-4 leading-relaxed text-muted">
        The site’s own text, design and articles belong to TechBoto.
        Product names, brand names and trademarks belong to their
        respective owners, and their use here is only to identify the
        products. Manufacturer product photos are used editorially to
        identify products, with their source and licence recorded, and
        are removed promptly if a brand raises a legitimate objection.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Liability</h2>
      <p className="mt-4 leading-relaxed text-muted">
        The site is provided as it is. We work to keep it accurate, but
        we are not liable for decisions made from it, for a manufacturer
        changing a specification or price, or for a product not working
        in your particular setup. Always confirm the details that matter
        with the manufacturer before buying.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Changes to these terms</h2>
      <p className="mt-4 leading-relaxed text-muted">
        These terms may change as the platform grows — for example,
        when accounts, saved comparisons or affiliate links launch. The
        “Last updated” date above will change with any revision, and
        the new version will apply from that date. If any part of these
        terms is unenforceable, the rest still applies.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Questions about these terms</h2>
      <p className="mt-4 leading-relaxed text-muted">
        If anything in these terms is unclear, please{" "}
        <Link href="/contact" className={linkClass}>
          contact us
        </Link>{" "}
        and we will explain it. You can also read more about what
        TechBoto is and how it works on the{" "}
        <Link href="/about" className={linkClass}>
          about page
        </Link>
        .
      </p>
    </div>
  );
}
