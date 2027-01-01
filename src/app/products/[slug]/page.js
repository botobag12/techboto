import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import ProductCard, { PRICE_POSITION_LABELS } from "@/components/products/ProductCard";
import CompareToggle from "@/components/compare/CompareToggle";
import CompatibilityModal from "@/components/compatibility/CompatibilityModal";
import SpecTable from "@/components/products/SpecTable";
import Reveal from "@/components/Reveal";
import { formatSpecValues } from "@/lib/products/spec-values";
import { getKeyFeatures } from "@/lib/products/key-features";
import {
  getActiveCompatibilityRules,
  getPublicDeviceProfiles,
} from "@/lib/compatibility/queries";
import { getSmartHomeWorkflow } from "@/lib/compatibility/smart-home";
import { getNasStorageWorkflow } from "@/lib/compatibility/nas-storage";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_CATEGORY, NAS_PRODUCT_TYPE, NAS_SPEC_DEFINITIONS, NAS_SEED_PRODUCTS, getNasProductBySlug } from "@/lib/nas/catalogue";
import {
  getCategoryById,
  getPrimaryMedia,
  getProductSources,
  getProductSpecs,
  getProductTypeById,
  getPublishedProductBySlug,
  getPublishedProductSlugs,
  getPublishedProducts,
  getRelatedProducts,
  getSpecDefinitions,
} from "@/lib/products/queries";
import { mediaDisplay, productImageSrc } from "@/lib/products/media";
import ImageProvenance from "@/components/products/ImageProvenance";
import DirectoryProfileSections from "@/components/directory/DirectoryProfileSections";
import SanityProductProfilePage from "@/components/directory/SanityProductProfilePage";
import ProductEnhancement from "@/components/products/ProductEnhancement";
import { sanityImageUrl } from "@/lib/sanity/images";
import { getSanityDirectoryProfile } from "@/lib/directory/profile";
import { listSanityProductProfiles } from "@/lib/directory/service";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 7776000; // 90d safety TTL: targeted publishing invalidates; periodic regeneration rewrote catalogue DO metadata
export const dynamicParams = true;

const VERIFICATION_LABELS = {
  verified: "Verified against manufacturer specifications",
  pending: "Verification pending",
  detailed: "Detailed profile — official sources checked",
  unverified: "Not yet verified",
  disputed: "Disputed — check the sources below",
};

const SOURCE_TYPE_LABELS = {
  manufacturer_spec_sheet: "Manufacturer spec sheet",
  manufacturer_website: "Manufacturer website",
  manual: "Manual",
  press_release: "Press release",
  licensed_provider: "Licensed provider",
  own_measurement: "Own measurement",
};

/**
 * Pre-render the known product pages at build time. If Supabase is
 * not configured at build time, no params are returned and the pages
 * render on demand instead — the build must never fail for that.
 * @returns {Promise<Array<{ slug: string }>>}
 */
export async function generateStaticParams() {
  try {
    if (IS_NAS_SITE) return NAS_SEED_PRODUCTS.map((product) => ({ slug: product.slug }));
    // Detailed catalogue is Supabase UNION Sanity productProfiles.
    // Supabase-only params prerendered 58 of 1,534 Smart Home
    // products (2026-12-27); Sanity-only detailed profiles are real
    // indexable product pages and must prerender too.
    const [catalogueSlugs, sanityProfiles] = await Promise.all([
      getPublishedProductSlugs().catch(() => []),
      listSanityProductProfiles().catch(() => []),
    ]);
    const slugs = new Set([
      ...catalogueSlugs,
      ...sanityProfiles.map((profile) => profile.slug),
    ]);
    return [...slugs].map((slug) => ({ slug }));
  } catch {
    return IS_NAS_SITE ? NAS_SEED_PRODUCTS.map((product) => ({ slug: product.slug })) : [];
  }
}

/**
 * Per-product metadata from the live product record, plus Product
 * structured data (PROJECT_REQUIREMENTS.md §14).
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    let product = null;
    let profile = null;
    if (IS_NAS_SITE) {
      product = getNasProductBySlug(slug);
      profile = product?.profile ?? null;
    } else {
      [product, profile] = await Promise.all([
        getPublishedProductBySlug(slug).catch(() => null),
        getSanityDirectoryProfile("product", slug),
      ]);
    }
    if (!product && profile) {
      const title = profile.seoTitle || `${profile.title} — specs, compatibility and our verdict`;
      const description =
        profile.seoDescription ||
        profile.summary ||
        `Specifications, compatibility notes and our verdict for ${profile.title} on TechBoto.`;
      const imageUrl = sanityImageUrl(profile.featuredImage, { width: 1200 });
      return {
        title,
        description,
        alternates: { canonical: `/products/${slug}` },
        openGraph: {
          title: `${title} | TechBoto`,
          description,
          url: `/products/${slug}`,
          type: "website",
          images: [imageUrl ? { url: imageUrl } : DEFAULT_OG_IMAGE],
        },
      };
    }
    if (!product) return { title: "Product not found" };
    const brandName = product.brands ? product.brands.name : null;
    const title = [brandName, product.name, product.model]
      .filter(Boolean)
      .join(" ");
    const description =
      product.tagline ||
      (product.description ? product.description.slice(0, 160) : null) ||
      `Specifications, sources and related products for ${product.name} on TechBoto.`;
    const primaryMedia = product.primary_media ?? await getPrimaryMedia(product.id).catch(() => null);
    const imageSrc = product.image?.src ?? productImageSrc(primaryMedia);
    const imageUrl = imageSrc ? `${SITE_URL}${imageSrc}` : null;
    return {
      title,
      description,
      alternates: {
        canonical: `/products/${slug}`,
      },
      openGraph: {
        title: `${title} | TechBoto`,
        description,
        url: `/products/${slug}`,
        type: "website",
        ...(imageUrl
          ? { images: [{ url: imageUrl }] }
          : { images: [DEFAULT_OG_IMAGE] }),
      },
    };
  } catch {
    return { title: "Products" };
  }
}

/**
 * Product detail page — brand, model, description, verification
 * status, full specification table, the sources every fact traces
 * to, and related products. Exact prices are never shown: only the
 * relative price-position badge (PROJECT_REQUIREMENTS.md §10).
 * With no published products yet every slug 404s honestly; the page
 * only renders when a real published product exists.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function ProductPage({ params }) {
  const { slug } = await params;

  let product = null;
  let profile = null;
  let loadError = false;
  try {
    if (IS_NAS_SITE) {
      product = getNasProductBySlug(slug);
      profile = product?.profile ?? null;
    } else {
      [product, profile] = await Promise.all([
        getPublishedProductBySlug(slug).catch(() => null),
        getSanityDirectoryProfile("product", slug),
      ]);
    }
  } catch {
    loadError = true;
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
          ]}
        />
        <div className="mt-8">
          <EmptyState
            title="This product is unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </div>
    );
  }
  if (!product && profile) return <SanityProductProfilePage profile={profile} />;
  if (!product) notFound();

  const isNasSeed = IS_NAS_SITE && product.evidenceTier?.startsWith("detailed-batch");
  const [category, productType, definitions, specRows, sources, related, primaryMedia, sameType, activeRules] =
    isNasSeed
      ? [
          NAS_CATEGORY,
          product.productType ?? NAS_PRODUCT_TYPE,
          NAS_SPEC_DEFINITIONS.filter((definition) => product.specs.some((spec) => spec.key === definition.key)),
          product.specRows,
          product.sources,
          [],
          product.primary_media,
          NAS_SEED_PRODUCTS.filter((other) => other.slug !== product.slug && other.productTypeSlug === product.productTypeSlug).slice(0, 5),
          [],
        ]
      : await Promise.all([
          getCategoryById(product.category_id).catch(() => null),
          getProductTypeById(product.product_type_id).catch(() => null),
          getSpecDefinitions(product.product_type_id).catch(() => []),
          getProductSpecs(product.id).catch(() => []),
          getProductSources(product.id).catch(() => []),
          getRelatedProducts(product.id).catch(() => []),
          getPrimaryMedia(product.id).catch(() => null),
          getPublishedProducts({
            productTypeId: product.product_type_id,
            limit: 5,
            sort: "newest",
          }).catch(() => []),
          getActiveCompatibilityRules().catch(() => []),
        ]);

  // Saved devices for the modal's picker, and the workflow for
  // this product's category. Both are best-effort: the modal falls
  // back to manual entry with no profiles, and says plainly when
  // no rules exist yet. The admin client throws synchronously when
  // the service role is not configured, so the profiles load is
  // wrapped in try/catch rather than a promise .catch.
  let deviceProfiles = [];
  try {
    deviceProfiles = await getPublicDeviceProfiles();
  } catch {
    deviceProfiles = [];
  }
  const rulesExist = true;
  const workflow = IS_NAS_SITE ? getNasStorageWorkflow(profile?.productTypeSlug ?? product.productTypeSlug) : getSmartHomeWorkflow(profile?.productTypeSlug);

  const values = formatSpecValues(definitions, specRows);
  // Key features — the "at a glance" summary: only the product type's
  // key specifications that have a recorded value. Nothing is
  // invented, and a missing value is never presented as a limitation,
  // so there is no "known limitations" section on this page.
  const keyFeatures = getKeyFeatures(definitions, values);
  // Same-type products to compare with — the newest published
  // products of this product type, excluding this one.
  const compareWith = sameType
    .filter((other) => other.id !== product.id)
    .slice(0, 4);
  const imageSrc = product.image?.src ?? productImageSrc(primaryMedia);
  const imageDisplay = mediaDisplay(primaryMedia, product.name);
  const imageAlt = imageDisplay ? imageDisplay.alt : `${product.name} product photo`;
  const brandName = product.brands ? product.brands.name : null;
  const priceLabel = product.price_position
    ? PRICE_POSITION_LABELS[product.price_position]
    : null;
  const verificationLabel =
    VERIFICATION_LABELS[product.verification_status] || product.verification_status;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
  ];
  if (category) {
    breadcrumbItems.push({
      label: category.name,
      href: `/categories/${category.slug}`,
    });
  }
  breadcrumbItems.push({ label: product.name });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  };

  // No Product structured data: Google requires offers, review or
  // aggregateRating for Product snippets, and TechBoto has none of
  // those honestly — it does not sell products, shows no exact prices
  // and holds no user reviews. Emitting a bare Product block only
  // produced a critical Search Console error. Re-add Product markup
  // if genuine offers or reviews ever exist.

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <figure>
          {imageSrc && primaryMedia ? (
            <>
              <div className="relative overflow-hidden rounded-xl border border-brand/20 bg-productImage shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt={imageAlt}
                  className="aspect-[4/3] w-full object-cover object-center"
                />
                {imageDisplay?.isIllustrative ? (
                  <span className="absolute bottom-3 left-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-white">
                    Illustrative image — not a product photograph
                  </span>
                ) : null}
              </div>
              <ImageProvenance image={imageDisplay} className="mt-2" />
            </>
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-brand/30 bg-productImage px-4 text-center text-muted">
              Product image not yet available
            </div>
          )}
        </figure>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {brandName && product.brands ? (
              <Link
                href={`/brands/${product.brands.slug}`}
                className="text-sm font-medium text-brand hover:underline"
              >
                {brandName}
              </Link>
            ) : null}
            <Badge tone={product.verification_status === "verified" ? "navy" : "neutral"}>
              {verificationLabel}
            </Badge>
            {priceLabel ? <Badge tone="neutral">{priceLabel}</Badge> : IS_NAS_SITE ? <Badge tone="neutral">Price indicator: Not specified</Badge> : null}
            {product.evidenceLabel ? <Badge tone="neutral">{product.evidenceLabel}</Badge> : null}
          </div>

          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            {product.name}
            {product.model ? (
              <span className="font-normal text-muted"> {product.model}</span>
            ) : null}
          </h1>
          {product.tagline ? (
            <p className="mt-3 text-lg leading-relaxed text-muted">{product.tagline}</p>
          ) : null}
          {profile?.summary || product.description ? (
            <p className="mt-4 leading-relaxed text-muted">{profile?.summary || product.description}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <CompareToggle product={product} size="md" />
            <CompatibilityModal
              product={{
                slug: product.slug,
                name: product.name,
                image:
                  imageSrc && primaryMedia
                    ? { src: imageSrc, alt: imageAlt }
                    : null,
              }}
              categoryId={product.category_id}
              workflow={workflow}
              deviceProfiles={deviceProfiles}
              rulesExist={rulesExist}
            />
            {category ? (
              <Link
                href={`/categories/${category.slug}`}
                className="btn-secondary"
              >
                More in {category.name}
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <DirectoryProfileSections profile={profile} name={product.name} />
      <ProductEnhancement slug={product.slug} name={product.name} />

      {keyFeatures.length > 0 ? (
        <Reveal>
        <section
          className="mt-12 rounded-xl border border-line bg-surface px-6 py-6"
          aria-labelledby="key-features-heading"
        >
          <p className="eyebrow">At a glance</p>
          <h2 id="key-features-heading" className="mt-2 text-2xl font-bold">
            Key features
          </h2>
          <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {keyFeatures.map((feature) => (
              <div key={feature.key}>
                <dt className="text-sm font-medium text-muted">{feature.label}</dt>
                <dd className="tnum mt-0.5 font-semibold text-ink">{feature.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        </Reveal>
      ) : null}

      <Reveal>
      <section className="mt-12 border-t border-line pt-10" aria-labelledby="specifications-heading">
        <h2 id="specifications-heading" className="text-2xl font-bold">
          Specifications
        </h2>
        {definitions.length > 0 ? (
          <div className="mt-6">
            <SpecTable definitions={definitions} values={values} />
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No specification definitions exist for this product type yet.
          </p>
        )}
      </section>
      </Reveal>

      {compareWith.length > 0 ? (
        <Reveal>
        <section className="mt-12 border-t border-line pt-10" aria-labelledby="compare-with-heading">
          <p className="eyebrow">Compare</p>
          <h2 id="compare-with-heading" className="mt-2 text-2xl font-bold">
            Compare with
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            Other {productType ? productType.name : "products of this type"}{" "}
            in the catalogue. Add any of them to a comparison — every card
            has the same add-to-compare action.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {compareWith.map((other) => (
              <ProductCard key={other.id} product={other} />
            ))}
          </div>
        </section>
        </Reveal>
      ) : null}

      <Reveal>
      <section className="mt-12 border-t border-line pt-10" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-2xl font-bold">
          Sources
        </h2>
        {sources.length > 0 ? (
          <ul className="mt-6 space-y-3">
            {sources.map((source) => (
              <li key={source.id ?? source.url ?? source.title} className="rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-brand/40">
                <p className="font-medium">
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand hover:underline"
                    >
                      {source.title}
                    </a>
                  ) : (
                    source.title
                  )}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {SOURCE_TYPE_LABELS[source.source_type] || source.source_type}
                  {source.publisher ? ` — ${source.publisher}` : ""}
                  {source.accessed_at ? ` — checked ${source.accessed_at}` : ""}
                </p>
                {source.notes ? (
                  <p className="mt-1 text-sm text-muted">{source.notes}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No sources recorded for this product yet. Sources are added as
            each specification is verified against the manufacturer.
          </p>
        )}
      </section>
      </Reveal>

      {related.length > 0 ? (
        <Reveal>
        <section className="mt-12 border-t border-line pt-10" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-2xl font-bold">
            Related products
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map(({ product: relatedProduct }) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
        </Reveal>
      ) : null}
    </div>
  );
}
