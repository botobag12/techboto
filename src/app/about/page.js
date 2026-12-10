import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "About TechBoto",
  description:
    "TechBoto is an independent technology product discovery, comparison and compatibility platform. Not a store. Find out what we cover, how the site works, and how to use it.",
  alternates: {
    canonical: "/about",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * About page — what TechBoto is, the five areas it covers, how to
 * use the site, how compatibility works, and where the information
 * comes from. Every claim here comes from PROJECT_REQUIREMENTS.md:
 * independent, not a store, five categories, relative prices only,
 * deterministic compatibility rules.
 * @returns {import("react").ReactElement}
 */
export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "About TechBoto" }]}
      />
      <p className="eyebrow mt-6">About TechBoto</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">About TechBoto</h1>

      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is an independent technology product discovery,
        comparison and compatibility platform. It helps you find the
        right product, compare specifications side by side, and check
        whether a product will work with the devices you already own.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is not a store. It does not sell products, take orders
        or handle payments, and it does not show exact prices. When a
        price position is shown, it is only relative — cheaper,
        similarly priced, or more expensive than similar products —
        with the exact price kept in the background data, never
        displayed. There are no affiliate links on the site today. The
        point is simple: clear, honest information that helps you
        decide, without anyone paying to steer the answer.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        The five areas we cover
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto covers five areas of technology. The catalogue grows
        as products are verified, so each area starts with real,
        checked products rather than placeholder entries.
      </p>

      <h3 className="mt-8 text-xl font-bold">
        Photography and camera equipment
      </h3>
      <p className="mt-2 leading-relaxed text-muted">
        Cameras and the equipment around them — mirrorless cameras and
        the gear photographers use every day.{" "}
        <Link href="/categories/photography" className={linkClass}>
          Browse photography
        </Link>
        .
      </p>

      <h3 className="mt-8 text-xl font-bold">
        Computer accessories and connectivity
      </h3>
      <p className="mt-2 leading-relaxed text-muted">
        Docking stations, hubs, adapters and the gear that connects a
        setup together — including USB-C and Thunderbolt equipment and
        multi-monitor setups.{" "}
        <Link
          href="/categories/computer-accessories"
          className={linkClass}
        >
          Browse computer accessories
        </Link>
        .
      </p>

      <h3 className="mt-8 text-xl font-bold">NAS, storage and home servers</h3>
      <p className="mt-2 leading-relaxed text-muted">
        Network storage, hard drives and home servers — the equipment
        that holds your files, photos and backups at home.{" "}
        <Link href="/categories/nas-storage" className={linkClass}>
          Browse NAS and storage
        </Link>
        .
      </p>

      <h3 className="mt-8 text-xl font-bold">Assistive technology</h3>
      <p className="mt-2 leading-relaxed text-muted">
        Screen readers, braille displays, adaptive mice and keyboards,
        and other tools that make technology usable for everyone.{" "}
        <Link
          href="/categories/assistive-technology"
          className={linkClass}
        >
          Browse assistive technology
        </Link>
        .
      </p>

      <h3 className="mt-8 text-xl font-bold">Smart home</h3>
      <p className="mt-2 leading-relaxed text-muted">
        Hubs, lighting, plugs, cameras and the devices that run a
        connected home — including what works with Matter and the major
        voice assistants.{" "}
        <Link href="/categories/smart-home" className={linkClass}>
          Browse smart home
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        How to use TechBoto
      </h2>
      <ol className="mt-4 list-decimal space-y-3 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">Find a product.</strong>{" "}
          <Link href="/categories" className={linkClass}>
            Browse a category
          </Link>{" "}
          or{" "}
          <Link href="/search" className={linkClass}>
            search for a product
          </Link>{" "}
          by name. Every product page lists its specifications, its
          sources, and whether its details have been verified.
        </li>
        <li>
          <strong className="text-ink">Compare products.</strong>{" "}
          Add up to four products of the same type to a comparison and
          see their specifications side by side, with the biggest
          differences highlighted and a final recommendation based on
          the specifications on the page. Missing information is shown
          as “Not specified”, never guessed.{" "}
          <Link href="/compare" className={linkClass}>
            Open the comparison page
          </Link>
          .
        </li>
        <li>
          <strong className="text-ink">Check compatibility.</strong>{" "}
          Tell the checker what device you already own — a laptop, for
          example — and it checks the product against it, feature by
          feature, and explains each result.{" "}
          <Link href="/compatibility" className={linkClass}>
            Open the compatibility checker
          </Link>
          .
        </li>
        <li>
          <strong className="text-ink">Read before you decide.</strong>{" "}
          The{" "}
          <Link href="/guides" className={linkClass}>
            guides
          </Link>{" "}
          walk you through buying decisions — how to choose a dock, a
          NAS, a first smart-home device — and the{" "}
          <Link href="/blog" className={linkClass}>
            blog
          </Link>{" "}
          explains the technology behind them, from USB-C and
          Thunderbolt to how compatibility is checked.
        </li>
      </ol>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        How compatibility works
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Compatibility is checked by explicit, published rules applied
        to verified specifications — not by guesswork. Each feature
        gets one of four results: Compatible, Conditional, Incompatible
        or Unknown. If the information needed to decide is missing, the
        result is Unknown, never Compatible, and a result that cannot
        be established is explained rather than hidden. A fit score, where
        shown, is a weighted summary of the features that could be
        checked — not a promise that the product will work. Read the
        full approach on the{" "}
        <Link href="/methodology" className={linkClass}>
          methodology page
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Where the information comes from
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product data comes from official manufacturer websites —
        publicly available information, used only where it is allowable
        — and every specification traces to a recorded source. Each
        product carries a verification status, and products are added
        as they are verified, so the catalogue grows over time rather
        than starting with invented entries. If you spot something
        wrong, you can report it through the{" "}
        <Link href="/contact" className={linkClass}>
          contact page
        </Link>
        .
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        Who TechBoto is for
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is for anyone choosing technology — whether you are
        buying your first camera, setting up a home office, building
        home storage, or finding assistive tools that work for you. The
        site is built mainly for readers in the United States and the
        United Kingdom, and anyone can use it from anywhere. If you
        have a question, a correction, or a product you would like to
        see covered,{" "}
        <Link href="/contact" className={linkClass}>
          get in touch
        </Link>
        .
      </p>
    </div>
  );
}
