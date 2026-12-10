import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "About TechBoto",
  description:
    "TechBoto is an independent technology product discovery, comparison and compatibility platform. Not a store.",
  alternates: {
    canonical: "/about",
  },
};

/**
 * About page — what TechBoto is, what it does, and what it is not.
 * Every claim here comes from PROJECT_REQUIREMENTS.md: independent,
 * not a store, five categories, relative prices only.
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
        TechBoto is not a store. It does not sell products, and it does
        not show exact prices. When a price position is shown, it is
        only relative — cheaper, similarly priced, or more expensive
        than similar products — with the exact price kept in the
        background data, never displayed.
      </p>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">What you can do here</h2>
      <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-muted">
        <li>
          Discover products across five categories: photography and
          camera equipment, computer accessories and connectivity, NAS,
          storage and home servers, assistive technology, and smart
          home.
        </li>
        <li>
          Compare products within the same category, with the biggest
          differences highlighted and missing data shown as “Not specified”
          rather than guessed.
        </li>
        <li>
          Check compatibility with your existing devices, with every
          result explained feature by feature.
        </li>
      </ul>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">How the data is gathered</h2>
      <p className="mt-4 leading-relaxed text-muted">
        Product data comes from the official manufacturer websites —
        publicly available information, used only where it is allowable
        — and every specification traces to a recorded source. Products
        are added as they are verified, so the catalogue grows over
        time rather than starting with invented or placeholder entries.
        Read the full approach on the{" "}
        <a href="/methodology" className="text-brand hover:underline">
          methodology page
        </a>
        .
      </p>
    </div>
  );
}
