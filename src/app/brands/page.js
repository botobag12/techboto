import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import EmptyState from "@/components/ui/EmptyState";
import { getBrands, getPublishedProducts } from "@/lib/products/queries";
export const revalidate = 3600;
export const metadata = { title:"Smart Home Brands Worldwide", description:"TechBoto Smart Home brand profiles worldwide: description, history, foundation year, headquarters, official website and verified products.", alternates:{canonical:"/brands"} };
/** Worldwide smart-home brand index. @returns {Promise<import("react").ReactElement>} */
export default async function BrandsPage(){
 let brands=[]; let products=[]; let error=false;
 try{ [brands,products]=await Promise.all([getBrands(),getPublishedProducts({limit:500,sort:"name-asc"})]); }catch{ error=true; }
 const counts={}; for(const p of products){ if(p.brands?.slug) counts[p.brands.slug]=(counts[p.brands.slug]||0)+1; }
 return <div>
  <PageBanner title="TechBoto Smart Home Brands" subtitle="Brand profiles worldwide, like courier profiles: description, history, foundation year, headquarters and every verified smart home product inside." image="/images/banners/categories.webp" imageWidth={2352} imageHeight={1008}/>
  <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
   <Breadcrumbs items={[{label:"Home",href:"/"},{label:"Smart Home Brands"}]}/>
   <p className="mt-6 max-w-3xl text-muted">We recommend opening the brand profile before choosing a product: ecosystem, regional availability and support decide whether a device belongs in your home.</p>
   {error||!brands.length ? <div className="mt-8"><EmptyState title="Smart home brands unavailable" description="The catalogue could not be loaded right now. Please try again."/></div> :
   <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{brands.map((brand)=>
    <Link key={brand.id} href={`/brands/${brand.slug}`} className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md">
     <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-xl font-bold text-brand">{brand.name.charAt(0).toUpperCase()}</span>
     <p className="eyebrow mt-4">Smart Home brand</p><h2 className="mt-1 text-lg font-bold">{brand.name}</h2>
     <p className="mt-2 line-clamp-3 text-sm text-muted">{brand.description||"Smart home brand profile and verified products."}</p>
     <p className="mt-4 text-sm font-medium text-brand">{counts[brand.slug]||0} verified product{(counts[brand.slug]||0)===1?"":"s"} →</p>
    </Link>)}</div>}
  </div></div>;
}
