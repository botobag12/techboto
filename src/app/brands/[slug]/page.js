import { Suspense } from "react";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import ProductCard from "@/components/products/ProductCard";
import BrandLogo from "@/components/products/BrandLogo";
import ImageProvenance from "@/components/products/ImageProvenance";
import { brandLogoImage } from "@/lib/products/media";
import NoProductsYet from "@/components/products/NoProductsYet";
import DirectoryProfileSections from "@/components/directory/DirectoryProfileSections";
import BasicListingCards from "@/components/directory/BasicListingCards";
import { getProductDirectoryListing } from "@/lib/directory/service";
import { paginateItems } from "@/lib/directory/pagination";
import { brandDisplayName } from "@/lib/brands/display";
import { getSanityDirectoryProfile } from "@/lib/directory/profile";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import { NAS_SEED_BRANDS, getNasBrandBySlug, getNasProductsByBrand } from "@/lib/nas/catalogue";
import {
  getBrandBySlug,
  getBrands,
  getPublishedProducts,
  getBrandProfileExtras,
} from "@/lib/products/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
// Dynamic: Sanity-first brands may not exist in Supabase static
// params yet, and the product list reads searchParams for paging.
export const revalidate = 86400;
export const dynamicParams = true;

const PAGE_SIZE = 12;

/**
 * Pre-render the known brand pages at build time. If Supabase is not
 * configured at build time, no params are returned and the pages
 * render on demand instead — the build must never fail for that.
 * @returns {Promise<Array<{ slug: string }>>}
 */
export async function generateStaticParams() {
  try {
    const slugs = new Set((await getBrands()).map((brand) => brand.slug));
    if (IS_NAS_SITE) for (const brand of NAS_SEED_BRANDS) slugs.add(brand.slug);
    return [...slugs].map((slug) => ({ slug }));
  } catch {
    return IS_NAS_SITE ? NAS_SEED_BRANDS.map((brand) => ({ slug: brand.slug })) : [];
  }
}

/**
 * Per-brand metadata from the live brand record.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    let [brand, profile] = await Promise.all([
      getBrandBySlug(slug).catch(() => null),
      getSanityDirectoryProfile("brand", slug),
    ]);
    if (!brand && IS_NAS_SITE) brand = getNasBrandBySlug(slug);
    if (!brand && !profile) return { title: "Brand not found", robots: { index: false, follow: true } };
    const name = profile?.title || brand.name;
    const description =
      profile?.seoDescription || profile?.summary ||
      brand?.description ||
      `${name} ${SITE.name.toLowerCase()} brand profile: history, headquarters and recorded products on ${SITE.fullName}.`;
    return {
      title: profile?.seoTitle || name,
      description,
      alternates: {
        canonical: `/brands/${slug}`,
      },
      openGraph: {
        title: `${name} | TechBoto`,
        description,
        url: `/brands/${slug}`,
        type: "website",
        images: [DEFAULT_OG_IMAGE],
      },
    };
  } catch {
    return { title: "Brands" };
  }
}

/**
 * The brand's product listing — reads `searchParams`, so it must live
 * behind a Suspense boundary (same pattern as the category page: the
 * shell prerenders statically and this part streams in).
 * @param {object} props
 * @param {import("@/lib/products/queries").Brand} props.brand
 * @param {Promise<{ page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
async function BrandProducts({ brand, searchParams }) {
  const search = await searchParams;
  const pageRaw = parseInt(
    typeof search.page === "string" ? search.page : "1",
    10,
  );
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const basePath = `/brands/${brand.slug}`;

  let allProducts = [];
  try {
    allProducts = brand.id && !(IS_NAS_SITE && brand.evidenceTier === "seed-detailed")
      ? await getPublishedProducts({ brandId: brand.id, sort: "name-asc", limit: 1000 })
      : [];
  } catch {
    allProducts = [];
  }
  if (IS_NAS_SITE) {
    const bySlug = new Map(allProducts.map((product) => [product.slug, product]));
    for (const seed of getNasProductsByBrand(brand.slug)) {
      if (!bySlug.has(seed.slug)) bySlug.set(seed.slug, seed);
    }
    allProducts = [...bySlug.values()];
  }
  const productDirectory = await getProductDirectoryListing(allProducts, { brandSlug: brand.slug });
  if (IS_NAS_SITE) {
    const detailedSlugs = new Set(productDirectory.detailed.map((entry) => entry.slug));
    for (const seed of getNasProductsByBrand(brand.slug)) {
      if (!detailedSlugs.has(seed.slug)) {
        productDirectory.detailed.push({
          slug: seed.slug, name: seed.name, brandSlug: seed.brandSlug,
          brandName: seed.brandName, typeSlug: seed.productTypeSlug,
          source: "nas-seed", product: seed, profile: seed.profile,
        });
      }
    }
    productDirectory.basic = productDirectory.basic.filter(
      (entry) => !productDirectory.detailed.some((detailed) => detailed.slug === entry.slug),
    );
  }
  const visibleBasicProducts = productDirectory.basic;
  // One combined detailed list (catalogue + Sanity-only) paginated
  // together. Previously catalogue rows were sliced to 12 while
  // every Sanity-only product rendered on page 1, so Aqara showed
  // all 20 products and still offered a Page 2.
  const paged = paginateItems(productDirectory.detailed, page, PAGE_SIZE);
  const total = paged.total;
  const visibleTotal = total + visibleBasicProducts.length;
  const totalPages = paged.totalPages;

  const buildPageHref = (targetPage) => {
    return targetPage > 1 ? `${basePath}?page=${targetPage}` : basePath;
  };

  const itemListJsonLd =
    paged.items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: paged.items.map((entry, i) => ({
            "@type": "ListItem",
            position: (paged.page - 1) * PAGE_SIZE + i + 1,
            name: entry.name,
            url: `${SITE_URL}/products/${entry.slug}`,
          })),
        }
      : null;

  return (
    <>
      {itemListJsonLd ? <JsonLd data={itemListJsonLd} /> : null}
      <p className="mt-8 border-t border-line pt-5 text-sm text-muted" aria-live="polite">
        {visibleTotal === 0
          ? `No ${SITE.name.toLowerCase()} products from ${brand.name} listed yet.`
          : `${visibleTotal} ${SITE.name.toLowerCase()} product${visibleTotal === 1 ? "" : "s"} from ${brand.name} — ${total} detailed, ${visibleBasicProducts.length} basic listing${visibleBasicProducts.length === 1 ? "" : "s"}${IS_NAS_SITE ? " — seed detailed evidence, revalidation pending" : ""}.`}
      </p>

      <div className="mt-4">
        {paged.items.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {paged.items.map((entry) =>
              entry.product ? (
                <ProductCard
                  key={entry.slug}
                  product={entry.product}
                  profile={entry.profile ?? null}
                  brandName={brand.name}
                />
              ) : (
                <ProductCard
                  key={entry.slug}
                  product={{
                    id: `sanity-${entry.slug}`,
                    slug: entry.slug,
                    name: entry.name,
                    model: entry.profile?.modelNumber ?? null,
                    tagline: entry.profile?.summary ?? null,
                    brands: { name: brand.name, slug: brand.slug },
                    verification_status: entry.profile?.verificationStatus ?? null,
                  }}
                  profile={entry.profile}
                  brandName={brand.name}
                />
              ),
            )}
          </div>
        ) : total === 0 ? null : (
          <NoProductsYet />
        )}
      </div>

      {total > PAGE_SIZE ? (
        <div className="mt-8">
          <Pagination page={paged.page} totalPages={totalPages} buildHref={buildPageHref} />
        </div>
      ) : null}
      <BasicListingCards
        listings={visibleBasicProducts}
        heading={`${brand.name} basic product listings`}
        description="Human-approved basic listings from the manufacturer's official website while we verify specifications for detailed TechBoto profiles. Basic listings make no compatibility claim."
      />
    </>
  );
}

/**
 * Brand page — the manufacturer's description and official website,
 * plus its published products. Brands are added as their products are
 * curated from official manufacturer sources; with none yet, the page
 * is an honest empty state.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @param {Promise<{ page?: string }>} props.searchParams
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function BrandPage({ params, searchParams }) {
  const { slug } = await params;

  let brand = null;
  let profile = null;
  let loadError = false;
  try {
    [brand, profile] = await Promise.all([
      getBrandBySlug(slug).catch(() => null),
      getSanityDirectoryProfile("brand", slug),
    ]);
    if (!brand && IS_NAS_SITE) brand = getNasBrandBySlug(slug);
    brand = brand
      ? { ...brand, ...(brand.evidenceTier === "seed-detailed" ? {} : await getBrandProfileExtras(slug).catch(() => ({}))) }
      : brand;
    if (!brand && profile) {
      // Sanity-first brand: verified in Studio, catalogue row may
      // follow. Detailed profile renders; product list stays empty
      // until Supabase products join by brand slug.
      brand = {
        id: null,
        slug,
        name: profile.title,
        description: profile.summary,
        foundation_year: profile.foundationYear ?? null,
        headquarters: profile.headquarters ?? null,
        history: profile.history ?? null,
        country_of_origin: profile.countryOfOrigin ?? null,
        website_url: profile.officialWebsiteUrl ?? null,
      };
    } else if (brand && profile) {
      brand = {
        ...brand,
        description: profile.summary || brand.description,
        foundation_year: profile.foundationYear ?? brand.foundation_year,
        headquarters: profile.headquarters || brand.headquarters,
        history: profile.history || brand.history,
        country_of_origin: profile.countryOfOrigin || brand.country_of_origin,
        website_url: profile.officialWebsiteUrl || brand.website_url,
      };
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
            title="This brand is unavailable right now"
            description="The product catalogue could not be loaded. Please try again in a moment."
          />
        </div>
      </div>
    );
  }
  if (!brand) notFound();
  brand = { ...brand, name: brandDisplayName(brand.name) };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: brand.name },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: `${SITE.name} Brands`, href: "/brands" },
          { label: brand.name },
        ]}
      />

      <div className="mt-6 flex items-start gap-5">
        <figure className="shrink-0">
          <BrandLogo brand={brand} size="lg" decorative={false} />
          <ImageProvenance image={brandLogoImage(brand)} className="mt-2 max-w-24" />
        </figure>
        <div>
          <p className="eyebrow">{SITE.name} brand profile{brand.evidenceLabel ? ` — ${brand.evidenceLabel}` : ""}</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">{brand.name}</h1>
          {brand.description ? <p className="mt-3 max-w-2xl leading-relaxed text-muted">{brand.description}</p> : null}
          {(brand.foundation_year || brand.headquarters || brand.history) ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{brand.foundation_year?<p><strong>Founded:</strong> {brand.foundation_year}</p>:null}{brand.headquarters?<p><strong>Headquarters:</strong> {brand.headquarters}</p>:null}{brand.history?<p className="sm:col-span-2"><strong>History:</strong> {brand.history}</p>:null}</div> : null}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {brand.country_of_origin ? (
              <span className="inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink">
                {brand.country_of_origin}
              </span>
            ) : null}
            {brand.website_url ? (
              <a
                href={brand.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Official website ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <DirectoryProfileSections profile={profile} name={brand.name} />

      <Suspense
        fallback={
          <div className="mt-8 rounded-lg border border-dashed border-line bg-surface px-6 py-10 text-center">
            <p className="text-sm text-muted">Loading products…</p>
          </div>
        }
      >
        <BrandProducts brand={brand} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
