import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";

export const metadata = {
  title: `About ${SITE.fullName}`,
  description: IS_NAS_SITE
    ? "TechBoto NAS & Storage is an independent NAS information centre in preview: 8 seed brand profiles and 16 seed products labelled while revalidation is pending, with comparisons and compatibility checks."
    : "TechBoto Smart Home is an independent smart home information centre: 100 brand profiles, 1,534 detailed products with descriptions and specifications, guides, blogs, comparisons and compatibility checks.",
  alternates: { canonical: "/about" },
};

const CARDS = IS_NAS_SITE ? [
  ["8 seed brand profiles", "Seed brand evidence with official sources, labelled while revalidation is pending.", "/brands"],
  ["16 seed products", "Seed detailed specifications and sources, labelled while revalidation is pending; missing values stay Not specified.", "/products"],
  ["Categories", "NAS devices, home servers, DAS and expansion, drives, SSDs, networking and backup systems.", "/categories"],
  ["Compare", "Compare products of the same type side by side. We always name our pick and explain why.", "/compare"],
  ["Compatibility", "Will it work with your drives, RAID, network, media and backup plan? Deterministic checks; missing information stays Unknown.", "/compatibility"],
  ["Blog", "NAS articles appear only after research, review and explicit NAS sectioning.", "/blog"],
  ["Guides", "NAS guides appear only after research and review; legacy unsectioned articles stay hidden.", "/guides"],
  ["Search", "Search brands, products and categories across the NAS directory.", "/search"],
] : [
  ["100 brand profiles", "History, foundation year, headquarters, official website, our verdict and every product inside each profile.", "/brands"],
  ["1,534 detailed products", "A detailed description, specifications, features, strengths, considerations, setup requirements and FAQs for every product.", "/products"],
  ["Categories", "Controllers and hubs, lighting, security, locks, climate, sensors, energy and appliances, with searchable filters.", "/categories"],
  ["Compare", "Compare products of the same type side by side. We always name our pick and explain why.", "/compare"],
  ["Compatibility", "Will it work with the ecosystem and hub you already own? Deterministic checks before you buy; missing information stays Unknown.", "/compatibility"],
  ["Blog", "Detailed brand and product articles: how to choose, why to choose, why not to choose, and our recommendation.", "/blog"],
  ["Guides", "Smart home guides that solve real problems: what, how, why and where, with evidence and our pick.", "/guides"],
  ["Search", "Search brands, products and categories across the whole smart home directory.", "/search"],
];

/**
 * About the selected TechBoto site — what the directory is, its basic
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
        items={[{ label: "Home", href: "/" }, { label: `About ${SITE.fullName}` }]}
      />
      <p className="eyebrow mt-6">About {SITE.fullName}</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">
        {SITE.name} decisions should be easier.
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        {SITE.fullName} is an independent information centre for
        {SITE.name.toLowerCase()} brands and products worldwide. Today that means{" "}
        <strong className="text-ink">{IS_NAS_SITE ? "8 seed brand profiles" : "100 detailed brand profiles"}</strong>{" "}
        and <strong className="text-ink">{IS_NAS_SITE ? "16 seed products labelled while revalidation is pending" : "1,534 detailed products"}</strong>,
        each with a description, specifications and our recommendation,
        plus categories, comparisons, a deterministic compatibility
        checker, guides and a blog. We are not a store, we sell
        nothing, and exact prices are never shown — at most a relative
        price position against similar products.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        What we recommend
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Our pick is the product that works with your setup
        {IS_NAS_SITE ? " — drives, RAID, network, media and backup plan" : ", ecosystem and region — Alexa, Apple Home, Google Home, SmartThings, Matter, Thread, Zigbee or Z-Wave"}. Missing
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
        Detailed profiles, guides and blogs
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        {IS_NAS_SITE ? "Seed brands and products are labelled seed detailed evidence while revalidation is pending; they are not presented as a complete launch catalogue." : <>Every brand and product listed today has a{" "}<strong className="text-ink">detailed profile</strong>: editorial held in Sanity joined by slug to verified specifications, regional variants and compatibility rules.</>}
        New discoveries are staged privately, quality-gated and
        human-approved; a future basic listing would stay
        source-labelled, noindex and out of the sitemap until it
        graduates. Our{" "}
        <Link href="/blog" className="text-brand hover:underline">blog</Link>{" "}
        and{" "}
        <Link href="/guides" className="text-brand hover:underline">guides</Link>{" "}
        publish only after research against official sources — nothing
        is published automatically.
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
