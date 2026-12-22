import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
export const metadata={title:"Smart Home Guides",description:"TechBoto Smart Home guides: detailed brand and product guidance — how to choose, why to choose, why not to choose, features, compatibility and our recommendation.",alternates:{canonical:"/guides"}};
/** Guides listing, empty until first researched guide publishes. */
export default function GuidesPage(){
 return(<div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
  <Breadcrumbs items={[{label:"Home",href:"/"},{label:"Guides"}]}/>
  <p className="eyebrow mt-6">TechBoto Smart Home Guides</p>
  <h1 className="mt-2 text-3xl font-bold md:text-4xl">Smart home guides, with our recommendation.</h1>
  <p className="mt-4 max-w-3xl leading-relaxed text-muted">Our guides cover smart home brands and products in depth: what they do, their features, how to choose between them, why we would choose one, why we would not, and what to check for compatibility before you buy.</p>
  <div className="mt-10 rounded-lg border border-line bg-white p-8"><h2 className="text-xl font-bold">First guides are in research</h2><p className="mt-2 max-w-2xl leading-relaxed text-muted">We publish only after research against official sources, so nothing is listed here yet. Meanwhile, explore our <Link href="/brands" className="text-brand hover:underline">100 brand profiles</Link>, <Link href="/products" className="text-brand hover:underline">1,534 detailed products</Link>, <Link href="/blog" className="text-brand hover:underline">blog</Link>, <Link href="/compare" className="text-brand hover:underline">comparisons</Link> and <Link href="/compatibility" className="text-brand hover:underline">compatibility checker</Link>.</p></div>
 </div>);}
