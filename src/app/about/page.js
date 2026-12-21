import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "About TechBoto Smart Home",
  description:
    "TechBoto Smart Home is an independent smart home information centre: worldwide brand profiles, basic and detailed directory tiers, product specifications, comparisons and compatibility checks.",
  alternates: { canonical: "/about" },
};

const CARDS = [
  [
    "Brand profiles",
    "History, foundation year, headquarters, official website and the brand's products inside each profile.",
    "/brands",
  ],
  [
    "Products",
    "Smart home products regardless of brand, with the brand shown on each card and regional variants recorded.",
    "/products",
  ],
  [
    "Categories",
    "Controllers and hubs, lighting, security, locks, climate, sensors, energy and appliances.",
    "/categories",
  ],
  [
    "Compatibility",
    "Will it work with the ecosystem and hub you already own? Check before you buy.",
    "/compatibility",
  ],
];

/**
 * About TechBoto Smart Home — what the directory is, its basic
 * and detailed tiers, where data lives (Sanity editorial joined
 * to Supabase catalogue data), and the rules that never bend:
 * human approval, no auto-publish, no exact prices, no invented
 * testing, logo provenance.
 * @returns {import("react").ReactElement}
 */
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "About TechBoto Smart Home" }]}
      />
      <p className="eyebrow mt-6">About TechBoto Smart Home</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">
        Smart home decisions should be easier.
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto Smart Home is an independent information centre for
        smart home brands and products worldwide. We profile brands,
        record verified specifications, compare products of the same
        type and check compatibility deterministically. We are not a
        store, we sell nothing, and exact prices are never shown —
        at most a relative price position against similar products.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        What we recommend
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Our pick is the product that works with your home, your
        ecosystem and your region — Alexa, Apple Home, Google Home,
        SmartThings, Matter, Thread, Zigbee or Z-Wave. Missing
        information is shown as “Not specified” and compatibility is
        Unknown, never guessed. Recommendations are editorial
        judgement on verified data; we do not claim first-hand
        testing that did not happen.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {CARDS.map(([title, description, href]) => (
          <Link
            key={href}
            href={href}
            className="rounded-lg border border-line bg-white p-5 hover:border-brand"
          >
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {description}
            </p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Basic listings and detailed profiles
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Building a worldwide directory honestly takes tiers.
        Discovery from free, permitted sources stages candidates
        privately; a quality gate scores them and a human decides.
        Approved candidates first appear as{" "}
        <strong className="text-ink">basic listings</strong> —
        source-labelled, marked as basic, kept out of search-engine
        indexes (noindex) and the sitemap, with no compatibility
        verdict. When a brand or product has had full research it
        graduates to a{" "}
        <strong className="text-ink">detailed profile</strong>:
        editorial held in Sanity joined by slug to verified
        specifications, regional variants and compatibility rules in
        Supabase. Nothing is published automatically at any tier.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        Specifications trace to official manufacturer sources. Brand
        logos are shown only to identify the brand, with their source
        and basis for use recorded; until a logo is cleared, a
        neutral initial tile stands in, and logos are removed
        promptly on a legitimate objection. How all of this works is
        set out in the{" "}
        <Link href="/methodology" className="text-brand hover:underline">
          methodology
        </Link>
        ,{" "}
        <Link href="/data-accuracy" className="text-brand hover:underline">
          data accuracy policy
        </Link>{" "}
        and{" "}
        <Link
          href="/compatibility-methodology"
          className="text-brand hover:underline"
        >
          compatibility methodology
        </Link>
        .
      </p>
    </div>
  );
}
