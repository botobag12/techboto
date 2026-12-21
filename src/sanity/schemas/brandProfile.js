import { defineField, defineType } from "sanity";
import {
  bodyField,
  countryCodesField,
  ecosystemField,
  seoFields,
  slugField,
  sourcesField,
  summaryField,
} from "./directoryFields";

/**
 * BrandProfile — detailed worldwide smart-home brand profile.
 * One document per brand; slug joins to Supabase brands.slug.
 * Drafts stay private in Studio until Rahat publishes.
 */
export default defineType({
  name: "brandProfile",
  title: "Brand profile (detailed)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Brand name",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
    slugField(),
    summaryField,
    bodyField,
    defineField({
      name: "history",
      title: "History",
      description: "Verified history only; leave blank when unverified.",
      type: "text",
      rows: 5,
    }),
    defineField({
      name: "foundationYear",
      title: "Foundation year",
      type: "number",
      validation: (rule) => rule.integer().min(1500).max(2100),
    }),
    defineField({ name: "headquarters", title: "Headquarters", type: "string" }),
    defineField({
      name: "countryOfOrigin",
      title: "Country of origin (ISO alpha-2)",
      type: "string",
      validation: (rule) =>
        rule.custom((v) => !v || /^[A-Z]{2}$/.test(v) || "Use an ISO alpha-2 code."),
    }),
    countryCodesField(
      "countriesServed",
      "Countries served / sold in",
      "ISO alpha-2 codes where the brand officially sells or supports products. Blank means not verified — never claim worldwide by default.",
    ),
    defineField({
      name: "officialWebsiteUrl",
      title: "Official website",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "supportUrl",
      title: "Official support URL",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    ecosystemField,
    defineField({
      name: "productTypeSlugs",
      title: "Product type slugs",
      description: "TechBoto smart-home type slugs this brand makes (e.g. smart-lock).",
      type: "array",
      of: [{ type: "string" }],
    }),
    ...seoFields,
    sourcesField,
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
