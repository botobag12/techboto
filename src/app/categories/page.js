import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import { SMART_HOME_TYPES, ECOSYSTEMS } from "@/lib/smart-home";
export const revalidate = 3600;
export const metadata = { title: "Smart Home Categories", description: "Browse TechBoto Smart Home categories: controllers, lighting, security, locks, climate, sensors, energy and appliances.", alternates:{canonical:"/categories"}, openGraph:{title:"Smart Home Categories | TechBoto",description:"Controllers, lighting, security, locks, climate, sensors, energy and appliances.",url:"/categories",type:"website",images:[DEFAULT_OG_IMAGE]} };
const breadcrumbJsonLd={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:`${SITE_URL}/`},{"@type":"ListItem",position:2,name:"Smart Home Categories"}]};
/** Smart-home subcategories only. @returns {import("react").ReactElement} */
export default function CategoriesPage(){
 return <div><JsonLd data={breadcrumbJsonLd}/>
 <PageBanner title="TechBoto Smart Home Categories" subtitle="One focus, done properly: controllers, lighting, security, locks, climate, sensors and energy — each with compatibility-first specifications." image="/images/banners/categories.webp" imageWidth={2352} imageHeight={1008}/>
 <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
 <Breadcrumbs items={[{label:"Home",href:"/"},{label:"Smart Home Categories"}]}/>
 <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
 {SMART_HOME_TYPES.map(([slug,name,description])=><Link key={slug} href={`/categories/smart-home?type=${slug}`} className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md"><p className="eyebrow">Smart Home</p><h2 className="mt-2 text-lg font-bold text-ink">{name}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{description}</p><p className="mt-4 text-sm font-medium text-brand">Browse {name.toLowerCase()} →</p></Link>)}
 </div>
 <section className="mt-14 rounded-2xl bg-brand px-6 py-10 text-white"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Compatibility first</p><h2 className="mt-2 text-2xl font-bold text-white">We recommend checking the ecosystem before the product</h2><p className="mt-3 max-w-3xl leading-relaxed text-white/85">Our pick is always the product that works with your home. Check {ECOSYSTEMS.join(", ")} support, exact model and regional variant before you buy.</p><Link href="/compatibility" className="mt-6 inline-flex rounded-md bg-white px-5 py-2.5 font-medium text-brand">Check compatibility →</Link></section>
 </div></div>;
}
