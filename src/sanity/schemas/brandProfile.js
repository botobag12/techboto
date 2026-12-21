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
  mediaProvenanceField,
  optionalSlugField,
  relatedSlugsField,
  seoFields,
  slugField,
  sourcesField,
  strengthsField,
  summaryField,
  supportWarrantyField,
  validateSlugList,
  verificationStatusField,
  verdictField,
  workflowFields,
} from "./directoryFields.js";

/**
 * BrandProfile — detailed worldwide smart-home brand profile.
 * One document per brand; slug joins to Supabase brands.slug.
 * Drafts stay private in Studio until Rahat publishes.
 *
 * Structured identity fields here (legal name, aliases, parent,
 * headquarters...) explain the brand; Supabase remains the
 * catalogue authority for which products exist and their specs.
 * The logo fields record provenance for a Studio-held logo: a
 * logo is a trademark and is only displayable with confirmed
 * commercial use, never when AI-generated (the join enforces
 * this, mirroring brandLogoImage for Supabase media).
 */
export default defineType({
  name: "brandProfile",
  title: "Brand profile (detailed)",
  type: "document",
  groups: DIRECTORY_GROUPS,
  fields: [
    // Identity
    defineField({
      name: "title",
      title: "Brand name",
      group: "identity",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
    slugField(),
    defineField({
      name: "legalName",
      title: "Legal / company name",
      group: "identity",
      description: "Registered company name where it differs from the brand name. Verified only.",
      type: "string",
      validation: (rule) => rule.max(200),
    }),
    aliasesField("Alternate, former or trading names readers may search for. Verified names only."),
    defineField({
      name: "parentCompanyName",
      title: "Parent company",
      group: "identity",
      description: "Owning company where the brand is a subsidiary. Leave blank when independent or unverified.",
      type: "string",
      validation: (rule) => rule.max(200),
    }),
    optionalSlugField(
      "parentBrandSlug",
      "Parent brand slug",
      "TechBoto brand slug of the parent brand, when the parent also has a profile.",
    ),
    defineField({
      name: "brandType",
      title: "Brand type",
      group: "identity",
      type: "string",
      options: {
        list: [
          { title: "Manufacturer", value: "manufacturer" },
          { title: "Platform / ecosystem owner", value: "platform" },
          { title: "Manufacturer and platform", value: "manufacturer-platform" },
          { title: "Retailer / own-label brand", value: "retailer" },
        ],
      },
    }),
    defineField({
      name: "foundationYear",
      title: "Foundation year",
      group: "identity",
      type: "number",
      validation: (rule) => rule.integer().min(1500).max(2100),
    }),
    defineField({
      name: "headquarters",
      title: "Headquarters",
      group: "identity",
      description: "City and country as officially stated, e.g. “Shenzhen, China”.",
      type: "string",
    }),
    defineField({
      name: "headquartersCountry",
      title: "Headquarters country (ISO alpha-2)",
      group: "identity",
      type: "string",
      validation: (rule) =>
        rule.custom((v) => !v || /^[A-Z]{2}$/.test(v) || "Use an ISO alpha-2 code."),
    }),
    defineField({
      name: "countryOfOrigin",
      title: "Country of origin (ISO alpha-2)",
      group: "identity",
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
      group: "identity",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "supportUrl",
      title: "Official support URL",
      group: "support",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "productTypeSlugs",
      title: "Product type slugs",
      group: "identity",
      description: "TechBoto smart-home type slugs this brand makes (e.g. smart-lock).",
      type: "array",
      of: [{ type: "string" }],
      validation: (rule) => rule.custom(validateSlugList),
    }),

    // Editorial
    summaryField,
    bodyField,
    defineField({
      name: "history",
      title: "History",
      group: "editorial",
      description: "Verified history only; leave blank when unverified.",
      type: "text",
      rows: 5,
    }),
    ecosystemField,
    faqsField,

    // Verdict & recommendation
    verdictField,
    strengthsField,
    considerationsField,

    // Support & warranty
    supportWarrantyField(),

    // Media & provenance (featured image itself is in seoFields)
    featuredImageProvenanceField,
    defineField({
      name: "logo",
      title: "Brand logo",
      group: "media",
      description:
        "The brand's real logo only, with provenance below. Shown publicly only when commercial use is confirmed and it is not AI-generated; otherwise the site falls back to an initial-letter tile. Supabase logo media, where present, remains the catalogue logo.",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (rule) => rule.max(200),
        }),
        defineField({
          name: "caption",
          title: "Caption",
          type: "string",
          validation: (rule) => rule.max(240),
        }),
      ],
    }),
    mediaProvenanceField(
      "logoProvenance",
      "Logo provenance",
      "Official press/media kit or written permission basis for the logo. A logo found on a discovery source is never imported without this.",
    ),

    // Related
    relatedSlugsField(
      "relatedBrandSlugs",
      "Related brand slugs",
      "Comparable or sibling TechBoto brand slugs readers should also consider.",
    ),
    relatedSlugsField(
      "relatedProductSlugs",
      "Featured product slugs",
      "TechBoto product slugs to feature from this brand (the full product list joins from Supabase).",
    ),
    relatedSlugsField(
      "relatedCategorySlugs",
      "Related category slugs",
      "Smart-home category slugs this brand is most relevant to.",
    ),
    relatedSlugsField(
      "relatedGuideSlugs",
      "Related guide slugs",
      "Guide/question-guide slugs that help readers choose within this brand.",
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
