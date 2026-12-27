import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PortableText from "@/components/sanity/PortableText";
import { getPublishedBlogPost, getPublishedBlogPosts } from "@/lib/sanity/blog";
import { sanityImageUrl } from "@/lib/sanity/images";
import { formatPublishedDate, postCategoryLabel } from "@/lib/sanity/urls";

export const revalidate = 7776000; // 90d safety TTL, Sanity webhook invalidates targeted article
export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) return { title: "Not found", robots: { index: false, follow: false } };
  const image = sanityImageUrl(post.featuredImage, { width: 1200 });
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: image ? { images: [{ url: image, alt: post.featuredImage?.alt || post.title }] } : undefined,
  };
}
function Section({ title, children }) {
  if (!children) return null;
  return (<section className="mt-10"><h2 className="text-2xl font-bold">{title}</h2><div className="mt-3 leading-relaxed text-muted">{children}</div></section>);
}
function List({ items }) {
  if (!items?.length) return null;
  return (<ul className="list-disc space-y-2 pl-6">{items.map((item) => <li key={item}>{item}</li>)}</ul>);
}
/** Blog detail — renders only gated published Smart Home posts. @returns {Promise<import("react").ReactElement>} */
export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) notFound();
  const image = sanityImageUrl(post.featuredImage, { width: 1600 });
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]} />
      <p className="eyebrow mt-6">{postCategoryLabel(post.category)}</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">{post.author} · {formatPublishedDate(post.publishedAt)}{post.updatedAt ? ` · Updated ${formatPublishedDate(post.updatedAt)}` : ""}</p>
      {post.excerpt ? <p className="mt-4 text-lg leading-relaxed text-muted">{post.excerpt}</p> : null}
      {image ? (<figure className="mt-8 overflow-hidden rounded-xl border border-line"><img src={image} alt={post.featuredImage?.alt || post.title} className="aspect-[16/9] w-full object-cover" />{post.featuredImage?.isIllustrative || post.featuredImage?.caption || post.featuredImage?.credit ? <figcaption className="px-4 py-2 text-sm text-muted">{post.featuredImage.isIllustrative ? "Illustrative image — not a product photograph. " : ""}{post.featuredImage.caption || ""}{post.featuredImage.credit ? ` ${post.featuredImage.credit}` : ""}</figcaption> : null}</figure>) : null}
      {post.verdictHeadline || post.recommendation ? (<div className="mt-8 rounded-lg border border-brand bg-white p-6"><h2 className="text-xl font-bold">{post.verdictHeadline || "Our recommendation"}</h2>{post.recommendation ? <p className="mt-2 leading-relaxed text-muted">{post.recommendation}</p> : null}</div>) : null}
      <PortableText value={post.body} />
      <Section title="Features"><List items={post.features} /></Section>
      <Section title="How to choose">{post.howToChoose ? <p>{post.howToChoose}</p> : null}</Section>
      <Section title="Why we would choose it">{post.whyChoose ? <p>{post.whyChoose}</p> : null}</Section>
      <Section title="Why we would not choose it">{post.whyNotChoose ? <p>{post.whyNotChoose}</p> : null}</Section>
      <Section title="Strengths"><List items={post.strengths} /></Section>
      <Section title="Considerations"><List items={post.considerations} /></Section>
      <Section title="Compatibility notes">{post.compatibilityNotes ? <p>{post.compatibilityNotes}</p> : null}</Section>
      <Section title="Setup requirements"><List items={post.setupRequirements} /></Section>
      {post.faqs?.length ? (<section className="mt-10"><h2 className="text-2xl font-bold">Questions</h2>{post.faqs.map((faq) => (<div key={faq.question} className="mt-4"><h3 className="font-bold">{faq.question}</h3><p className="mt-1 leading-relaxed text-muted">{faq.answer}</p></div>))}</section>) : null}
      {post.relatedBrandSlugs?.length || post.relatedProductSlugs?.length ? (<section className="mt-10"><h2 className="text-2xl font-bold">Explore on TechBoto</h2><ul className="mt-3 space-y-2">{(post.relatedBrandSlugs || []).map((s) => <li key={s}><Link className="text-brand hover:underline" href={`/brands/${s}`}>{s.replaceAll("-", " ")} brand profile</Link></li>)}{(post.relatedProductSlugs || []).map((s) => <li key={s}><Link className="text-brand hover:underline" href={`/products/${s}`}>{s.replaceAll("-", " ")} product profile</Link></li>)}</ul></section>) : null}
      {post.sources?.length ? (<section className="mt-10 border-t border-line pt-6"><h2 className="text-xl font-bold">Official sources</h2><ul className="mt-3 space-y-2">{post.sources.map((s) => <li key={s.url}><a className="text-brand hover:underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul></section>) : null}
    </article>
  );
}
