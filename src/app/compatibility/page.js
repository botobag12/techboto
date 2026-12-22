import Breadcrumbs from "@/components/layout/Breadcrumbs";
import CompatibilityChecker from "@/components/compatibility/CompatibilityChecker";
import EmptyState from "@/components/ui/EmptyState";
import PageBanner from "@/components/PageBanner";
import {
  getActiveCompatibilityRules,
  getCompatibilityProducts,
  getPublicDeviceProfiles,
} from "@/lib/compatibility/queries";
import { parseCompatibilitySearchParams } from "@/lib/compatibility/share";
import {
  getCategories,
  getProductTypes,
} from "@/lib/products/queries";
import { compatibilityProductView, compatibilitySanityProductView } from "@/lib/compatibility/picker";
import { listSanityProductProfiles } from "@/lib/directory/service";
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
  let products = [];
  let typeNames = {};
  let rulesExist = false;
  let deviceProfiles = [];
  let unavailable = false;

  try {
    const [loadedCategories, loadedProducts, activeRules, sanityProfiles] =
      await Promise.all([
        getCategories(),
        getCompatibilityProducts(),
        getActiveCompatibilityRules(),
        listSanityProductProfiles(),
      ]);
    categories = loadedCategories;
    // All detailed Sanity products are checkable; catalogue rows only
    // fill slugs Sanity does not carry. Deduped by slug.
    const bySlug = new Map();
    for (const profile of sanityProfiles) bySlug.set(profile.slug, compatibilitySanityProductView(profile));
    for (const product of loadedProducts) {
      if (!bySlug.has(product.slug)) bySlug.set(product.slug, compatibilityProductView(product));
    }
    products = [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
    rulesExist = true;

    // Saved devices for the step-2 picker. Best-effort on
    // purpose: a profiles failure must not mark the whole page
    // unavailable — the checker falls back to manual entry.
    try {
      deviceProfiles = await getPublicDeviceProfiles();
    } catch {
      deviceProfiles = [];
    }

    // Product type names for the picker (one query per category).
    const typesByCategory = await Promise.all(
      categories.map((category) => getProductTypes(category.id)),
    );
    typeNames = {};
    for (const types of typesByCategory) {
      for (const type of types) typeNames[type.id] = type.name;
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
  const rawProductSlug =
    typeof params.product === "string" ? params.product : null;
  const initialProduct =
    products.find((product) => product.slug === rawProductSlug) ?? null;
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
          products={products}
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
          }))}
          typeNames={typeNames}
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
