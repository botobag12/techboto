import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import PageBanner from "@/components/PageBanner";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { getCategoryBySlug, getProductTypes, getPublishedProducts } from "@/lib/products/queries";
import { SMART_HOME_TYPES, matchesSmartHome } from "@/lib/smart-home";
import BasicListingCards from "@/components/directory/BasicListingCards";
import { listBasicProductListings, mergeBasicListings } from "@/lib/directory/service";
export const revalidate = 60;
export const metadata = { title:"Smart Home Products Worldwide", description:"Verified smart home products from every brand: specifications, comparisons and compatibility checks.", alternates:{canonical:"/products"} };
/** All smart-home products, regardless of brand. @param {object} props @param {Promise<{type?:string,q?:string}>} props.searchParams @returns {Promise<import("react").ReactElement>} */
export default async function ProductsPage({searchParams}){
 const search=await searchParams; const typeSlug=typeof search?.type==="string"?search.type:""; const q=typeof search?.q==="string"?search.q:"";
 let products=[]; let error=false;
 try{
  const category=await getCategoryBySlug("smart-home");
  const types=category?await getProductTypes(category.id):[];
  const type=types.find((t)=>t.slug===typeSlug);
  products=await getPublishedProducts({productTypeId:type?.id,limit:500,sort:"name-asc"});
  if(q) products=products.filter((p)=>matchesSmartHome(p,q));
 }catch{ error=true; }
 // Approved basic product listings, labelled and de-duplicated
 // against published products; filtered with the same type/search.
 let basicProducts=mergeBasicListings(products,await listBasicProductListings()).slice(products.length);
 if(typeSlug) basicProducts=basicProducts.filter((p)=>p.productTypeSlug===typeSlug);
 if(q) basicProducts=basicProducts.filter((p)=>matchesSmartHome({name:p.name,model:p.model,brands:{name:p.brandName}},q));
 return <div>
  <PageBanner title="TechBoto Smart Home Products" subtitle="Every verified smart home product in one place, regardless of brand. Brand is shown on every card; compatibility decides our recommendation." image="/images/banners/categories.webp" imageWidth={2352} imageHeight={1008}/>
  <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
   <Breadcrumbs items={[{label:"Home",href:"/"},{label:"Smart Home Products"}]}/>
   <div className="mt-6 flex flex-wrap gap-2"><Link className="btn-secondary" href="/products">All smart home</Link>{SMART_HOME_TYPES.map(([slug,name])=><Link key={slug} className="btn-secondary" href={`/products?type=${slug}`}>{name}</Link>)}</div>
   <p className="mt-6 border-t border-line pt-5 text-sm text-muted">{error?"Products unavailable right now.":`${products.length} smart home product${products.length===1?"":"s"} shown.`}</p>
   {products.length?<div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((p)=><ProductCard key={p.id} product={p}/>)}</div>:
   basicProducts.length?null:
   <div className="mt-8"><EmptyState title="No smart home products found" description="Try another category or search term. New brands and products are added only after official-source verification."/></div>}
   <BasicListingCards listings={basicProducts} heading="More smart home products" description="These products have a human-approved basic listing from the manufacturer's official website while we verify specifications for their detailed TechBoto profile. Basic listings make no compatibility claim."/>
  </div></div>;
}
