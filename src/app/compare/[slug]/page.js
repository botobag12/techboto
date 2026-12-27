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
import { priceIndicatorFor, rankProductPrices } from "@/lib/compare/pricing";
import { getLatestProductPrices } from "@/lib/products/prices";
import {
  getCategoryById,
  getProductSpecs,
  getProductTypeById,
  getPublishedProductBySlug,
  getSpecDefinitions,
} from "@/lib/products/queries";
import { productCardImage, productImageObjectPosition } from "@/lib/products/media";
import { formatSpecValue } from "@/lib/products/spec-values";
import { getSanityDirectoryProfile } from "@/lib/directory/profile";
import { compareSanityProfiles } from "@/lib/compare/sanity";
import { compareNasStorageProfiles } from "@/lib/compare/nas-storage";
import { sanityImageUrl } from "@/lib/sanity/images";
import { IS_NAS_SITE } from "@/lib/site-config";
import { NAS_CATEGORY, NAS_PRODUCT_TYPE, NAS_SPEC_DEFINITIONS, buildNasComparisonInput, getNasCompareEntry } from "@/lib/nas/catalogue";

// Compare pages are user-generated (any 2–4 products can be
// compared), so they are noindex like /search and excluded from the
// sitemap. Public pages are static with revalidation
// (ARCHITECTURE.md §4); on-demand revalidation on admin publish
// arrives in Phase 4.
// User-generated combinations are unbounded: caching each combo in
// the Response Store wrote Durable Object rows per visitor combo.
// Render on demand; repeat views are served by the public edge
// cache in the Worker (7d TTL), which writes no DO rows.
export const dynamic = "force-dynamic";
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
    const [products, profiles] = await Promise.all([
      Promise.all(slugs.map((item) => getPublishedProductBySlug(item))).catch(() => []),
      Promise.all(slugs.map((item) => getSanityDirectoryProfile("product", item))),
    ]);
    const names = slugs.map((item, i) => profiles[i]?.title ?? products[i]?.name ?? (IS_NAS_SITE ? getNasCompareEntry(item)?.product.name : null)).filter(Boolean).join(" vs ");
    if (!names) return { title: "Compare products", robots: COMPARE_ROBOTS };
    return {
      title: `Compare ${names}`,
      description:
        `Side-by-side comparison of ${names} — available features, ` +
        `relative price indicators, key differences, unspecified values ` +
        `and our pick on TechBoto.`,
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
 * @param {Array<object>} [props.priceIndicators]
 * @returns {import("react").ReactElement}
 */
function CompareHeader({ products, priceIndicators = [] }) {
  return (
    <div className="mt-6 flex flex-wrap gap-4">
      {products.map((product, index) => {
        const image = productCardImage(product);
        const brandName = product.brands ? product.brands.name : null;
        const priceLabel = priceIndicators[index]?.label ??
          priceIndicatorFor({ pricePosition: product.price_position }).label;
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
            <p className="mt-3 text-sm">
              <span className="font-medium text-ink">Price indicator: </span>
              <Badge tone="neutral">{priceLabel}</Badge>
            </p>
            {product.evidenceTier ? <p className="mt-2 text-xs text-muted">{product.evidenceLabel ?? "Detailed profile — official sources checked 2026-12-24"}</p> : null}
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
 * @param {Array<object>} [props.priceIndicators]
 * @returns {import("react").ReactElement}
 */
function CompareStickyBar({ products, priceIndicators = [] }) {
  return (
    <div className="sticky top-[118px] z-30 -mx-4 border-y border-line bg-white/95 px-4 py-2 shadow-sm backdrop-blur lg:top-[60px]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1">
        {products.map((product, index) => {
          const image = productCardImage(product);
          const priceLabel = priceIndicators[index]?.label ??
            priceIndicatorFor({ pricePosition: product.price_position }).label;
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
              <span className="hidden text-xs text-muted sm:inline">
                Price indicator: {priceLabel}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}


/**
 * One grouped available-feature table for detailed profiles.
 * Values specified for nobody never reach this table (the compare
 * engine only returns rows recorded for at least one product);
 * genuinely missing values read Not specified.
 * @param {object} props
 * @param {object[]} props.profiles
 * @param {object[]} props.rows
 * @param {string} props.caption
 * @returns {import("react").ReactElement}
 */
function SanityCompareTable({ profiles, rows, caption }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-surface">
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Feature</th>
            {profiles.map((profile) => (
              <th key={profile.slug} scope="col" className="px-4 py-3 font-semibold text-ink">
                {profile.title}
              </th>
            ))}
            <th scope="col" className="px-4 py-3 font-semibold text-ink">Leads</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className={`border-t border-line ${row.status === "different" ? "bg-brand-soft" : ""}`}>
              <th scope="row" className="px-4 py-3 align-top font-medium text-ink">
                {row.label}
                {row.status === "partial" ? (
                  <span className="mt-1 block text-xs font-normal text-muted">Recorded for some only</span>
                ) : null}
              </th>
              {row.values.map((value, i) => (
                <td key={profiles[i].slug} className="px-4 py-3 align-top text-muted">
                  {value ? (
                    <>
                      <span className={row.leaderSlugs.includes(profiles[i].slug) ? "font-semibold text-ink" : ""}>{value}</span>
                      {row.leaderSlugs.includes(profiles[i].slug) ? (
                        <span className="mt-1 block"><Badge tone="navy">Leads</Badge></span>
                      ) : null}
                    </>
                  ) : (
                    <span>Not specified</span>
                  )}
                </td>
              ))}
              <td className="px-4 py-3 align-top text-muted">
                {row.leaderSlugs.length
                  ? `${row.leaderSlugs.map((slug) => profiles.find((profile) => profile.slug === slug)?.title).filter(Boolean).join(", ")}${row.leaderReason ? ` — ${row.leaderReason.toLowerCase()}` : ""}`
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Enrich detailed profiles with any matching catalogue row:
 * structured specifications plus the relative price indicator
 * derived from backend price records / price_position. Exact
 * prices never leave rankProductPrices. A catalogue row whose type
 * disagrees with the profile is ignored rather than merged wrongly.
 * @param {object[]} profiles
 * @param {Array<object|null>} catalogueProducts
 * @returns {Promise<Map<string, object>>}
 */
async function loadCompareEnrichment(profiles, catalogueProducts) {
  const enrichmentBySlug = new Map();
  const catalogueBySlug = new Map(
    catalogueProducts.filter(Boolean).map((product) => [product.slug, product]),
  );
  const matched = profiles
    .map((profile) => ({ profile, catalogue: catalogueBySlug.get(profile.slug) ?? null }))
    .filter((entry) => entry.catalogue);
  if (!matched.length) return enrichmentBySlug;

  const typeById = new Map();
  await Promise.all([...new Set(matched.map((entry) => entry.catalogue.product_type_id))].map(async (id) => {
    typeById.set(id, await getProductTypeById(id).catch(() => null));
  }));
  const usable = matched.filter(({ profile, catalogue }) => {
    const type = typeById.get(catalogue.product_type_id);
    return !type || type.slug === profile.productTypeSlug;
  });
  if (!usable.length) return enrichmentBySlug;

  const definitionsByType = new Map();
  await Promise.all([...new Set(usable.map((entry) => entry.catalogue.product_type_id))].map(async (id) => {
    definitionsByType.set(id, await getSpecDefinitions(id).catch(() => []));
  }));
  const [specRows, priceRows] = await Promise.all([
    Promise.all(usable.map(({ catalogue }) => getProductSpecs(catalogue.id).catch(() => []))),
    getLatestProductPrices(usable.map(({ catalogue }) => catalogue.id)).catch(() => null),
  ]);
  const ranking = priceRows ? rankProductPrices(priceRows) : null;
  const rankingById = new Map((ranking?.entries ?? []).map((entry) => [entry.productId, entry]));

  usable.forEach(({ profile, catalogue }, index) => {
    const definitions = definitionsByType.get(catalogue.product_type_id) ?? [];
    const definitionById = new Map(definitions.map((definition) => [definition.id, definition]));
    const catalogueSpecs = (specRows[index] ?? [])
      .map((row) => {
        const definition = definitionById.get(row.spec_definition_id);
        return definition
          ? { label: definition.label, value: formatSpecValue(definition, row) }
          : null;
      })
      .filter((spec) => spec?.value);
    enrichmentBySlug.set(profile.slug, {
      catalogue,
      catalogueSpecs,
      priceIndicator: priceIndicatorFor({
        pricePosition: catalogue.price_position,
        rankingEntry: rankingById.get(catalogue.id) ?? null,
        rankingStatus: ranking?.status ?? null,
      }),
    });
  });
  return enrichmentBySlug;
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

  let products = [];
  let loadError = false;
  const [catalogueResult, profiles] = IS_NAS_SITE
    ? [{ rows: [], error: false }, []]
    : await Promise.all([
        Promise.all(slugs.map((item) => getPublishedProductBySlug(item)))
          .then((rows) => ({ rows, error: false }))
          .catch(() => ({ rows: [], error: true })),
        Promise.all(slugs.map((item) => getSanityDirectoryProfile("product", item))),
      ]);
  products = catalogueResult.rows;
  loadError = catalogueResult.error;
  const hasAllProfiles = !IS_NAS_SITE && profiles.length === slugs.length && profiles.every(Boolean);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Compare", href: "/compare" },
  ];

  if (loadError && !hasAllProfiles) {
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
  const seedEntries = IS_NAS_SITE ? slugs.map((item) => getNasCompareEntry(item)) : [];
  const hasAllSeed = IS_NAS_SITE && seedEntries.length === slugs.length && seedEntries.every(Boolean);
  if (IS_NAS_SITE && !hasAllSeed) notFound();
  if (hasAllSeed) {
    const loadedProducts = seedEntries.map((entry) => entry.product);
    const title = loadedProducts.map((product) => product.name).join(" vs ");
    const result = compareNasStorageProfiles(loadedProducts);
    if (!result.comparable) {
      return (<div className="mx-auto max-w-6xl px-4 py-10"><Breadcrumbs items={[...breadcrumbItems, { label: title }]} /><h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1><CompareHeader products={loadedProducts} priceIndicators={result.priceIndicators} /><div className="mt-8"><EmptyState title="These products cannot be compared" description={result.reason} /></div></div>);
    }
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
        <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
        <p className="mt-2 text-sm text-muted">Detailed profiles from official manufacturer sources. Available features first; unspecified values are listed separately and count for nobody. Price indicators are relative only.</p>
        <CompareHeader products={loadedProducts} priceIndicators={result.priceIndicators} />
        <section aria-labelledby="compare-summary-heading" className="mt-8 rounded-lg border border-line bg-surface px-4 py-4">
          <p className="eyebrow">Verdict</p>
          <h2 id="compare-summary-heading" className="mt-2 text-2xl font-bold">Our pick: {result.pick.title}</h2>
          <p className="mt-2 max-w-3xl text-muted">We would choose it because {result.pickReasons.join("; ")}.</p>
          <p className="mt-3 max-w-3xl text-sm text-muted"><strong className="text-ink">{result.summary.availableFeatures} available features compared</strong> ({result.summary.fullySpecified} specified for every product, {result.summary.partiallySpecified} recorded for some but not others, {result.summary.differences} clear differences). {result.summary.unspecifiedCells} values remain Not specified. Price never decides our pick.</p>
        </section>
        {result.keyDifferences.length ? (
          <section aria-labelledby="key-differences-heading" className="mt-10">
            <p className="eyebrow">Start here</p>
            <h2 id="key-differences-heading" className="mt-2 text-2xl font-bold">Key differences</h2>
            <div className="mt-4"><SanityCompareTable profiles={loadedProducts} rows={result.keyDifferences} caption="Key recorded differences" /></div>
          </section>
        ) : null}
        <section aria-labelledby="available-features-heading" className="mt-10">
          <p className="eyebrow">Complete record</p>
          <h2 id="available-features-heading" className="mt-2 text-2xl font-bold">Available features compared</h2>
          <div className="mt-4 space-y-8">
            {result.groups.map(({ group, rows }) => (
              <div key={group}>
                <h3 className="mb-3 text-lg font-semibold text-ink">{group}</h3>
                <SanityCompareTable profiles={loadedProducts} rows={rows} caption={`${group} compared`} />
              </div>
            ))}
          </div>
        </section>
        <section aria-labelledby="unspecified-heading" className="mt-10 rounded-lg border border-line bg-surface px-4 py-4">
          <h2 id="unspecified-heading" className="text-xl font-bold">Unspecified values</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {result.summary.unspecifiedBySlug.map((entry) => (
              <li key={entry.slug}><span className="font-medium text-ink">{entry.title}: </span><span className="text-muted">{entry.labels.length ? entry.labels.join(", ") : "Nothing unspecified"}</span></li>
            ))}
          </ul>
        </section>
        <p className="mt-10 text-sm text-muted">How comparisons work is explained on the <Link href="/methodology" className="text-brand hover:underline">methodology page</Link>. Every product page lists its official sources.</p>
      </div>
    );
  }
  if (hasAllProfiles) {
    // Detailed profiles (all 1,534) are the primary compare source,
    // enriched with any matching catalogue structured specs and
    // relative price indicator. Previously a comparison used either
    // Sanity or Supabase and discarded the other, manufacturing
    // Not specified cells and hiding price indicators.
    const enrichmentBySlug = await loadCompareEnrichment(profiles, products);
    const result = compareSanityProfiles(profiles, { enrichmentBySlug });
    const title = profiles.map((profile) => profile.title).join(" vs ");
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
        <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
        <div className="mt-6 flex flex-wrap gap-4">
          {profiles.map((profile, index) => {
            const src = sanityImageUrl(profile.featuredImage, { width: 800 });
            const indicator = result.priceIndicators?.[index] ?? priceIndicatorFor();
            return (
              <article key={profile.slug} className="min-w-56 flex-1 rounded-lg border border-line bg-white p-5 shadow-sm">
                {src ? <div className="mb-4 overflow-hidden rounded-lg border border-brand/20 bg-productImage">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt={profile.featuredImage?.alt || profile.title} className="aspect-[4/3] w-full object-cover" /></div> : null}
                <h2 className="text-lg font-semibold text-ink"><Link href={`/products/${profile.slug}`} className="hover:underline">{profile.title}</Link></h2>
                <p className="mt-1 text-sm capitalize text-muted">{(profile.brandSlug ?? "").replace(/-/g, " ")} · {(profile.productTypeSlug ?? "").replace(/-/g, " ")}</p>
                <p className="mt-3 text-sm">
                  <span className="font-medium text-ink">Price indicator: </span>
                  <Badge tone="neutral">{indicator.label}</Badge>
                </p>
                <p className="mt-1 text-xs text-muted">{indicator.detail}</p>
                {result.comparable && result.pick.slug === profile.slug ? <p className="mt-3"><Badge tone="navy">Our pick</Badge></p> : null}
              </article>
            );
          })}
        </div>
        {!result.comparable ? (
          <div className="mt-8"><EmptyState title="These products cannot be compared" description={result.reason} /></div>
        ) : (
          <>
            <section aria-labelledby="compare-summary-heading" className="mt-8 rounded-lg border border-line bg-surface px-4 py-4">
              <p className="eyebrow">Verdict</p>
              <h2 id="compare-summary-heading" className="mt-2 text-2xl font-bold">
                Our pick: {result.pick.title}
              </h2>
              <p className="mt-2 max-w-3xl text-muted">
                We would choose it because {result.pickReasons.join("; ")}.
              </p>
              <p className="mt-3 max-w-3xl text-sm text-muted">
                <strong className="text-ink">{result.summary.availableFeatures} available features compared</strong>
                {" "}({result.summary.fullySpecified} specified for every product,{" "}
                {result.summary.partiallySpecified} recorded for some but not others,{" "}
                {result.summary.differences} clear differences).{" "}
                {result.summary.unspecifiedCells} value{result.summary.unspecifiedCells === 1 ? "" : "s"} remain
                Not specified, listed separately below, and count for nobody.
                Price indicators are relative only and never decide our pick.
              </p>
            </section>

            {result.keyDifferences.length ? (
              <section aria-labelledby="key-differences-heading" className="mt-10">
                <p className="eyebrow">Start here</p>
                <h2 id="key-differences-heading" className="mt-2 text-2xl font-bold">Key differences</h2>
                <p className="mt-2 max-w-3xl text-sm text-muted">
                  Meaningful recorded differences first. One-sided rows say
                  “Recorded for some only” rather than pretending the other
                  product lacks the feature.
                </p>
                <div className="mt-4">
                  <SanityCompareTable profiles={profiles} rows={result.keyDifferences} caption="Key recorded differences" />
                </div>
              </section>
            ) : null}

            <section aria-labelledby="available-features-heading" className="mt-10">
              <p className="eyebrow">Complete record</p>
              <h2 id="available-features-heading" className="mt-2 text-2xl font-bold">Available features compared</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted">
                Every feature recorded for at least one product, grouped by
                what it decides. Equivalent labels are compared
                as one feature. Not specified is never guessed.
              </p>
              <div className="mt-4 space-y-8">
                {result.groups.map(({ group, rows }) => (
                  <div key={group}>
                    <h3 className="mb-3 text-lg font-semibold text-ink">{group}</h3>
                    <SanityCompareTable profiles={profiles} rows={rows} caption={`${group} compared`} />
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="unspecified-heading" className="mt-10 rounded-lg border border-line bg-surface px-4 py-4">
              <h2 id="unspecified-heading" className="text-xl font-bold">Unspecified values</h2>
              <p className="mt-1 max-w-3xl text-sm text-muted">
                Listed for honesty, separately from the available-feature
                comparison. An unspecified value is not evidence that a
                feature is absent.
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {result.summary.unspecifiedBySlug.map((entry) => (
                  <li key={entry.slug}>
                    <span className="font-medium text-ink">{entry.title}: </span>
                    <span className="text-muted">
                      {entry.labels.length ? entry.labels.join(", ") : "Nothing unspecified"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    );
  }
  if (!products.length || products.some((product) => !product)) notFound();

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
  const priceIndicators = loadedProducts.map((product) => priceIndicatorFor({
    pricePosition: product.price_position,
    rankingEntry: priceRanking?.entries.find((entry) => entry.productId === product.id) ?? null,
    rankingStatus: priceRanking?.status ?? null,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[...breadcrumbItems, { label: title }]} />
      <h1 className="mt-4 text-3xl font-bold">Compare: {title}</h1>
      <CompareHeader products={loadedProducts} priceIndicators={priceIndicators} />

      <div className="mt-10">
        <DifferenceSummary comparison={comparison} score={score} priceIndicators={priceIndicators} />
      </div>

      <CompareStickyBar products={loadedProducts} priceIndicators={priceIndicators} />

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
