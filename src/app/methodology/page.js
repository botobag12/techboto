import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { SITE } from "@/lib/site-config";

export const metadata = {
  title: "Methodology",
  description:
    "How " + SITE.fullName + " builds its directory: discovery staging, human-approved basic listings, detailed Sanity profiles with verified Supabase specs, comparisons and compatibility — and what it never guesses.",
  alternates: {
    canonical: "/methodology",
  },
};

/**
 * Methodology page — the platform's working rules, drawn from
 * PROJECT_REQUIREMENTS.md, COMPATIBILITY_ENGINE.md and
 * IMAGE_AND_DATA_SOURCES.md. No claims beyond what those documents
 * state.
 * @returns {import("react").ReactElement}
 */
export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Methodology" }]}
      />
      <p className="eyebrow mt-6">Methodology</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Methodology</h1>

      <p className="mt-4 leading-relaxed text-muted">
        {SITE.fullName} is a worldwide {SITE.name.toLowerCase()} information
        centre. Its value is accurate, sourced information. This page
        explains how brands and products get into the directory, how
        they are compared, and how compatibility is checked —
        including what the platform refuses to guess.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Directory tiers: staging, basic, detailed</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Coverage is built in tiers. Discovery from free, permitted
        sources stages candidates privately and a quality gate scores
        them — staging is never public and nothing is auto-published.
        A human may approve a good candidate as a basic listing:
        source-labelled, marked as basic, kept out of search-engine
        indexes (noindex) and the sitemap, with no compatibility
        verdict. Graduation to a detailed profile is a separate human
        act: researched editorial in Sanity (history, foundation year,
        headquarters, products inside the brand profile) joined by
        slug to verified specifications and compatibility rules in
        Supabase. Only detailed profiles are indexable, and a basic
        listing is replaced by its detailed profile when it graduates.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Where product data comes from</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Real product data comes from the official manufacturer websites
        — publicly available data, used only where it is allowable.
        Every specification on a product page traces to a recorded
        source, shown on that page. Prices are stored in the background
        data only; the site shows relative price positions (cheaper,
        similar, more expensive), never exact prices.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Verification</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Each product carries a verification status: verified against
        manufacturer specifications, verification pending, not yet
        verified, or disputed. A disputed product says so on its page.
        Specifications that are not confirmed are shown as “Not specified” —
        never filled in with a guess.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">How comparisons work</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Products are compared only within the same category and product
        type, so unrelated specifications are never forced side by side.
        The biggest differences are highlighted, specifications are
        grouped by area, and the basis of any ranking is shown. The
        price comparison ranks the compared products by their recorded
        manufacturer list prices, cheapest to most expensive, with bars
        proportional to price; exact prices are never shown, and prices
        in different currencies are never ranked against each other. The
        final recommendation names the product that leads the most areas
        outright — or says honestly when there is a tie or no clear
        winner. It reflects only the specifications on the page, not
        what you personally need.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">How compatibility is checked</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Compatibility is decided by a deterministic rules engine: the
        same product, the same device and the same rules always produce
        the same result. No AI model decides compatibility. Results use
        four statuses — Compatible, Conditional, Incompatible, and
        Unknown — and are explained feature by feature. A mandatory
        requirement that fails makes the overall result Incompatible,
        however well everything else scores, and missing information is
        never treated as proof that something works. A fit score, where
        shown, is a weighted summary of the features assessed —
        features we could not verify count as 0, so a score is never
        100 while anything is unverified — never a probability that
        the product will work.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">Images</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product photographs come from manufacturer sources only
        where the manufacturer’s terms permit editorial use, with the
        source and licence basis recorded for every image. Brand
        logos are shown only to identify the brand, with provenance
        recorded the same way, and are removed promptly on a
        legitimate objection; until a logo is cleared, a neutral
        initial tile stands in. Generic editorial imagery may come
        from Unsplash, for illustration only — never as product
        photographs. AI images are never used as product photos or
        brand logos.
      </p>
    </div>
  );
}
