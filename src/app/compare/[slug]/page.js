import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";
import DifferenceSummary from "@/components/compare/DifferenceSummary";
import CompareTable from "@/components/compare/CompareTable";
import PriceComparison from "@/components/compare/PriceComparison";
import FinalRecommendation from "@/components/compare/FinalRecommendation";
import ProductThumb from "@/components/products/ProductThumb";
import { decodeCompareSlug } from "@/lib/compare/slug";
import { checkComparable, compareProducts } from "@/lib/compare/engine";
import { scoreComparison, selectComparisonWinner } from "@/lib/compare/scoring";
import { rankProductPrices } from "@/lib/compare/pricing";
import { getLatestProductPrices } from "@/lib/products/prices";
import {
  getCategoryById,
  getProductSpecs,
  getProductTypeById,
  getPublishedProductBySlug,
  getSpecDefinitions,
} from "@/lib/products/queries";
import { productCardImage, productImageObjectPosition } from "@/lib/products/media";
import { PRICE_POSITION_LABELS } from "@/components/products/ProductCard";
import { getSanityDirectoryProfile } from "@/lib/directory/profile";
import { compareSanityProfiles } from "@/lib/compare/sanity";
import { sanityImageUrl } from "@/lib/sanity/images";

// Compare pages are user-generated (any 2–4 products can be
// compared), so they are noindex like /search and excluded from the
// sitemap. Public pages are static with revalidation
// (ARCHITECTURE.md §4); on-demand revalidation on admin publish
// arrives in Phase 4.
export const revalidate = 86400;
export const dynamicParams = true;

const COMPARE_ROBOTS = { index: false, follow: true };

/**
 * Next.js hands the page the still-encoded route param (e.g.
 * "aaa%2Bbbb" for the URL /compare/aaa+bbb) — decode it before
 * parsing. A malformed escape is an invalid slug, not an error.
 * @param {string} value
 * @returns {string}
 */
function decodeParam(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

/**
 * Per-comparison metadata: the compared product names in the title,
 * always noindex.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const slugs = decodeCompareSlug(decodeParam(slug));
  if (!slugs) {
    return { title: "Compare products", robots: COMPARE_ROBOTS };
  }
  try {
    const products = await Promise.all(
      slugs.map((item) => getPublishedProductBySlug(item)),
    );
    if (products.some((product) => !product)) {
      return { title: "Compare products", robots: COMPARE_ROBOTS };
    }
    const names = products.map((product) => product.name).join(" vs ");
    return {
      title: `Compare ${names}`,
      description:
        `Side-by-side comparison of ${names} — specifications, price ` +
        `comparison, biggest differences, per-area leaders and a final ` +
        `recommendation on TechBoto.`,
      robots: COMPARE_ROBOTS,
    };
  } catch {
    return { title: "Compare products", robots: COMPARE_ROBOTS };
  }
}

/**
 * The head-to-head header: the compared products with their photos,
 * brands, names and relative price badges, above the fold
 * (ARCHITECTURE.md §6).
 * @param {object} props
 * @param {Array<import("@/lib/products/queries").Product>} props.products
 * @returns {import("react").ReactElement}
 */
function CompareHeader({ products }) {
  return (
    <div className="mt-6 flex flex-wrap gap-4">
      {products.map((product) => {
        const image = productCardImage(product);
        const brandName = product.brands ? product.brands.name : null;
        const priceLabel = product.price_position
          ? PRICE_POSITION_LABELS[product.price_position]
          : null;
        return (
          <article
            key={product.id}
            className="min-w-56 flex-1 rounded-lg border border-line bg-white p-5 shadow-sm"
          >
            {image ? (
              <div className="mb-4 overflow-hidden rounded-lg border border-brand/20 bg-productImage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={image.alt}
                  className="aspect-[4/3] w-full object-cover"
                  style={{ objectPosition: productImageObjectPosition(image) }}
                />
              </div>
            ) : (
              <div className="mb-4 flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-brand/30 bg-productImage px-4 text-center text-sm text-muted">
                Product image not yet available
              </div>
            )}
            {brandName && product.brands ? (
              <Link
                href={`/brands/${product.brands.slug}`}
                className="text-sm font-medium text-brand hover:underline"
              >
                {brandName}
              </Link>
            ) : null}
            <h2 className="mt-1 text-lg font-semibold text-ink">
              <Link
                href={`/products/${product.slug}`}
                className="hover:underline"
              >
                {product.name}
                {product.model ? (
                  <span className="font-normal text-muted">
                    {" "}
                    {product.model}
                  </span>
                ) : null}
              </Link>
            </h2>
            {priceLabel ? (
              <p className="mt-3">
                <Badge tone="neutral">{priceLabel}</Badge>
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}

/**
 * CompareStickyBar — a compact row of the compared product names
 * that sticks under the site header while the reader scrolls the
 * long specification table, so the columns stay identified. It sits
 * in the normal flow just before the full table and sticks once it
 * reaches the header: the header is 60px tall on desktop and about
 * 118px on mobile (the search row shows below the main row there).
 * Pure CSS sticky positioning — no JavaScript.
 * @param {object} props
 * @param {Array<import("@/lib/products/queries").Product>} props.products
 * @returns {import("react").ReactElement}
 */
function CompareStickyBar({ products }) {
  return (
    <div className="sticky top-[118px] z-30 -mx-4 border-y border-line bg-white/95 px-4 py-2 shadow-sm backdrop-blur lg:top-[60px]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1">
        {products.map((product) => {
          const image = productCardImage(product);
          const priceLabel = product.price_position
            ? PRICE_POSITION_LABELS[product.price_position]
            : null;
          return (
            <span
              key={product.id}
              className="flex items-center gap-2 text-sm"
            >
              <ProductThumb
                image={image ? { src: image.src, alt: "" } : null}
                name={product.name}
                size="sm"
              />
              <span className="font-semibold text-ink">{product.name}</span>
              {priceLabel ? (
                <span className="hidden text-xs text-muted sm:inline">
                  {priceLabel}
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Compare page — /compare/[slug], where the slug is 2–4 product
 * slugs joined with "+" in alphabetical order (see
 * src/lib/compare/slug.js). An unknown or malformed slug 404s.
 * Products of different categories, types or segments are refused
 * with a plain-language explanation instead of a meaningless table.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function CompareDetailPage({ params }) {
  const { slug } = await params;
  const slugs = decodeCompareSlug(decodeParam(slug));
  if (!slugs) notFound();

  let products = null;
  let loadError = false;
  try {
    products = await Promise.all(
      slugs.map((item) => getPublishedProductBySlug(item)),
    );
  } catch {
    loadError = true;
  }

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Compare", href: "/compare" },
  ];

  if (loadError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="mt-8">
          <EmptyState
            title="This comparison is unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </div>
    );
  }
  if (!products || products.some((product) => !product)) {
    // Sanity detailed profiles (all 1,534) compare same-type from
    // their researched specifications; missing = Not specified.
    const profiles = await Promise.all(slugs.map((s) => getSanityDirectoryProfile("product", s)));
    if (profiles.some((profile) => !profile)) notFound();
    const result = compareSanityProfiles(profiles);
    const title = profiles.map((profile) => profile.title).join(" vs ");
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
        <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
        <div className="mt-6 flex flex-wrap gap-4">
          {profiles.map((profile) => {
            const src = sanityImageUrl(profile.featuredImage, { width: 800 });
            return (
              <article key={profile.slug} className="min-w-56 flex-1 rounded-lg border border-line bg-white p-5 shadow-sm">
                {src ? <div className="mb-4 overflow-hidden rounded-lg border border-brand/20 bg-productImage">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={profile.featuredImage?.alt || profile.title} className="aspect-[4/3] w-full object-cover" /></div> : null}
                <h2 className="text-lg font-semibold text-ink"><Link href={`/products/${profile.slug}`} className="hover:underline">{profile.title}</Link></h2>
                <p className="mt-1 text-sm capitalize text-muted">{(profile.brandSlug ?? "").replace(/-/g, " ")} · {(profile.productTypeSlug ?? "").replace(/-/g, " ")}</p>
                {result.comparable && result.pick.slug === profile.slug ? <p className="mt-3"><Badge tone="navy">Our pick</Badge></p> : null}
              </article>
            );
          })}
        </div>
        {!result.comparable ? (
          <div className="mt-8"><EmptyState title="These products cannot be compared" description={result.reason} /></div>
        ) : (
          <>
            <p className="mt-8 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
              <strong className="text-ink">Our pick: {result.pick.title}.</strong>{" "}
              We would choose it on verdict stance and recorded ecosystem, protocol and specification completeness.
              Missing specifications read Not specified and count for nobody — resolve them on each product page before buying.
            </p>
            <div className="mt-6 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead><tr className="bg-surface"><th className="px-4 py-3 font-semibold text-ink">Specification</th>{profiles.map((profile) => <th key={profile.slug} className="px-4 py-3 font-semibold text-ink">{profile.title}</th>)}</tr></thead>
                <tbody>{result.rows.map((row) => (
                  <tr key={row.label} className="border-t border-line"><th className="px-4 py-3 font-medium text-ink">{row.label}</th>
                  {row.values.map((value, i) => <td key={i} className="px-4 py-3 text-muted">{value ?? "Not specified"}</td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }

  const loadedProducts = /** @type {Array<import("@/lib/products/queries").Product>} */ (
    products
  );
  const title = loadedProducts.map((product) => product.name).join(" vs ");

  // The same-class check needs the product types and categories.
  let productTypes = [];
  let categories = [];
  try {
    const typeIds = [...new Set(loadedProducts.map((p) => p.product_type_id))];
    const categoryIds = [...new Set(loadedProducts.map((p) => p.category_id))];
    [productTypes, categories] = await Promise.all([
      Promise.all(typeIds.map((id) => getProductTypeById(id))),
      Promise.all(categoryIds.map((id) => getCategoryById(id))),
    ]);
  } catch {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={breadcrumbItems} />
        <div className="mt-8">
          <EmptyState
            title="This comparison is unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </div>
    );
  }
  const typeMap = new Map(
    productTypes.filter(Boolean).map((type) => [type.id, type]),
  );
  const categoryMap = new Map(
    categories.filter(Boolean).map((category) => [category.id, category]),
  );

  const check = checkComparable(loadedProducts, typeMap, categoryMap);
  if (!check.comparable) {
    const categoryLinks = [...categoryMap.values()].map((category) => (
      <Link
        key={category.id}
        href={`/categories/${category.slug}`}
        className="mr-3 inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
      >
        Browse {category.name}
      </Link>
    ));
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
        <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
        <CompareHeader products={loadedProducts} />
        <div className="mt-8">
          <EmptyState
            title="These products cannot be compared"
            description={check.reason}
            action={<div className="flex flex-wrap gap-2">{categoryLinks}</div>}
          />
        </div>
      </div>
    );
  }

  // Comparable: load the shared type's definitions and every
  // product's stored specification rows, then run the engine. The
  // price records are read at the same time (service-role only —
  // see src/lib/products/prices.js); a failed price fetch never
  // breaks the comparison, it only shows an honest note in the
  // price section.
  const [definitions, specRows, priceRows] = await Promise.all([
    getSpecDefinitions(loadedProducts[0].product_type_id).catch(() => []),
    Promise.all(
      loadedProducts.map((product) => getProductSpecs(product.id).catch(() => [])),
    ),
    getLatestProductPrices(loadedProducts.map((product) => product.id)).catch(
      () => null,
    ),
  ]);
  const specsByProduct = new Map(
    loadedProducts.map((product, i) => [product.id, specRows[i]]),
  );
  const comparison = compareProducts({
    products: loadedProducts,
    productTypes: typeMap,
    categories: categoryMap,
    definitions,
    specsByProduct,
  });
  const score = scoreComparison(comparison);
  const winner = selectComparisonWinner(comparison);
  // Amounts never reach the render: rankProductPrices() reduces
  // them to relative positions and bar widths only.
  const priceRanking = priceRows ? rankProductPrices(priceRows) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
      <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
      <CompareHeader products={loadedProducts} />

      <div className="mt-10">
        <DifferenceSummary comparison={comparison} score={score} />
      </div>

      <CompareStickyBar products={loadedProducts} />

      <div className="mt-10">
        <CompareTable comparison={comparison} />
      </div>

      <div className="mt-10">
        <PriceComparison
          products={loadedProducts}
          ranking={priceRanking}
          loadError={priceRows === null}
        />
      </div>

      <div className="mt-10">
        <FinalRecommendation
          products={loadedProducts}
          winner={winner}
          ranking={priceRanking}
        />
      </div>

      <p className="mt-10 text-sm text-muted">
        How comparisons work — including what counts as a meaningful
        difference and how the score is worked out — is explained on
        the{" "}
        <Link href="/methodology" className="text-brand hover:underline">
          methodology page
        </Link>
        . Specifications come from official manufacturer sources; every
        product page lists its sources.
      </p>
    </div>
  );
}
