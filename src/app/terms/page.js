import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Terms",
  description:
    "The terms for using TechBoto: an independent product discovery platform, not a store, with sourced specifications and rule-based compatibility results.",
  alternates: {
    canonical: "/terms",
  },
};

/**
 * Terms page — plain-language terms for an independent discovery
 * platform: no sales, no exact prices, no affiliate links yet,
 * sourced data with a verification status, and compatibility results
 * as guidance from explicit rules, not a guarantee.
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

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">What TechBoto is</h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is an independent technology product discovery,
        comparison and compatibility platform. It is not a store: it
        does not sell products, take orders, or handle payments.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Product information</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product specifications are gathered from official manufacturer
        sources and each product carries a verification status. We work
        to keep the information accurate and up to date, but
        specifications change, manufacturers revise their data, and
        mistakes happen. Always confirm a specification that matters to
        you with the manufacturer before buying. Specifications that are
        not confirmed are shown as “Not specified”, and exact prices are
        never displayed — only a relative position against similar
        products.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Compatibility results</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Compatibility results are computed from explicit rules applied
        to verified specifications. They are guidance to help you
        decide, not a guarantee that a product will work in your setup.
        A result of “Compatible” does not replace checking the
        manufacturer’s own compatibility information, and a fit score —
        where shown — is a weighted summary of the features that could
        be checked, not a probability that the product will work.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Links and affiliate disclosure</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product pages link to the manufacturer’s own website as the
        source of the data. There are no affiliate links on the site
        today; if affiliate links are ever added, they will be clearly
        disclosed where they appear.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Acceptable use</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Do not misuse the site: do not attempt to scrape its content
        in bulk, probe it for vulnerabilities, or submit false reports
        about product data. Public write endpoints are rate-limited.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Changes to these terms</h2>
      <p className="mt-4 leading-relaxed text-muted">
        These terms may change as the platform grows — for example,
        when accounts, saved comparisons or affiliate links launch. The
        “Last updated” date above will change with any revision.
      </p>
    </div>
  );
}
