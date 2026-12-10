import Image from "next/image";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "About TechBoto — Discover, Understand and Compare Technology",
  description:
    "TechBoto is an independent technology discovery, research, comparison and compatibility platform. Learn what it is, why it exists, and how to use it to make more informed technology decisions.",
  alternates: {
    canonical: "/about",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * About page — per the implementation brief §1: the story (no
 * invented founding history), mission, what we offer, approach to
 * information, editorial principles, commitment to accuracy, who
 * we serve, and explore links. All routes linked here exist.
 * @returns {import("react").ReactElement}
 */
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "About TechBoto" }]}
      />
      <p className="eyebrow mt-6">About TechBoto</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">
        Technology Decisions Should Be Easier.
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        Technology is constantly evolving, and choosing the right
        product is not always straightforward. Specifications can be
        confusing, compatibility information can be scattered, and
        comparing different products can take considerable research.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto brings useful technology information together so you
        can understand your options, compare products and make more
        informed decisions.
      </p>

      <figure className="mt-8">
        <Image
          src="/images/about/discovery-research.webp"
          alt="Illustration of researching technology: a laptop showing product comparisons beside a camera, headphones and a storage device"
          width={2048}
          height={1152}
          className="w-full rounded-lg border border-line"
        />
      </figure>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Our Story
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto exists because researching technology is harder than
        it should be. People trying to choose a product run into the
        same questions again and again:
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>Which product should I choose?</li>
        <li>What do these technical specifications actually mean?</li>
        <li>Will this product work with my existing device?</li>
        <li>What is the difference between two similar products?</li>
        <li>Which features genuinely matter?</li>
        <li>What should I check before buying?</li>
      </ul>
      <p className="mt-4 leading-relaxed text-muted">
        The answers are usually scattered — across manufacturer
        websites, technical documentation, reviews and different
        product listings — and putting them together takes
        considerable research. TechBoto aims to make that process
        easier by bringing the relevant information into one
        accessible platform: what a product is, what its
        specifications mean, how it compares with similar products,
        and whether it will work with what you already own.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Our Mission
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Our mission is to make technology easier to understand and
        product research more accessible. We want to help people move
        beyond confusing specifications and make decisions based on
        relevant information, practical considerations and
        compatibility — not on marketing claims or guesswork.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        What We Offer
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Technology Discovery</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Explore products across our five main technology
            categories:{" "}
            <Link href="/categories/photography" className={linkClass}>
              photography and camera equipment
            </Link>
            ,{" "}
            <Link
              href="/categories/computer-accessories"
              className={linkClass}
            >
              computer accessories and connectivity
            </Link>
            ,{" "}
            <Link href="/categories/nas-storage" className={linkClass}>
              NAS, storage and home servers
            </Link>
            ,{" "}
            <Link
              href="/categories/assistive-technology"
              className={linkClass}
            >
              assistive technology
            </Link>
            , and{" "}
            <Link href="/categories/smart-home" className={linkClass}>
              smart home
            </Link>
            .
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Detailed Specifications</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Understand product features, technical specifications and
            the differences that matter. Every specification traces
            to a recorded manufacturer source, and anything
            unconfirmed is shown as “Not specified”, never guessed.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Product Comparisons</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Compare products of the same type side by side, with the
            biggest differences highlighted and a final recommendation
            based on the specifications on the page.{" "}
            <Link href="/compare" className={linkClass}>
              Compare products
            </Link>
            .
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Compatibility Checking</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Explore whether a product works with the devices you
            already own, checked by explicit rules against verified
            specifications. Results depend on the accuracy and
            completeness of the available data — where information is
            missing, the answer is Unknown, never a guess.{" "}
            <Link href="/compatibility" className={linkClass}>
              Check compatibility
            </Link>
            .
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Buying Guides</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Read practical guides that explain what to consider before
            choosing a product — how to choose a dock, a NAS, or a
            first smart-home device.{" "}
            <Link href="/guides" className={linkClass}>
              Read buying guides
            </Link>
            .
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5">
          <h3 className="text-lg font-bold">Technology Blogs</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Understand technologies, standards, specifications and
            related concepts through educational articles — from USB-C
            and Thunderbolt to how compatibility is checked.{" "}
            <Link href="/blog" className={linkClass}>
              Explore technology blogs
            </Link>
            .
          </p>
        </div>
      </div>

      <figure className="mt-8">
        <Image
          src="/images/about/compatibility-concept.webp"
          alt="Illustration of compatibility checking: a laptop connected to a docking station with checkmarks showing the connection works"
          width={2048}
          height={1152}
          className="w-full rounded-lg border border-line"
        />
      </figure>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Our Approach to Information
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        We are committed to:
      </p>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>Clear explanations, in plain language.</li>
        <li>Relevant specifications — the ones that affect a decision.</li>
        <li>Useful comparisons, within a single product type.</li>
        <li>
          Responsible compatibility information — explained
          feature by feature, with its limits stated.
        </li>
        <li>Transparent limitations, shown rather than hidden.</li>
        <li>Updating information when it changes.</li>
        <li>Avoiding unsupported product claims.</li>
      </ul>
      <p className="mt-4 leading-relaxed text-muted">
        We do not claim that every product is independently tested,
        and we do not claim that every specification has been
        independently verified. Our checking is source verification
        against manufacturer documentation, as described on the{" "}
        <Link href="/methodology" className={linkClass}>
          methodology page
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Editorial Principles
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto aims to produce informative and original content
        supported by reliable sources, manufacturer documentation and
        relevant technical references. Articles are drafted first and
        reviewed before publishing — nothing is published
        automatically. The full approach is in the{" "}
        <Link href="/editorial-policy" className={linkClass}>
          editorial policy
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Our Commitment to Accuracy
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Technology specifications and compatibility information can
        change. We aim to maintain useful and accurate information —
        every specification traces to a recorded source, and products
        are added as they are verified — but you should also consult
        official manufacturer documentation before making important
        purchasing decisions. How data is gathered, verified and
        corrected is explained in the{" "}
        <Link href="/data-accuracy" className={linkClass}>
          data accuracy policy
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Who We Serve
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is primarily designed for people researching
        technology products in the United States and the United
        Kingdom, and anyone can use it from anywhere. Where local
        purchasing considerations, terminology or product availability
        differ between the two markets, our content addresses both —
        rather than writing one generic page and swapping the country
        name.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is not a store. It does not sell products, and it
        does not show exact prices: when a price position is shown it
        is only relative — cheaper, similarly priced, or more
        expensive than similar products. There are no affiliate links
        on the site today. The point is clear, honest information
        that helps you decide, without anyone paying to steer the
        answer.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Explore TechBoto
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/categories"
          className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
        >
          <span className="font-bold text-ink">Explore Products</span>
          <span className="mt-1 block text-sm text-muted">
            Browse all five technology categories.
          </span>
        </Link>
        <Link
          href="/compare"
          className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
        >
          <span className="font-bold text-ink">Compare Products</span>
          <span className="mt-1 block text-sm text-muted">
            Compare specifications side by side.
          </span>
        </Link>
        <Link
          href="/compatibility"
          className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
        >
          <span className="font-bold text-ink">Check Compatibility</span>
          <span className="mt-1 block text-sm text-muted">
            See if a product works with your devices.
          </span>
        </Link>
        <Link
          href="/guides"
          className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
        >
          <span className="font-bold text-ink">Read Buying Guides</span>
          <span className="mt-1 block text-sm text-muted">
            Practical help before you choose.
          </span>
        </Link>
        <Link
          href="/blog"
          className="rounded-lg border border-line bg-white p-5 transition-colors hover:border-brand"
        >
          <span className="font-bold text-ink">
            Explore Technology Blogs
          </span>
          <span className="mt-1 block text-sm text-muted">
            Understand the technology behind the products.
          </span>
        </Link>
      </div>
      <p className="mt-8 leading-relaxed text-muted">
        Questions, corrections or suggestions?{" "}
        <Link href="/contact" className={linkClass}>
          Get in touch
        </Link>
        .
      </p>
    </div>
  );
}
