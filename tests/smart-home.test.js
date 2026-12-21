import test from "node:test";import assert from "node:assert/strict";import {SMART_HOME_TYPES,matchesSmartHome,productSummary,brandSummary} from "../src/lib/smart-home.js";
test("smart home taxonomy",()=>assert.ok(SMART_HOME_TYPES.length>=8));
test("search matches brand and product",()=>assert.equal(matchesSmartHome({name:"Nest Doorbell",brands:{name:"Google"}},"google doorbell"),true));
test("summary has no exact price",()=>assert.equal("price" in productSummary({slug:"x"}),false));

test("taxonomy uses database smart-home type slugs",()=>{const slugs=SMART_HOME_TYPES.map(([slug])=>slug);assert.ok(slugs.includes("smart-hub"));assert.ok(slugs.includes("smart-lock"));assert.equal(new Set(slugs).size,slugs.length);});

const logoMedia={media_type:"logo",storage_path:"brands/aqara/logo.svg",alt_text:"",source_name:"Aqara brand assets",licence:"Trademark use to identify products",attribution_required:false,attribution_text:null,is_ai_generated:false,commercial_use_allowed:true};
test("brand summary exposes licensed logo with provenance, else null",()=>{
  const b=brandSummary({slug:"aqara",name:"Aqara",logo_media:logoMedia});
  assert.equal(b.logo.src,"/images/brands/logo.svg");assert.equal(b.logo.alt,"Aqara logo");
  assert.match(b.logo.provenanceText,/Aqara brand assets/);
  assert.equal(brandSummary({slug:"aqara",name:"Aqara",logo_media:{...logoMedia,commercial_use_allowed:null}}).logo,null);
  assert.equal(brandSummary({slug:"aqara",name:"Aqara"}).logo,null);
});
test("product summary exposes image provenance and illustrative flag",()=>{
  const p=productSummary({slug:"hub",name:"Hub",brands:{name:"Aqara",slug:"aqara",logo_media:logoMedia},
    primary_media:{storage_path:"products/hub/main.png",alt_text:"",source_name:"TechBoto",licence:"Own illustrative image",attribution_required:false,attribution_text:null,is_ai_generated:true,commercial_use_allowed:true}});
  assert.equal(p.image.isIllustrative,true);assert.match(p.image.illustrativeLabel,/not a product photograph/);
  assert.equal(p.brandLogo.alt,"Aqara logo");
  assert.equal(productSummary({slug:"x",name:"X"}).image,null);
});
