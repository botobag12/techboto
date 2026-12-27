import Breadcrumbs from "@/components/layout/Breadcrumbs";
import CompatibilityChecker from "@/components/compatibility/CompatibilityChecker";
import EmptyState from "@/components/ui/EmptyState";
import { SITE } from "@/lib/site-config";
import PageBanner from "@/components/PageBanner";
import {
  getActiveCompatibilityRules,
  getPublicDeviceProfiles,
} from "@/lib/compatibility/queries";
import { getCategories } from "@/lib/products/queries";
import { loadCompatibilityCatalogue } from "@/lib/compatibility/product-catalogue";
import { compatibilityPickerListView } from "@/lib/compatibility/picker";

// The compatibility checker is a tool, not content: the check
// depends on what the visitor enters, so like /search it is
// noindex and excluded from the sitemap.
export const metadata = {
  title: "Check compatibility",
  description:
    SITE.key==="nas-storage" ? "Check whether a NAS or storage product will work with your drives, RAID, network, media and backup plan." : "Check whether a smart home product will work with your home and ecosystem — Alexa, Apple Home, Google Home, SmartThings, Matter, Thread, Zigbee and Z-Wave.",
  robots: {
    index: false,
    follow: true,
  },
};

export const revalidate = 2592000; // 30d safety TTL, targeted invalidation; see docs/architecture-low-write.md

/**
 * /compatibility — pick a product, answer a few questions about
 * your machine, and get a per-feature verdict from the
 * deterministic rule engine. A share link (?product=…&…) carries
 * the same inputs, so the same check can be opened again or sent
 * to someone else.
 *
 * This page is a static/ISR shell: it deliberately does not read
 * searchParams on the server, so the clean page (and every share
 * link) serves the same daily-cached response. The checker reads
 * the share-link parameters in the browser, fetches that one
 * product by slug from /api/compatibility/products, validates the
 * answers against its workflow and auto-runs the check. The first
 * 48 picker cards are server-rendered in this daily shell so the
 * tool is usable immediately; a compact index is then fetched once
 * for instant local search across all 1,534 products.
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CompatibilityPage() {
  let categories = [];
  let rulesExist = false;
  let deviceProfiles = [];
  let initialProducts = [];
  let initialTotalProducts = 0;
  let initialTypeOptions = [];
  let unavailable = false;

  try {
    const [loadedCategories] = await Promise.all([
      getCategories(),
      getActiveCompatibilityRules(),
    ]);
    categories = loadedCategories;
    rulesExist = true;

    // Best-effort: if the catalogue read fails, the checker still
    // loads its local index/API in the browser.
    try {
      const catalogue = await loadCompatibilityCatalogue();
      initialProducts = catalogue.products
        .slice(0, 48)
        .map(compatibilityPickerListView);
      initialTotalProducts = catalogue.products.length;
      initialTypeOptions = catalogue.typeOptions;
    } catch {
      initialProducts = [];
    }

    // Saved devices for the step-2 picker. Best-effort on
    // purpose: a profiles failure must not mark the whole page
    // unavailable — the checker falls back to manual entry.
    try {
      deviceProfiles = await getPublicDeviceProfiles();
    } catch {
      deviceProfiles = [];
    }

  } catch {
    unavailable = true;
  }

  if (unavailable) {
    return (
      <div>
        <PageBanner
          title="Check compatibility"
          subtitle={SITE.key==="nas-storage" ? "Will this NAS work with your drives, network, media and backup plan? Pick a product, answer a few questions, and we check verified specifications feature by feature. No AI decides the result, and anything we cannot verify is Unknown, never compatible." : "Will this smart home product work with your home? Pick a product, answer a few questions about your ecosystem and setup, and we check it against verified specifications and published rules — feature by feature. No AI decides the result, and anything we cannot verify is shown as Unknown, never as compatible."}
          image={SITE.compatibilityBannerImage}
          imageWidth={2352}
          imageHeight={1008}
        />
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Compatibility" }]}
          />
          <div className="mt-8">
            <EmptyState
              title="Compatibility checking is unavailable right now"
              description="We could not load the product catalogue. Please try again later."
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        title="Check compatibility"
        subtitle={SITE.key==="nas-storage" ? "Will this NAS work with your drives, network, media and backup plan? Pick a product, answer a few questions, and we check verified specifications feature by feature. No AI decides the result, and anything we cannot verify is Unknown, never compatible." : "Will this smart home product work with your home? Pick a product, answer a few questions about your ecosystem and setup, and we check it against verified specifications and published rules — feature by feature. No AI decides the result, and anything we cannot verify is shown as Unknown, never as compatible."}
        image={SITE.compatibilityBannerImage}
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Compatibility" }]}
        />
        <div className="mt-8">
        <CompatibilityChecker
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
          }))}
          rulesExist={rulesExist}
          deviceProfiles={deviceProfiles}
          initialProducts={initialProducts}
          initialTotalProducts={initialTotalProducts}
          initialTypeOptions={initialTypeOptions}
        />
        </div>
      </div>
    </div>
  );
}
