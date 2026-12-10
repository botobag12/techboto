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
  ],
  preview: {
    select: { title: "title", subtitle: "categorySlug" },
  },
});
