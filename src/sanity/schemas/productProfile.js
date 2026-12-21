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
 * ProductProfile — detailed smart-home product profile.
 * Slug joins to Supabase products.slug; brandSlug joins to the
 * brand. Specs/verification/compatibility stay in Supabase — this
 * document explains, it never overrides structured facts.
 */
export default defineType({
  name: "productProfile",
  title: "Product profile (detailed)",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Product name",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
    slugField(),
    defineField({
      name: "brandSlug",
      title: "Brand slug",
      description: "Must match the Supabase brand slug.",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .custom((v) =>
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v ?? "")
              ? true
              : "Brand slug must be lowercase letters, numbers and hyphens.",
          ),
    }),
    defineField({
      name: "productTypeSlug",
      title: "Product type slug",
      description: "One TechBoto smart-home type slug (same-type compare lock).",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    summaryField,
    bodyField,
    ecosystemField,
    defineField({
      name: "protocols",
      title: "Protocols (descriptive)",
      type: "array",
      of: [{ type: "string" }],
    }),
    countryCodesField(
      "countriesAvailable",
      "Countries available",
      "ISO alpha-2 codes with verified official availability. Regional model/voltage/frequency variants belong below, not in a worldwide claim.",
    ),
    defineField({
      name: "regionalVariants",
      title: "Regional variants",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "region",
              title: "Region / country codes",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "model", title: "Model number", type: "string" }),
            defineField({
              name: "notes",
              title: "Notes (voltage, frequency, plug, radio region)",
              type: "text",
              rows: 2,
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "compatibilityNotes",
      title: "Compatibility notes",
      description:
        "Explain requirements/limitations in prose. Never state a verdict here — the deterministic checker over verified specs decides.",
      type: "text",
      rows: 4,
    }),
    ...seoFields,
    sourcesField,
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
