import { defineField } from "sanity";

/**
 * Shared fields for detailed directory profiles (brandProfile /
 * productProfile). Publishing one of these documents in Studio is
 * the entire publishing act: the site joins it by slug to Supabase
 * structured data at request/ISR time, with no code change.
 *
 * Editorial boundary: Sanity owns prose and SEO; Supabase owns
 * specs, verification and compatibility inputs. A profile must
 * never state a compatibility verdict or an exact price.
 */

export const slugField = (source = "title") =>
  defineField({
    name: "slug",
    title: "Slug (join key)",
    description:
      "Must exactly match the Supabase brand/product slug (or the approved basic-listing slug it graduates). Lowercase letters, numbers and hyphens only. Changing a published slug breaks the join and the URL.",
    type: "slug",
    options: { source, maxLength: 96 },
    validation: (rule) =>
      rule
        .required()
        .custom((value) =>
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value?.current ?? "")
            ? true
            : "Slug must be lowercase letters, numbers and hyphens.",
        ),
  });

export const summaryField = defineField({
  name: "summary",
  title: "Summary",
  description: "Owned judgement in one short paragraph. No invented testing, ratings or prices.",
  type: "text",
  rows: 3,
  validation: (rule) => rule.required().max(600),
});

export const bodyField = defineField({
  name: "body",
  title: "Detailed profile",
  type: "array",
  of: [{ type: "block" }, { type: "image", options: { hotspot: true } }],
});

export const sourcesField = defineField({
  name: "sources",
  title: "Sources",
  description:
    "Official manufacturer/standards sources for the facts on this page. At least one official source is required before publishing a detailed profile.",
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
          validation: (rule) => rule.required().uri({ scheme: ["http", "https"] }),
        }),
        defineField({
          name: "official",
          title: "Official source",
          type: "boolean",
          initialValue: false,
        }),
        defineField({
          name: "accessedAt",
          title: "Accessed at",
          type: "date",
        }),
      ],
    },
  ],
  validation: (rule) =>
    rule.required().min(1).custom((sources) =>
      (sources ?? []).some((s) => s?.official)
        ? true
        : "At least one source must be marked official.",
    ),
});

export const seoFields = [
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
    description:
      "Licensed or generated editorial image only. Never an AI image presented as a product photo; product photos live in Supabase media with provenance.",
    type: "image",
    options: { hotspot: true },
  }),
  defineField({
    name: "lastVerifiedAt",
    title: "Last verified at",
    description: "Date the facts on this profile were last checked against official sources.",
    type: "date",
    validation: (rule) => rule.required(),
  }),
];

export const ecosystemField = defineField({
  name: "ecosystems",
  title: "Ecosystems",
  description:
    "Ecosystem labels are descriptive only — they are not a compatibility verdict. Verdicts come from verified Supabase specs and deterministic rules.",
  type: "array",
  of: [{ type: "string" }],
  options: {
    list: [
      "alexa",
      "apple-home",
      "google-home",
      "smartthings",
      "matter",
      "thread",
      "zigbee",
      "z-wave",
      "wi-fi",
      "bluetooth",
      "home-assistant",
    ],
  },
});

export const countryCodesField = (name, title, description) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [{ type: "string" }],
    validation: (rule) =>
      rule.custom((values) =>
        (values ?? []).every((v) => /^[A-Z]{2}$/.test(v))
          ? true
          : "Use ISO 3166-1 alpha-2 country codes (e.g. GB, US, AE, PK).",
      ),
  });
