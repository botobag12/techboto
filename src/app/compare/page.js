import Breadcrumbs from "@/components/layout/Breadcrumbs";
import CompareIndex from "@/components/compare/CompareIndex";
import { SITE } from "@/lib/site-config";
import PageBanner from "@/components/PageBanner";

// The compare landing page is user state, not content: it shows
// whatever is in the visitor's tray. Like /search, it is noindex
// and excluded from the sitemap.
export const metadata = {
  title: "Compare products",
  description:
    `Compare ${SITE.name.toLowerCase()} products side by side — specifications, biggest differences and per-area leaders.`,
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
    <div>
      <PageBanner
        title={`Compare ${SITE.name.toLowerCase()} products`}
        subtitle="Add up to four products of the same type to the tray, then compare them side by side. The comparison link is shareable — anyone opening it sees the same comparison."
        image={SITE.compareBannerImage}
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Compare" }]} />
        <div className="mt-8">
          <CompareIndex />
        </div>
      </div>
    </div>
  );
}
