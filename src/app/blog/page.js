import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import EditorialCard from "@/components/sanity/EditorialCard";
import { SITE } from "@/lib/site-config";
import { getPublishedBlogPosts } from "@/lib/sanity/blog";
export const metadata={title:`${SITE.name} Blog`,description:`${SITE.fullName} blog: detailed brand and product articles — how to choose, why to choose, why not to choose, features, compatibility and our recommendation.`,alternates:{canonical:"/blog"}};
export const revalidate = 2592000; // 30d safety TTL, targeted invalidation; see docs/architecture-low-write.md
/** Blog listing. Empty until first researched, approved Smart Home article publishes in Sanity. @returns {Promise<import("react").ReactElement>} */
export default async function BlogPage(){
 const posts=await getPublishedBlogPosts();
 return(<div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
  <Breadcrumbs items={[{label:"Home",href:"/"},{label:"Blog"}]}/>
  <p className="eyebrow mt-6">{SITE.fullName} Blog</p>
  <h1 className="mt-2 text-3xl font-bold md:text-4xl">Detailed {SITE.name.toLowerCase()} articles, with our recommendation.</h1>
  <p className="mt-4 max-w-3xl leading-relaxed text-muted">Our blog covers {SITE.name.toLowerCase()} brands and products in depth: what they do, their features, how to choose between them, why we would choose one, why we would not, and what to check for compatibility before you buy.</p>
  {posts.length===0?(<div className="mt-10 rounded-lg border border-line bg-white p-8"><h2 className="text-xl font-bold">First articles are in research</h2><p className="mt-2 max-w-2xl leading-relaxed text-muted">We publish only after research against official sources, so nothing is listed here yet. Meanwhile, explore our <Link href="/brands" className="text-brand hover:underline">{SITE.key==="nas-storage"?"20 brand profiles":"100 brand profiles"}</Link>, <Link href="/products" className="text-brand hover:underline">{SITE.key==="nas-storage"?"225 detailed products":"1,534 detailed products"}</Link>, <Link href="/compare" className="text-brand hover:underline">comparisons</Link> and <Link href="/compatibility" className="text-brand hover:underline">compatibility checker</Link>.</p></div>)
  :(<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{posts.map(post=><EditorialCard key={post.slug} item={post} href={`/blog/${post.slug}`}/>)}</div>)}
 </div>);}
