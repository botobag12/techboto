import { defineField, defineType } from "sanity";
import {
  bodyField,
  ecosystemField,
  seoFields,
  slugField,
  sourcesField,
  summaryField,
} from "./directoryFields";

/**
 * SmartHomeCategory — a smart-home subcategory published from
 * Sanity (e.g. locks & access, climate, blinds). Publishing one
 * in Studio makes it appear in the integrated directory API and
 * category surfaces with no code change. Slug joins to the
 * Supabase product-type slug where one exists; a new slug creates
 * a new category surface while products join via productTypeSlug.
 */
export default defineType({
  name: "smartHomeCategory",
  title: "Smart home category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Category name",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    slugField(),
    summaryField,
    bodyField,
    defineField({
      name: "parentSlug",
      title: "Parent category slug",
      description: "Optional parent smart-home category slug.",
      type: "string",
      validation: (rule) =>
        rule.custom(
          (v) =>
            !v ||
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) ||
            "Parent slug must be lowercase letters, numbers and hyphens.",
        ),
    }),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      initialValue: 100,
      validation: (rule) => rule.integer().min(0).max(10000),
    }),
    defineField({
      name: "buyingChecks",
      title: "Buying / compatibility checks",
      description:
        "What to check before buying in this category (wiring, door type, boiler, radio region...). Guidance only — verdicts come from the deterministic checker.",
      type: "array",
      of: [{ type: "string" }],
    }),
    ecosystemField,
    ...seoFields,
    sourcesField,
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
