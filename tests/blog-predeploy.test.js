import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(p)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("nav has Home and Blog, logo links home, footer Explore has Blog",()=>{
 const h=read("src/components/layout/Header.js"),f=read("src/components/layout/Footer.js");
 assert.match(h,/label: "Home", href: "\/"/);assert.match(h,/label: "Blog", href: "\/blog"/);
 assert.match(h,/href="\/"[^>]*aria-label=\{`\$\{fullName\} — home`\}/);
 assert.match(h,/\{shortName\}/);assert.match(f,/title: "Explore"[\s\S]*label: "Blog", href: "\/blog"/);
});
test("blog gate hides legacy posts and future posts",()=>{
 const b=read("src/lib/sanity/blog.js");
 assert.match(b,/siteSection == "\$\{SITE\.key\}"/);assert.match(b,/published-current/);assert.match(b,/publishedAt <= now\(\)/);
 assert.doesNotMatch(b.split("const SUMMARY")[1],/targetMarkets|internalNotes/);
});
test("blog schema has detailed judgement fields",()=>{
 const s=read("src/sanity/schemas/post.js");
 for(const f of ["featuredImage","relatedBrandSlugs","relatedProductSlugs","howToChoose","whyChoose","whyNotChoose","features","recommendation","faqs","compatibilityNotes"])assert.match(s,new RegExp(f));
});
test("about states current counts and offers; sitemap includes blog",()=>{
 const a=read("src/app/about/page.js"),m=read("src/app/sitemap.js");
 assert.match(a,/100 detailed brand profiles/);assert.match(a,/1,534 detailed products/);
 assert.match(a,/guides and a blog/);assert.match(m,/"\/blog"/);assert.match(m,/getPublishedBlogPosts/);
});
