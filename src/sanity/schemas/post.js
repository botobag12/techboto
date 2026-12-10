import { defineField, defineType } from "sanity";

/**
 * Post — a blog article (Phase 7 editorial).
 * Editorial only: product references are TechBoto product slugs
 * (strings), never Sanity references to product data.
 */
export default defineType({
  name: "post",
  title: "Post",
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
        { type: "image", options: { hotspot: true } },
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
  ],
  preview: {
    select: { title: "title", subtitle: "category" },
  },
});
