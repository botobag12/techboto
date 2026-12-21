import {defineField,defineType} from "sanity";
export default defineType({name:"questionGuide",title:"Smart Home Question Guide",type:"document",fields:[
defineField({name:"title",type:"string",validation:r=>r.required().max(120)}),
defineField({name:"slug",type:"slug",options:{source:"title",maxLength:96},validation:r=>r.required()}),
defineField({name:"question",type:"string",validation:r=>r.required()}),
defineField({name:"intent",type:"string",options:{list:["what","how","why","where","which","will-it-work"]}}),
defineField({name:"answerFirst",title:"Answer first — our recommendation",type:"text",rows:4,validation:r=>r.required()}),
defineField({name:"problem",type:"text",rows:3}),defineField({name:"evidence",type:"text",rows:4}),
defineField({name:"ourPickProductSlug",type:"string"}),defineField({name:"relatedProductSlugs",type:"array",of:[{type:"string"}]}),
defineField({name:"relatedBrandSlugs",type:"array",of:[{type:"string"}]}),
defineField({name:"body",type:"array",of:[{type:"block"},{type:"image",options:{hotspot:true}}]}),
defineField({name:"faqs",type:"array",of:[{type:"object",fields:[defineField({name:"question",type:"string"}),defineField({name:"answer",type:"text"})]}]}),
defineField({name:"featuredImage",type:"image",options:{hotspot:true}}),
defineField({name:"countryTargeting",title:"Editorial targeting (backend only)",description:"Internal planning only. Never rendered as a public claim.",type:"string",options:{list:[{title:"UK",value:"uk"},{title:"USA",value:"us"},{title:"International",value:"international"}]},initialValue:"international"}),
defineField({name:"sources",type:"array",of:[{type:"object",fields:[defineField({name:"title",type:"string"}),defineField({name:"url",type:"url"})]}]}),
defineField({name:"publishedAt",type:"datetime"}),defineField({name:"lastVerifiedAt",type:"datetime"}),
defineField({name:"seoTitle",type:"string",validation:r=>r.max(60)}),defineField({name:"seoDescription",type:"text",rows:2,validation:r=>r.max(160)}),
]});
