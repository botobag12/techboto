import Breadcrumbs from "@/components/layout/Breadcrumbs";
import CompatibilityChecker from "@/components/compatibility/CompatibilityChecker";
import EmptyState from "@/components/ui/EmptyState";
import PageBanner from "@/components/PageBanner";
import {
  getActiveCompatibilityRules,
  getPublicDeviceProfiles,
} from "@/lib/compatibility/queries";
import { loadCompatibilityProductBySlug } from "@/lib/compatibility/product-catalogue";
import { parseCompatibilitySearchParams } from "@/lib/compatibility/share";
import { getCategories } from "@/lib/products/queries";
import { getSmartHomeWorkflow } from "@/lib/compatibility/smart-home";

// The compatibility checker is a tool, not content: the check
// depends on what the visitor enters, so like /search it is
// noindex and excluded from the sitemap.
export const metadata = {
  title: "Check compatibility",
  description:
    "Check whether a smart home product will work with your home and ecosystem — Alexa, Apple Home, Google Home, SmartThings, Matter, Thread, Zigbee and Z-Wave.",
  robots: {
    index: false,
    follow: true,
  },
};

export const revalidate = 86400;

/**
 * /compatibility — pick a product, answer a few questions about
 * your machine, and get a per-feature verdict from the
 * deterministic rule engine. A share link (?product=…&…) carries
 * the same inputs, so the same check can be opened again or sent
 * to someone else.
 * @param {object} props
 * @param {Promise<Record<string, string|string[]|undefined>>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CompatibilityPage({ searchParams }) {
  const params = (await searchParams) ?? {};
  let categories = [];
  let initialProduct = null;
  let rulesExist = false;
  let deviceProfiles = [];
  let unavailable = false;
  const { productSlug: rawProductSlug } =
    parseCompatibilitySearchParams(params, null);

  try {
    // Only the share-link product is server-rendered. The full
    // 1,534-product picker list is fetched in small pages from
    // /api/compatibility/products so it is not serialised into
    // every page response.
    const [loadedCategories] = await Promise.all([
      getCategories(),
      getActiveCompatibilityRules(),
      rawProductSlug
        ? loadCompatibilityProductBySlug(rawProductSlug).then((product) => {
            initialProduct = product;
          })
        : Promise.resolve(),
    ]);
    categories = loadedCategories;
    rulesExist = true;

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
          subtitle="Will this smart home product work with your home? Pick a product, answer a few questions about your ecosystem and setup, and we check it against verified specifications and published rules — feature by feature. No AI decides the result, and anything we cannot verify is shown as Unknown, never as compatible."
          image="/images/banners/compatibility.webp"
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

  // A share link pre-selects the product and its answers. The
  // answers are parsed against the workflow for the product's
  // category, so a stale or tampered link degrades to Unknown
  // rather than a wrong verdict.
  const initialWorkflow = initialProduct
    ? getSmartHomeWorkflow(initialProduct.productTypeSlug)
    : null;
  const { productSlug: initialProductSlug, deviceSpecs: initialDeviceSpecs } =
    parseCompatibilitySearchParams(params, initialWorkflow);

  return (
    <div>
      <PageBanner
        title="Check compatibility"
        subtitle="Will this smart home product work with your home? Pick a product, answer a few questions about your ecosystem and setup, and we check it against verified specifications and published rules — feature by feature. No AI decides the result, and anything we cannot verify is shown as Unknown, never as compatible."
        image="/images/banners/compatibility.webp"
        imageWidth={2352}
        imageHeight={1008}
      />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Compatibility" }]}
        />
        <div className="mt-8">
        <CompatibilityChecker
          initialProduct={initialProduct}
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
          }))}
          rulesExist={rulesExist}
          initialProductSlug={initialProduct?.slug ?? null}
          initialDeviceSpecs={initialDeviceSpecs}
          deviceProfiles={deviceProfiles}
        />
        </div>
      </div>
    </div>
  );
}
