import Link from "next/link";
import { SITE } from "@/lib/site-config";
import PolicyPage, {
  PolicyParagraph,
  PolicySection,
} from "@/components/legal/PolicyPage";

export const metadata = {
  title: "Editorial Policy",
  description:
    "How TechBoto writes its guides and articles: original content from reliable sources, no invented testing or claims, and corrections when something is wrong.",
  alternates: {
    canonical: "/editorial-policy",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Editorial Policy — how TechBoto's guides and articles are
 * written, sourced, illustrated and corrected. Grounded in the
 * real workflow: drafts reviewed before publishing, sources
 * cited, no invented testing or credentials.
 * @returns {import("react").ReactElement}
 */
export default function EditorialPolicyPage() {
  return (
    <PolicyPage
      eyebrow="Legal"
      title="Editorial Policy"
      intro={SITE.fullName + " publishes " + SITE.name.toLowerCase() + " buying guides and educational articles, alongside its brand and product directory. This page explains how that content is written, checked and corrected — and how directory tiers differ from editorial."}
      effective="December 2026"
      updated="December 2026"
      toc={[
        { id: "what-we-publish", label: "What we publish" },
        { id: "how-articles-are-written", label: "How articles are written" },
        { id: "sources", label: "Sources" },
        { id: "product-information", label: "Product information vs editorial" },
        { id: "directory-tiers", label: "Basic listings vs detailed profiles" },
        { id: "images", label: "Images" },
        { id: "corrections", label: "Corrections" },
        { id: "no-sponsored-content", label: "No sponsored content" },
        { id: "review-before-publishing", label: "Review before publishing" },
      ]}
    >
      <PolicySection id="what-we-publish">What we publish</PolicySection>
      <PolicyParagraph>
        Two kinds of articles. The{" "}
        <Link href="/blog" className={linkClass}>
          blog
        </Link>{" "}
        explains {SITE.name.toLowerCase()} technology — {SITE.key === "nas-storage" ? "what RAID, NVMe cache, transcoding or 10GbE means" : "what Matter, Thread, Zigbee or Z-Wave is"}, how something works, what a specification
        means. The{" "}
        <Link href="/guides" className={linkClass}>
          guides
        </Link>{" "}
        help with buying decisions — what to consider before choosing
        a product. Each topic has one home, so a subject is explained
        in one place and choosing help lives in another, and the two
        link to each other and to the products they discuss.
      </PolicyParagraph>

      <PolicySection id="how-articles-are-written">
        How articles are written
      </PolicySection>
      <PolicyParagraph>
        Articles are written originally for TechBoto — not copied from
        manufacturers or other websites. They aim to be complete
        enough to answer the reader&apos;s question properly, written
        in plain language, and organised so the important points come
        first. Recommendations in guides are based on the information
        available at the time of writing and on editorial judgement,
        and are not guarantees that a product will suit every person.
      </PolicyParagraph>

      <PolicySection id="sources">Sources</PolicySection>
      <PolicyParagraph>
        Articles rely on manufacturer documentation, standards
        organisations and specification sheets first, and cite their
        sources so a reader can check them. Product facts in articles
        come from the same verified catalogue data as the product
        pages, described in the{" "}
        <Link href="/data-accuracy" className={linkClass}>
          data accuracy policy
        </Link>
        . We do not invent testing, credentials, prices or
        specifications, and we do not present an assumption as a fact.
      </PolicyParagraph>

      <PolicySection id="product-information">
        Product information vs editorial
      </PolicySection>
      <PolicyParagraph>
        Product pages state specifications; articles explain them. An
        article never overrides a product page&apos;s verified data,
        and where an article mentions a product it links to that
        product&apos;s page. Related products named in an article are
        checked against the real catalogue — no invented products.
      </PolicyParagraph>

      <PolicySection id="directory-tiers">
        Basic listings vs detailed profiles
      </PolicySection>
      <PolicyParagraph>
        Directory entries are not articles. A basic listing is a
        human-approved, source-labelled entry from discovery staging:
        marked as basic, noindex and out of the sitemap, with no
        recommendation and no compatibility verdict attached. A
        detailed profile is researched editorial held in Sanity —
        brand history, foundation year, headquarters and products —
        joined to verified specifications and compatibility data in
        Supabase. Recommendations (“our pick”, “we recommend”) appear
        only where the underlying detailed data supports them, never
        on a basic listing, and never claim first-hand testing that
        did not happen. Exact prices are not shown anywhere.
      </PolicyParagraph>

      <PolicySection id="images">Images</PolicySection>
      <PolicyParagraph>
        Product photographs are manufacturer photos used editorially
        to identify products, with their source and licence recorded,
        and removed promptly if a brand raises a legitimate objection.
        Brand logos are identification only, with provenance recorded
        the same way; until a logo is cleared for use, a neutral
        initial tile is shown instead.
        Diagrams and illustrations in articles are original
        AI-generated illustrations, used as supporting visuals — they
        are never presented as photographs of real products, and they
        are recorded as illustrations in our sources document. No
        product page uses an AI-generated image as a product
        photograph.
      </PolicyParagraph>

      <PolicySection id="corrections">Corrections</PolicySection>
      <PolicyParagraph>
        Technology changes, and articles can become out of date or
        contain an error. Guides are refreshed when the products or
        facts in them change, rather than being replaced with a new
        page, so their history and links stay intact. If you spot an
        error, please report it through the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>{" "}
        — tell us the article, what is wrong, and a source if you
        have one. Genuine corrections are fixed, and the article&apos;s
        last-verified date is updated.
      </PolicyParagraph>

      <PolicySection id="no-sponsored-content">
        No sponsored content
      </PolicySection>
      <PolicyParagraph>
        TechBoto publishes no sponsored articles and no paid
        recommendations. There are no affiliate links on the site
        today; if that ever changes, it will be disclosed as
        described in the{" "}
        <Link href="/affiliate-disclosure" className={linkClass}>
          affiliate disclosure
        </Link>
        . No manufacturer or seller pays to influence what an article
        says.
      </PolicyParagraph>

      <PolicySection id="review-before-publishing">
        Review before publishing
      </PolicySection>
      <PolicyParagraph>
        Articles and detailed profiles are drafted first and reviewed
        before they are published — nothing is published
        automatically, and directory discovery only stages candidates
        for human approval. That review
        checks the facts against the cited sources, the links to
        products and other articles, and that the article keeps the
        blog and guide split: explanation in the blog, buying help in
        the guides.
      </PolicyParagraph>
    </PolicyPage>
  );
}
