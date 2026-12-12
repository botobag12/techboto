import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import PortableText from "@/components/sanity/PortableText";
import EditorialCard from "@/components/sanity/EditorialCard";
import SourcesSection from "@/components/sanity/SourcesSection";
import { SITE_URL, DEFAULT_OG_IMAGE, stripTitleSuffix } from "@/lib/site";
import { sanityImageUrl } from "@/lib/sanity/images";
import {
  formatPublishedDate,
  guideUrl,
  postCategoryLabel,
  postUrl,
} from "@/lib/sanity/urls";
import {
  getPostBySlug,
  getPosts,
  getRelatedPosts,
} from "@/lib/sanity/queries";

// Public pages are static with revalidation (ARCHITECTURE.md §4);
// on-demand revalidation on admin publish arrives in Phase 4.
export const revalidate = 3600;
export const dynamicParams = true;

/**
 * Pre-render the known article pages at build time. If Sanity is
 * not configured at build time, no params are returned and the pages
 * render on demand instead — the build must never fail for that.
 * @returns {Promise<Array<{ slug: string }>>}
 */
export async function generateStaticParams() {
  try {
    const posts = await getPosts({ limit: 1000, offset: 0 });
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

/**
 * Per-article metadata: SEO title/description with fallbacks to the
 * title/excerpt, canonical URL and Open Graph (with the featured
 * image when one exists).
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("next").Metadata>}
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const post = await getPostBySlug(slug);
    if (!post) return { title: "Article not found" };
    const title = stripTitleSuffix(post.seoTitle || post.title);
    const description =
      post.seoDescription || post.excerpt || "An article from the TechBoto blog.";
    const imageUrl = sanityImageUrl(post.featuredImage, { width: 1200 });
    return {
      title,
      description,
      alternates: {
        canonical: `/blog/${slug}`,
      },
      openGraph: {
        title: `${title} | TechBoto`,
        description,
        url: `/blog/${slug}`,
        type: "article",
        ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
        ...(imageUrl
          ? { images: [{ url: imageUrl }] }
          : { images: [DEFAULT_OG_IMAGE] }),
      },
    };
  } catch {
    return { title: "Blog" };
  }
}

/**
 * Blog article page — featured image, author and published date,
 * portable-text body, and related articles from the same editorial
 * category. Only published Sanity documents ever render here: the
 * client reads published content only, and an unknown slug (or an
 * unconfigured Sanity project) 404s honestly.
 * @param {object} props
 * @param {Promise<{ slug: string }>} props.params
 * @returns {Promise<import("react").ReactElement>}
 */
export default async function BlogArticlePage({ params }) {
  const { slug } = await params;

  let post = null;
  try {
    post = await getPostBySlug(slug);
  } catch {
    post = null;
  }
  if (!post) notFound();

  // Related articles (same category, excluding this one). A failure
  // here only drops the section — the article still renders.
  let related = [];
  try {
    related = await getRelatedPosts(slug, post.category, 3);
  } catch {
    related = [];
  }

  const date = formatPublishedDate(post.publishedAt);
  const updatedDate = formatPublishedDate(post.updatedAt);
  const categoryLabel = post.category
    ? postCategoryLabel(post.category)
    : null;
  const imageSrc = sanityImageUrl(post.featuredImage, { width: 1200 });

  // Editor-picked related guides (expanded references). A reference
  // to an unpublished guide dereferences to null — drop those.
  const relatedGuides = Array.isArray(post.relatedGuides)
    ? post.relatedGuides.filter(Boolean)
    : [];

  // Byline parts, joined with " · " — any missing part is dropped
  // rather than leaving a dangling separator.
  const bylineParts = [];
  if (post.author) bylineParts.push(`By ${post.author}`);
  if (date) bylineParts.push(date);
  if (updatedDate) bylineParts.push(`Updated ${updatedDate}`);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${SITE_URL}/blog`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${SITE_URL}/blog/${slug}`,
      },
    ],
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    ...(post.excerpt ? { description: post.excerpt } : {}),
    ...(post.author
      ? { author: { "@type": "Person", name: post.author } }
      : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    ...(imageSrc ? { image: imageSrc } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${slug}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={articleJsonLd} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.title },
        ]}
      />

      <article className="mx-auto mt-8 max-w-3xl">
        {categoryLabel ? (
          <p className="eyebrow">{categoryLabel}</p>
        ) : null}
        <h1 className="mt-2 text-3xl font-bold leading-tight md:text-4xl">
          {post.title}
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
              alt={post.featuredImage?.alt || post.title}
              className="w-full"
            />
          </figure>
        ) : null}

        {post.excerpt ? (
          <p className="mt-6 text-lg leading-relaxed text-muted">
            {post.excerpt}
          </p>
        ) : null}

        <div className="mt-2">
          <PortableText value={post.body} />
        </div>

        <SourcesSection sources={post.sources} />
      </article>

      {related.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <p className="eyebrow">Keep reading</p>
          <h2 className="mt-2 text-2xl font-bold">Related articles</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedPost) => (
              <EditorialCard
                key={relatedPost._id}
                item={relatedPost}
                href={postUrl(relatedPost.slug)}
                categoryLabel={
                  relatedPost.category
                    ? postCategoryLabel(relatedPost.category)
                    : null
                }
              />
            ))}
          </div>
        </section>
      ) : null}

      {relatedGuides.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <p className="eyebrow">Buying guides</p>
          <h2 className="mt-2 text-2xl font-bold">Related guides</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedGuides.map((relatedGuide) => (
              <EditorialCard
                key={relatedGuide._id}
                item={relatedGuide}
                href={guideUrl(relatedGuide.slug)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
