import { defineField, defineType } from "sanity";

/**
 * Guide — a buying guide or how-to article.
 * Editorial only: product references are TechBoto product slugs
 * (strings), never Sanity references to product data.
 */
export default defineType({
  name: "guide",
  title: "Guide",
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
      name: "categorySlug",
      title: "TechBoto category slug",
      description:
        "The TechBoto category this guide belongs to (e.g. photography, nas-storage). Must match a category slug in Supabase.",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        { type: "image", options: { hotspot: true } },
      ],
    }),
    defineField({
      name: "relatedProductSlugs",
      title: "Related product slugs",
      description: "TechBoto product slugs (from Supabase) mentioned in this guide.",
      type: "array",
      of: [{ type: "string" }],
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
    }),
    defineField({
      name: "steps",
      title: "Steps",
      description:
        "Only for genuinely step-by-step guides. Each step renders as a numbered list on the guide page and drives HowTo structured data.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Step title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "text",
              title: "Step text",
              type: "text",
              validation: (rule) => rule.required(),
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "publishedAt",
      title: "Published at",
      type: "datetime",
    }),
    defineField({
      name: "countryTargeting",
      title: "Country targeting",
      description:
        "Backend editorial targeting only; never rendered as a public claim. Which market this guide is written for. International serves both the US and UK; use a country value only when the guide has genuinely localised content for that market.",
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
      description: "The one search query this guide primarily targets.",
      type: "string",
    }),
    defineField({
      name: "secondaryKeywords",
      title: "Secondary keywords",
      description: "Related search queries this guide also covers.",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "searchIntent",
      title: "Search intent",
      description: "The search intent this guide serves (content strategy §3B).",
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
        "Authoritative references used for the important claims in this guide (content strategy §9).",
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
        "Blog articles this guide links to (content strategy §6).",
      type: "array",
      of: [{ type: "reference", to: [{ type: "post" }] }],
    }),
    defineField({
      name: "relatedGuides",
      title: "Related guides",
      description:
        "Other buying guides this guide links to (content strategy §6).",
      type: "array",
      of: [{ type: "reference", to: [{ type: "guide" }] }],
    }),
    defineField({
      name: "targetAudience",
      title: "Target audience",
      description: "Who this guide is written for (content strategy §1B).",
      type: "string",
    }),
    defineField({
      name: "buyingConsiderations",
      title: "Buying considerations",
      description:
        "The important things to check before buying (content strategy §1B).",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "lastVerifiedAt",
      title: "Last verified at",
      description:
        "When the technical information in this guide was last checked against manufacturer documentation. Keep accurate — do not update without re-checking.",
      type: "datetime",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "categorySlug" },
  },
});
