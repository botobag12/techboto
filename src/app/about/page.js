import Link from "next/link";import Breadcrumbs from "@/components/layout/Breadcrumbs";
export const metadata={title:"About TechBoto Smart Home",description:"TechBoto Smart Home is an independent smart home information centre: worldwide brand profiles, product specifications, comparisons and compatibility checks.",alternates:{canonical:"/about"}};
/** About TechBoto Smart Home. @returns {import("react").ReactElement} */
export default function AboutPage(){return <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
<Breadcrumbs items={[{label:"Home",href:"/"},{label:"About TechBoto Smart Home"}]}/>
<p className="eyebrow mt-6">About TechBoto Smart Home</p>
<h1 className="mt-2 text-3xl font-bold md:text-4xl">Smart home decisions should be easier.</h1>
<p className="mt-4 leading-relaxed text-muted">TechBoto Smart Home is an independent information centre for smart home brands and products worldwide. We profile brands, record verified specifications, compare products of the same type and check compatibility deterministically. We are not a store.</p>
<h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">What we recommend</h2>
<p className="mt-4 leading-relaxed text-muted">Our pick is the product that works with your home, your ecosystem and your region — Alexa, Apple Home, Google Home, SmartThings, Matter, Thread, Zigbee or Z-Wave. Missing information is shown as “Not specified” and compatibility is Unknown, never guessed.</p>
<div className="mt-8 grid gap-4 sm:grid-cols-2">
{[["Brand profiles","History, foundation year, headquarters, official website and products inside each profile.","/brands"],["Products","Every verified smart home product, regardless of brand, with brand shown on each card.","/products"],["Categories","Controllers, lighting, security, locks, climate, sensors, energy and appliances.","/categories"],["Compatibility","Will it work with what you already own? Check before you buy.","/compatibility"]].map(([t,d,h])=><Link key={h} href={h} className="rounded-lg border border-line bg-white p-5 hover:border-brand"><h3 className="text-lg font-bold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{d}</p></Link>)}
</div>
<p className="mt-8 leading-relaxed text-muted">Specifications trace to official manufacturer sources. We do not claim first-hand testing that did not happen, and exact prices are not shown.</p>
</div>;}
