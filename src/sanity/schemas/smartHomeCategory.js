import { defineField, defineType } from "sanity";
import {
  DIRECTORY_GROUPS,
  aliasesField,
  bodyField,
  considerationsField,
  ecosystemField,
  faqsField,
  featuredImageProvenanceField,
  isSlugValue,
  optionalSlugField,
  relatedSlugsField,
  seoFields,
  slugField,
  sourcesField,
  strengthsField,
  summaryField,
  supportWarrantyField,
  validateSlugList,
  validateStringList,
  verificationStatusField,
  verdictField,
  workflowFields,
} from "./directoryFields.js";

/**
 * SmartHomeCategory — a smart-home subcategory published from
 * Sanity (e.g. locks & access, climate, blinds). Publishing one
 * in Studio makes it appear in the integrated directory API and
 * category surfaces with no code change. Slug joins to the
 * Supabase product-type slug where one exists; a new slug creates
 * a new category surface while products join via productTypeSlug.
 *
 * The verdict here is category guidance ("what we would choose
 * first in this category and why"), never a verdict on a specific
 * product or home — product compatibility stays with the
 * deterministic checker over verified Supabase specs.
 */
export default defineType({
  name: "smartHomeCategory",
  title: "Smart home category",
  type: "document",
  groups: DIRECTORY_GROUPS,
  fields: [
    // Identity
    defineField({
      name: "title",
      title: "Category name",
      group: "identity",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    slugField(),
    aliasesField("Synonyms readers search for (e.g. “smart door lock” for locks & access)."),
    optionalSlugField(
      "parentSlug",
      "Parent category slug",
      "Optional parent smart-home category slug.",
    ),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      group: "identity",
      type: "number",
      initialValue: 100,
      validation: (rule) => rule.integer().min(0).max(10000),
    }),
    defineField({
      name: "productTypeSlugs",
      title: "Product type slugs in this category",
      group: "identity",
      description:
        "Supabase smart-home product-type slugs grouped under this category, where the category is broader than one type.",
      type: "array",
      of: [{ type: "string" }],
      validation: (rule) => rule.custom(validateSlugList),
    }),
    defineField({
      name: "iconName",
      title: "Icon name",
      group: "identity",
      description: "Optional icon identifier from the site icon set; blank uses the default category treatment.",
      type: "string",
      validation: (rule) =>
        rule.custom(
          (v) => !v || isSlugValue(v) || "Icon name must be lowercase letters, numbers and hyphens.",
        ),
    }),

    // Editorial
    summaryField,
    bodyField,
    defineField({
      name: "buyingChecks",
      title: "Buying / compatibility checks",
      group: "editorial",
      description:
        "What to check before buying in this category (wiring, door type, boiler, radio region...). Guidance only — verdicts come from the deterministic checker.",
      type: "array",
      of: [{ type: "string" }],
      validation: (rule) => rule.custom(validateStringList({ maxItems: 12, maxLength: 240 })),
    }),
    ecosystemField,
    faqsField,

    // Verdict & recommendation (category guidance)
    verdictField,
    strengthsField,
    considerationsField,

    // Support & warranty checks for the category
    supportWarrantyField({ warrantyTerm: false }),

    // Media & provenance (featured image itself is in seoFields)
    featuredImageProvenanceField,

    // Related
    relatedSlugsField(
      "relatedCategorySlugs",
      "Related category slugs",
      "Neighbouring smart-home categories readers often need alongside this one.",
    ),
    relatedSlugsField(
      "relatedBrandSlugs",
      "Featured brand slugs",
      "Brands we would start with in this category, with the reason in the verdict.",
    ),
    relatedSlugsField(
      "relatedProductSlugs",
      "Featured product slugs",
      "Products that best represent this category (full lists join from Supabase).",
    ),
    relatedSlugsField(
      "relatedGuideSlugs",
      "Related guide slugs",
      "Guide/question-guide slugs that help readers choose in this category.",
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
