import { brandLogoImage, productCardImage } from "./products/media.js";
export const FOCUS_CATEGORY_SLUG = "smart-home";
export const SMART_HOME_TYPES = [
  ["smart-hub","Controllers & hubs","Alexa, Apple Home, Google Home, SmartThings and bridges"],
  ["smart-lighting","Lighting","Bulbs, switches, strips and scenes"],
  ["security-camera","Security & cameras","Cameras, video doorbells and alarms"],
  ["smart-lock","Locks & access","Smart locks and entry control"],
  ["smart-thermostat","Climate","Thermostats, heating and air quality"],
  ["smart-sensor","Sensors","Motion, contact, leak and presence"],
  ["smart-switch","Energy & switches","Plugs, switches, dimmers and monitoring"],
  ["smart-controller","Controllers & remotes","Remotes and scene controllers"],
  ["home-automation-device","Automation","Bridges and automation devices"],
  ["smart-security-accessory","Security accessories","Locks, cameras and security sensors"],
  ["smart-appliance","Appliances","Connected home appliances"],
];
export const ECOSYSTEMS=["Alexa","Apple Home","Google Home","SmartThings","Matter","Thread","Zigbee","Z-Wave","Wi-Fi","Bluetooth"];
export const normalizeSearch=(q="")=>q.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
export function matchesSmartHome(product,q){const hay=normalizeSearch([product?.name,product?.model,product?.tagline,product?.brands?.name].filter(Boolean).join(" "));return normalizeSearch(q).split(" ").filter(Boolean).every(w=>hay.includes(w));}
export function productSummary(p){const image=productCardImage(p);const logo=p.brands?brandLogoImage(p.brands):null;return {id:p.id,name:p.name,model:p.model,slug:p.slug,tagline:p.tagline,brand:p.brands?.name||null,brandSlug:p.brands?.slug||null,brandLogo:logo?{src:logo.src,alt:logo.alt,provenanceText:logo.provenanceText}:null,image:image?{src:image.src,alt:image.alt,isIllustrative:image.isIllustrative,illustrativeLabel:image.illustrativeLabel,caption:image.caption,provenanceText:image.provenanceText}:null,verificationStatus:p.verification_status,pricePosition:p.price_position,href:`/products/${p.slug}`};}
export function brandSummary(b){const logo=brandLogoImage(b);return {id:b.id,name:b.name,slug:b.slug,description:b.description,websiteUrl:b.website_url,countryOfOrigin:b.country_of_origin,foundationYear:b.foundation_year??null,headquarters:b.headquarters??null,logo:logo?{src:logo.src,alt:logo.alt,caption:logo.caption,provenanceText:logo.provenanceText}:null,href:`/brands/${b.slug}`};}
