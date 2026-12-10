import Breadcrumbs from "@/components/layout/Breadcrumbs";
import CompareIndex from "@/components/compare/CompareIndex";

// The compare landing page is user state, not content: it shows
// whatever is in the visitor's tray. Like /search, it is noindex
// and excluded from the sitemap.
export const metadata = {
  title: "Compare products",
  description:
    "Compare technology products side by side — specifications, biggest differences and per-area leaders.",
  robots: {
    index: false,
    follow: true,
  },
};

/**
 * /compare — the tray's home. The content itself is client-side
 * (the tray lives in localStorage), so this page renders the client
 * CompareIndex below the server-rendered heading.
 * @returns {import("react").ReactElement}
 */
export default function ComparePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Compare" }]} />
      <h1 className="mt-4 text-3xl font-bold">Compare products</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Add up to four products from the same category to the tray,
        then compare them side by side. The comparison link is
        shareable — anyone opening it sees the same comparison.
      </p>
      <div className="mt-8">
        <CompareIndex />
      </div>
    </div>
  );
}
