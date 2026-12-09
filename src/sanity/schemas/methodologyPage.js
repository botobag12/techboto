import { defineField, defineType } from "sanity";

/**
 * Methodology page — how TechBoto compares products and checks
 * compatibility: the scoring basis, the rule types, the thresholds
 * and the data sources. A single document; the public page renders
 * it at /methodology.
 */
export default defineType({
  name: "methodologyPage",
  title: "Methodology Page",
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
      name: "body",
      title: "Body",
      type: "array",
      of: [
        { type: "block" },
        { type: "image", options: { hotspot: true } },
      ],
    }),
    defineField({
      name: "updatedAt",
      title: "Last updated",
      type: "datetime",
    }),
  ],
  preview: {
    select: { title: "title" },
  },
});
