import test from "node:test";import assert from "node:assert/strict";import {SMART_HOME_TYPES,matchesSmartHome,productSummary} from "../src/lib/smart-home.js";
test("smart home taxonomy",()=>assert.ok(SMART_HOME_TYPES.length>=8));
test("search matches brand and product",()=>assert.equal(matchesSmartHome({name:"Nest Doorbell",brands:{name:"Google"}},"google doorbell"),true));
test("summary has no exact price",()=>assert.equal("price" in productSummary({slug:"x"}),false));

test("taxonomy uses database smart-home type slugs",()=>{const slugs=SMART_HOME_TYPES.map(([slug])=>slug);assert.ok(slugs.includes("smart-hub"));assert.ok(slugs.includes("smart-lock"));assert.equal(new Set(slugs).size,slugs.length);});
