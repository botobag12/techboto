export const FOCUS_CATEGORY_SLUG = "smart-home";
export const SMART_HOME_TYPES = [
  ["smart-hub","Controllers & hubs","Alexa, Apple Home, Google Home, SmartThings and bridges"],
  ["smart-lighting","Lighting","Bulbs, switches, strips and scenes"],
  ["smart-security-accessory","Security & cameras","Cameras, doorbells and alarms"],
  ["locks-access","Locks & access","Smart locks and entry control"],
  ["climate","Climate","Thermostats, heating and air quality"],
  ["smart-sensor","Sensors","Motion, contact, leak and presence"],
  ["smart-switch","Energy","Plugs, switches and monitoring"],
  ["appliances","Appliances","Connected home appliances"],
];
export const ECOSYSTEMS=["Alexa","Apple Home","Google Home","SmartThings","Matter","Thread","Zigbee","Z-Wave","Wi-Fi","Bluetooth"];
export const normalizeSearch=(q="")=>q.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function matchesSmartHome(product,q){const hay=normalizeSearch([product?.name,product?.model,product?.tagline,product?.brands?.name].filter(Boolean).join(" "));return normalizeSearch(q).split(" ").filter(Boolean).every(w=>hay.includes(w));}
export function productSummary(p){return {id:p.id,name:p.name,model:p.model,slug:p.slug,tagline:p.tagline,brand:p.brands?.name||null,brandSlug:p.brands?.slug||null,verificationStatus:p.verification_status,pricePosition:p.price_position,href:`/products/${p.slug}`};}
export function brandSummary(b){return {id:b.id,name:b.name,slug:b.slug,description:b.description,websiteUrl:b.website_url,countryOfOrigin:b.country_of_origin,foundationYear:b.foundation_year??null,headquarters:b.headquarters??null,href:`/brands/${b.slug}`};}
