import { defineField, defineType } from "sanity";

/**
 * Help page — a short support article (e.g. how to save a
 * comparison, how to report incorrect information). Grouped by
 * helpCategory for the help index.
 */
export default defineType({
  name: "helpPage",
  title: "Help Page",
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
      name: "helpCategory",
      title: "Help category",
      type: "string",
      options: {
        list: [
          { title: "Accounts", value: "accounts" },
          { title: "Comparisons", value: "comparisons" },
          { title: "Compatibility checks", value: "compatibility" },
          { title: "Data and corrections", value: "data" },
          { title: "General", value: "general" },
        ],
      },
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
  ],
  preview: {
    select: { title: "title", subtitle: "helpCategory" },
  },
});
