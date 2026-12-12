import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import PortableText from "@/components/sanity/PortableText";
import EditorialCard from "@/components/sanity/EditorialCard";
import SourcesSection from "@/components/sanity/SourcesSection";
import ProductCard from "@/components/products/ProductCard";
import { SITE_URL, DEFAULT_OG_IMAGE, stripTitleSuffix } from "@/lib/site";
import { sanityImageUrl } from "@/lib/sanity/images";
import {
  formatPublishedDate,
  guideUrl,
  postCategoryLabel,
  postUrl,
} from "@/lib/sanity/urls";
import {
  getGuideBySlug,
  getGuides,
  getRelatedGuides,
} from "@/lib/sanity/queries";
import {
  getCategories,
  getPublishedProductBySlug,
} from "@/lib/products/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;
export const dynamicParams = true;

/**
 * Pre-render the known guide pages at build time. If Sanity is not
 * configured at build time, no params are returned and the pages
 * render on demand instead — the build must never fail for that.
 * @returns {Promise<Array<{ slug: string }>>}
 */
export async function generateStaticParams() {
  try {
    const guides = await getGuides();
    return guides.map((guide) => ({ slug: guide.slug }));
  } catch {
    return [];
  }
}

/**
 * Per-guide metadata: SEO title/description with fallbacks to the
 * title/excerpt, canonical URL and Open Graph (with the featured
 * image when one exists).
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const guide = await getGuideBySlug(slug);
    if (!guide) return { title: "Guide not found" };
    const title = stripTitleSuffix(guide.seoTitle || guide.title);
    const description =
      guide.seoDescription || guide.excerpt || "A TechBoto buying guide.";
    const imageUrl = sanityImageUrl(guide.featuredImage, { width: 1200 });
    return {
      title,
      description,
      alternates: {
        canonical: `/guides/${slug}`,
      },
      openGraph: {
        title: `${title} | TechBoto`,
        description,
        url: `/guides/${slug}`,
        type: "article",
        ...(guide.publishedAt ? { publishedTime: guide.publishedAt } : {}),
        ...(imageUrl
          ? { images: [{ url: imageUrl }] }
          : { images: [DEFAULT_OG_IMAGE] }),
      },
    };
  } catch {
    return { title: "Guides" };
  }
}

/**
 * Guide page — steps rendered as a clear numbered list when the
 * guide has them, then the portable-text body; related guides from
 * the same TechBoto category and related products from the catalogue
 * where genuinely relevant. Related product slugs that do not
 * resolve to a published product are silently skipped — a product
 * is never invented. Only published Sanity documents ever render
 * here: the client reads published content only, and an unknown slug
 * (or an unconfigured Sanity project) 404s honestly.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function GuidePage({ params }) {
  const { slug } = await params;

  let guide = null;
  try {
    guide = await getGuideBySlug(slug);
  } catch {
    guide = null;
  }
  if (!guide) notFound();

  // Related guides (same categorySlug, excluding this one). A
  // failure here only drops the section — the guide still renders.
  let relatedGuides = [];
  try {
    relatedGuides = await getRelatedGuides(slug, guide.categorySlug, 3);
  } catch {
    relatedGuides = [];
  }

  // Related products — resolve each slug against the live catalogue.
  // Slugs that do not resolve (unpublished, renamed or mistyped) are
  // skipped silently; nothing is invented to fill the gap.
  let relatedProducts = [];
  const productSlugs = Array.isArray(guide.relatedProductSlugs)
    ? guide.relatedProductSlugs.filter(Boolean)
    : [];
  if (productSlugs.length > 0) {
    try {
      const settled = await Promise.allSettled(
        productSlugs.map((productSlug) =>
          getPublishedProductBySlug(productSlug),
        ),
      );
      relatedProducts = settled
        .filter(
          (result) => result.status === "fulfilled" && result.value,
        )
        .map((result) => result.value);
    } catch {
      relatedProducts = [];
    }
  }

  // Category name for the eyebrow. Falls back to the raw slug when
  // Supabase is unreachable; the guide still renders.
  let categoryName = guide.categorySlug || null;
  if (guide.categorySlug) {
    try {
      const categories = await getCategories();
      const match = categories.find(
        (category) => category.slug === guide.categorySlug,
      );
      if (match) categoryName = match.name;
    } catch {
      categoryName = guide.categorySlug;
    }
  }

  const date = formatPublishedDate(guide.publishedAt);
  const verifiedDate = formatPublishedDate(guide.lastVerifiedAt);
  const imageSrc = sanityImageUrl(guide.featuredImage, { width: 1200 });
  const steps = Array.isArray(guide.steps) ? guide.steps : [];

  // Editor-picked related blogs (expanded references). A reference
  // to an unpublished post dereferences to null — drop those.
  const relatedBlogs = Array.isArray(guide.relatedBlogs)
    ? guide.relatedBlogs.filter(Boolean)
    : [];

  // Byline parts, joined with " · " — any missing part is dropped
  // rather than leaving a dangling separator.
  const bylineParts = [];
  if (date) bylineParts.push(`Published ${date}`);
  if (verifiedDate) bylineParts.push(`Last verified ${verifiedDate}`);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: `${SITE_URL}/guides`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `${SITE_URL}/guides/${slug}`,
      },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    ...(guide.excerpt ? { description: guide.excerpt } : {}),
    ...(guide.publishedAt ? { datePublished: guide.publishedAt } : {}),
    ...(imageSrc ? { image: imageSrc } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/guides/${slug}`,
    },
  };

  // HowTo structured data only when the guide genuinely has steps.
  const howToJsonLd =
    steps.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: guide.title,
          ...(guide.excerpt ? { description: guide.excerpt } : {}),
          ...(imageSrc ? { image: imageSrc } : {}),
          step: steps.map((step, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: step.title,
            text: step.text,
            url: `${SITE_URL}/guides/${slug}#step-${i + 1}`,
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={articleJsonLd} />
      {howToJsonLd ? <JsonLd data={howToJsonLd} /> : null}
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/guides" },
          { label: guide.title },
        ]}
      />

      <article className="mx-auto mt-8 max-w-3xl">
        {categoryName ? <p className="eyebrow">{categoryName}</p> : null}
        <h1 className="mt-2 text-3xl font-bold leading-tight md:text-4xl">
          {guide.title}
        </h1>
        {bylineParts.length > 0 ? (
          <p className="mt-3 text-sm text-muted">
            {bylineParts.join(" · ")}
          </p>
        ) : null}

        {imageSrc ? (
          <figure className="mt-6 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={guide.featuredImage?.alt || guide.title}
              className="w-full"
            />
          </figure>
        ) : null}

        {guide.excerpt ? (
          <p className="mt-6 text-lg leading-relaxed text-muted">
            {guide.excerpt}
          </p>
        ) : null}

        {steps.length > 0 ? (
          <section aria-label="Steps" className="mt-8">
            <h2 className="text-2xl font-bold">Steps</h2>
            <ol className="mt-4 space-y-4">
              {steps.map((step, i) => (
                <li
                  key={step._key || `step-${i}`}
                  id={`step-${i + 1}`}
                  className="flex gap-4 rounded-xl border border-line bg-white p-5 shadow-sm"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <div className="mt-2">
          <PortableText value={guide.body} />
        </div>

        <SourcesSection sources={guide.sources} />
      </article>

      {relatedProducts.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <p className="eyebrow">Products mentioned in this guide</p>
          <h2 className="mt-2 text-2xl font-bold">Related products</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {relatedGuides.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <p className="eyebrow">Keep reading</p>
          <h2 className="mt-2 text-2xl font-bold">Related guides</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedGuides.map((relatedGuide) => (
              <EditorialCard
                key={relatedGuide._id}
                item={relatedGuide}
                href={guideUrl(relatedGuide.slug)}
                categoryLabel={categoryName}
              />
            ))}
          </div>
        </section>
      ) : null}
      {relatedBlogs.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <p className="eyebrow">Learn more</p>
          <h2 className="mt-2 text-2xl font-bold">Related blogs</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedBlogs.map((relatedBlog) => (
              <EditorialCard
                key={relatedBlog._id}
                item={relatedBlog}
                href={postUrl(relatedBlog.slug)}
                categoryLabel={
                  relatedBlog.category
                    ? postCategoryLabel(relatedBlog.category)
                    : null
                }
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
