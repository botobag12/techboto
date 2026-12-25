import { defineField, defineType } from "sanity";

/**
 * Post — a blog article (Phase 7 editorial).
 * Editorial only: product references are TechBoto product slugs
 * (strings), never Sanity references to product data.
 */
export default defineType({
  name: "post",
  title: "Blog Post (Smart Home)",
  groups: [
    { name: "article", title: "Article", default: true },
    { name: "judgement", title: "Our judgement" },
    { name: "seo", title: "SEO" },
    { name: "backend", title: "Backend only" },
  ],
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(250),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Buying guides", value: "buying-guides" },
          { title: "Explained", value: "explained" },
          { title: "Compatibility", value: "compatibility" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        { type: "image", options: { hotspot: true }, fields: [defineField({name:"alt",title:"Alt text",type:"string"}),defineField({name:"caption",type:"string"}),defineField({name:"credit",title:"Image credit / provenance",type:"string"}),defineField({name:"isIllustrative",title:"Illustrative image",type:"boolean",initialValue:false})] },
      ],
    }),
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: "featuredImage",
      title: "Featured image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
        defineField({ name: "caption", title: "Caption", type: "string" }),
        defineField({ name: "credit", title: "Image credit / provenance", type: "string", description: "Source and licence. Never present an illustrative image as a product photograph." }),
        defineField({ name: "isIllustrative", title: "Illustrative image (not a product photograph)", type: "boolean", initialValue: false }),
      ],
    }),
    defineField({
      name: "relatedProductSlugs",
      title: "Related product slugs",
      description: "TechBoto product slugs (from Supabase) mentioned in this article.",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "countryTargeting",
      title: "Country targeting",
      description:
        "Which market this article is written for. International serves both the US and UK; use a country value only when the article has genuinely localised content for that market.",
      type: "string",
      options: {
        list: [
          { title: "International", value: "international" },
          { title: "United States", value: "us" },
          { title: "United Kingdom", value: "uk" },
        ],
      },
      initialValue: "international",
    }),
    defineField({
      name: "primaryKeyword",
      title: "Primary keyword",
      description: "The one search query this article primarily targets.",
      type: "string",
    }),
    defineField({
      name: "secondaryKeywords",
      title: "Secondary keywords",
      description: "Related search queries this article also covers.",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "searchIntent",
      title: "Search intent",
      description: "The search intent this article serves (content strategy §3B).",
      type: "string",
      options: {
        list: [
          { title: "Informational", value: "informational" },
          {
            title: "Commercial investigation",
            value: "commercial investigation",
          },
          { title: "Comparison", value: "comparison" },
          { title: "Compatibility", value: "compatibility" },
          {
            title: "Transactional support",
            value: "transactional support",
          },
        ],
      },
    }),
    defineField({
      name: "sources",
      title: "Sources",
      description:
        "Authoritative references used for the important claims in this article (content strategy §9).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "relatedBlogs",
      title: "Related blogs",
      description:
        "Other blog articles this article links to (content strategy §6).",
      type: "array",
      of: [{ type: "reference", to: [{ type: "post" }] }],
    }),
    defineField({
      name: "relatedGuides",
      title: "Related guides",
      description:
        "Buying guides this article links to (content strategy §6).",
      type: "array",
      of: [{ type: "reference", to: [{ type: "guide" }] }],
    }),
    defineField({
      name: "updatedAt",
      title: "Updated at",
      description:
        "Set when the article is meaningfully updated after publication. Never change the publication date to make an article appear fresh.",
      type: "datetime",
    }),
    defineField({ name: "siteSection", title: "Site section", type: "string", group: "backend", options: { list: [{ title: "Smart Home", value: "smart-home" }, { title: "NAS & Storage", value: "nas-storage" }] }, initialValue: "smart-home", description: "Only posts sectioned for a site can appear on that site blog. Legacy posts without this stay hidden." }),
    defineField({ name: "workflowStatus", title: "Workflow status (backend only)", type: "string", group: "backend", options: { list: ["researching","drafting","verifying","owner-review","ready-to-publish","published-current","needs-refresh","archived"] }, initialValue: "researching", description: "Public only at published-current with a past publishedAt. Never rendered." }),
    defineField({ name: "targetMarkets", title: "Target markets (backend only)", type: "array", group: "backend", of: [{ type: "string" }], options: { list: [{title:"UK",value:"uk"},{title:"USA",value:"us"},{title:"International",value:"international"}] }, description: "Editorial targeting only; never a public claim." }),
    defineField({ name: "internalNotes", title: "Internal notes (backend only)", type: "text", rows: 3, group: "backend" }),
    defineField({ name: "subjectType", title: "Article subject", type: "string", options: { list: [{title:"Product",value:"product"},{title:"Brand",value:"brand"},{title:"Category",value:"category"},{title:"Comparison",value:"comparison"},{title:"General",value:"general"}] } }),
    defineField({ name: "relatedBrandSlugs", title: "Related brand slugs", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "verdictHeadline", title: "Verdict headline (our pick)", type: "string", group: "judgement" }),
    defineField({ name: "recommendation", title: "Our recommendation", type: "text", rows: 4, group: "judgement", description: "Owned judgement with evidence. Never claim first-hand testing that did not happen." }),
    defineField({ name: "howToChoose", title: "How to choose", type: "text", rows: 5, group: "judgement" }),
    defineField({ name: "whyChoose", title: "Why to choose", type: "text", rows: 5, group: "judgement" }),
    defineField({ name: "whyNotChoose", title: "Why not to choose", type: "text", rows: 5, group: "judgement" }),
    defineField({ name: "features", title: "Features", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "strengths", title: "Strengths", type: "array", group: "judgement", of: [{ type: "string" }] }),
    defineField({ name: "considerations", title: "Considerations", type: "array", group: "judgement", of: [{ type: "string" }] }),
    defineField({ name: "compatibilityNotes", title: "Compatibility notes", type: "text", rows: 4, description: "Notes only; the deterministic checker decides compatibility. Missing information stays Unknown." }),
    defineField({ name: "setupRequirements", title: "Setup requirements", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "faqs", title: "FAQs", type: "array", of: [{ type: "object", fields: [defineField({name:"question",type:"string"}),defineField({name:"answer",type:"text",rows:3})] }] }),
    defineField({ name: "lastVerifiedAt", title: "Last verified against official sources", type: "datetime" }),
  ],
  preview: {
    select: { title: "title", subtitle: "category" },
  },
});
