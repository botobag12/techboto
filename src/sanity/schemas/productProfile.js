import { defineField, defineType } from "sanity";
import {
  DIRECTORY_GROUPS,
  aliasesField,
  bodyField,
  considerationsField,
  countryCodesField,
  ecosystemField,
  faqsField,
  featuredImageProvenanceField,
  isSlugValue,
  relatedSlugsField,
  seoFields,
  slugField,
  sourcesField,
  strengthsField,
  summaryField,
  supportWarrantyField,
  verificationStatusField,
  verdictField,
  workflowFields,
} from "./directoryFields.js";

/**
 * ProductProfile — detailed smart-home product profile.
 * Slug joins to Supabase products.slug; brandSlug joins to the
 * brand. Specs/verification/compatibility stay in Supabase — this
 * document explains, it never overrides structured facts.
 *
 * Identity fields (model, MPN, GTIN, generation...) are
 * descriptive join aids: where Supabase carries the same fact
 * (model, verification status), the Supabase value wins in the
 * join and the Sanity value is only a fallback/explanation.
 */
export default defineType({
  name: "productProfile",
  title: "Product profile (detailed)",
  type: "document",
  groups: DIRECTORY_GROUPS,
  fields: [
    // Identity
    defineField({
      name: "title",
      title: "Product name",
      group: "identity",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
    slugField(),
    defineField({
      name: "brandSlug",
      title: "Brand slug",
      group: "identity",
      description: "Must match the Supabase brand slug.",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .custom((v) =>
            isSlugValue(v)
              ? true
              : "Brand slug must be lowercase letters, numbers and hyphens.",
          ),
    }),
    defineField({
      name: "productTypeSlug",
      title: "Product type slug",
      group: "identity",
      description: "One TechBoto smart-home type slug (same-type compare lock).",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .custom((v) =>
            isSlugValue(v)
              ? true
              : "Product type slug must be lowercase letters, numbers and hyphens.",
          ),
    }),
    defineField({
      name: "modelNumber",
      title: "Model number",
      group: "identity",
      description:
        "Manufacturer model number as officially stated. Supabase model wins in the join where present; keep the two in agreement.",
      type: "string",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "manufacturerPartNumber",
      title: "Manufacturer part number (MPN)",
      group: "identity",
      type: "string",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "gtin",
      title: "GTIN / EAN / UPC",
      group: "identity",
      description: "Barcode number for the standard variant only; regional variants differ — use regional variants below for those.",
      type: "string",
      validation: (rule) =>
        rule.custom(
          (v) =>
            !v ||
            /^\d{8}$|^\d{12,14}$/.test(v) ||
            "GTIN/EAN/UPC must be 8, 12, 13 or 14 digits.",
        ),
    }),
    defineField({
      name: "productLine",
      title: "Product line / family",
      group: "identity",
      description: "e.g. the range or series this model belongs to.",
      type: "string",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "generation",
      title: "Generation",
      group: "identity",
      description: "e.g. “2nd generation”. Only where the manufacturer states it.",
      type: "string",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "releaseYear",
      title: "Release year",
      group: "identity",
      description: "First-release year from official sources; leave blank when unverified.",
      type: "number",
      validation: (rule) => rule.integer().min(1990).max(2100),
    }),
    aliasesField("Alternate model names or regional names readers may search for. Verified names only."),
    countryCodesField(
      "countriesAvailable",
      "Countries available",
      "ISO alpha-2 codes with verified official availability. Regional model/voltage/frequency variants belong below, not in a worldwide claim.",
    ),
    defineField({
      name: "regionalVariants",
      title: "Regional variants",
      group: "identity",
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
          preview: { select: { title: "region", subtitle: "model" } },
        },
      ],
    }),

    // Editorial
    summaryField,
    bodyField,
    ecosystemField,
    defineField({
      name: "protocols",
      title: "Protocols (descriptive)",
      group: "editorial",
      description:
        "Descriptive labels only — verified protocol specs and compatibility verdicts come from Supabase.",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "specifications",
      title: "Specifications (official-source)",
      group: "editorial",
      description:
        "Manufacturer-stated specifications for readers. Compatibility verdicts still come only from the deterministic checker over verified structured specs; missing information stays Unknown.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Specification",
              type: "string",
              validation: (rule) => rule.required().max(100),
            }),
            defineField({
              name: "value",
              title: "Value",
              type: "string",
              validation: (rule) => rule.required().max(300),
            }),
          ],
          preview: { select: { title: "label", subtitle: "value" } },
        },
      ],
      validation: (rule) => rule.max(24),
    }),
    defineField({
      name: "compatibilityNotes",
      title: "Compatibility notes",
      group: "editorial",
      description:
        "Explain requirements/limitations in prose. Never state a verdict here — the deterministic checker over verified specs decides.",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "setupRequirements",
      title: "Setup requirements",
      group: "editorial",
      description:
        "What the home needs before this works (hub, wiring, door/boiler type, app account, subscription). Guidance only — not a verdict for a specific home.",
      type: "array",
      of: [{ type: "string" }],
    }),
    faqsField,

    // Verdict & recommendation
    verdictField,
    strengthsField,
    considerationsField,

    // Support & warranty
    supportWarrantyField(),

    // Media & provenance (featured image itself is in seoFields;
    // product photos live in Supabase media with provenance)
    featuredImageProvenanceField,

    // Related
    relatedSlugsField(
      "relatedProductSlugs",
      "Related product slugs",
      "Same-type TechBoto product slugs readers should compare against (compare stays same-type only).",
    ),
    relatedSlugsField(
      "alternativeProductSlugs",
      "Alternative product slugs",
      "Our named alternatives when this product is not the right fit, with the reason in the verdict.",
    ),
    relatedSlugsField(
      "relatedBrandSlugs",
      "Related brand slugs",
      "Other brands in this product type worth considering.",
    ),
    relatedSlugsField(
      "relatedCategorySlugs",
      "Related category slugs",
      "Smart-home category slugs this product belongs to beyond its primary type.",
    ),
    relatedSlugsField(
      "relatedGuideSlugs",
      "Related guide slugs",
      "Guide/question-guide slugs that help readers decide on this product.",
    ),

    // SEO, verification, workflow
    ...seoFields,
    verificationStatusField,
    sourcesField,
    ...workflowFields,
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current", media: "featuredImage" },
  },
});
