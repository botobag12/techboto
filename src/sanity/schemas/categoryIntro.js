import { defineField, defineType } from "sanity";

/**
 * Category introduction — the editorial intro shown at the top of a
 * TechBoto category page. One document per category, keyed by the
 * Supabase category slug. The category itself (name, product types)
 * lives in Supabase; this document holds only editorial copy.
 */
export default defineType({
  name: "categoryIntro",
  title: "Category Introduction",
  type: "document",
  fields: [
    defineField({
      name: "categorySlug",
      title: "TechBoto category slug",
      description:
        "Must match a category slug in Supabase (e.g. photography, computer-accessories, nas-storage, assistive-technology, smart-home).",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "intro",
      title: "Introduction",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "heroImage",
      title: "Hero image",
      description:
        "Licensed imagery only — record the source and licence in the image's metadata. Never use an AI-generated image as a product photograph.",
      type: "image",
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "categorySlug" },
  },
});
