import { defineField } from "sanity";

/**
 * Shared fields for detailed directory profiles (brandProfile /
 * productProfile / smartHomeCategory). Publishing one of these
 * documents in Studio is the entire publishing act: the site joins
 * it by slug to Supabase structured data at request/ISR time, with
 * no code change.
 *
 * Editorial boundary: Sanity owns prose, owned judgement and SEO;
 * Supabase owns specs, structured verification and compatibility
 * inputs. A profile must never state a compatibility verdict or an
 * exact price, and must never claim first-hand testing that did
 * not happen.
 *
 * Backend-only boundary: `workflowStatus`, `targetMarkets` and
 * `internalNotes` are editorial planning fields. They are
 * deliberately absent from the GROQ projections in
 * src/lib/directory/sanity-queries.js and from the join output in
 * src/lib/directory/join.js, so they can never render as a public
 * claim (in particular, UK/US/international targeting is never
 * stated publicly).
 *
 * Backward compatibility: every field added after the first
 * detailed profiles is optional with no required validation, so
 * documents published before these fields existed stay valid and
 * join with empty/null defaults.
 */

/** Slug shape shared by join keys and related-slug lists. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * @param {unknown} value
 * @returns {boolean}
 */
export function isSlugValue(value) {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

/**
 * Sanity custom-validator for a list of slugs: every entry a slug,
 * no duplicates. Empty/absent is valid (related lists are optional).
 * @param {unknown} values
 * @returns {true|string}
 */
export function validateSlugList(values) {
  const list = values ?? [];
  if (!Array.isArray(list)) return "Use a list of slugs.";
  if (!list.every(isSlugValue)) {
    return "Every entry must be a slug: lowercase letters, numbers and hyphens.";
  }
  if (new Set(list).size !== list.length) return "Slugs must not repeat.";
  return true;
}

/**
 * Sanity custom-validator factory for short string lists
 * (strengths, considerations, aliases, checks...).
 * @param {{maxItems?: number, maxLength?: number}} [limits]
 * @returns {(values: unknown) => true|string}
 */
export function validateStringList({ maxItems = 12, maxLength = 240 } = {}) {
  return (values) => {
    const list = values ?? [];
    if (!Array.isArray(list)) return "Use a list of short lines.";
    if (list.length > maxItems) return `Keep this to at most ${maxItems} lines.`;
    if (
      !list.every(
        (v) => typeof v === "string" && v.trim() && v.trim().length <= maxLength,
      )
    ) {
      return `Each line must be non-empty and at most ${maxLength} characters.`;
    }
    return true;
  };
}

/** Backend editorial target markets. Never a public claim. */
export const TARGET_MARKETS = [
  { title: "United Kingdom (backend only)", value: "uk" },
  { title: "United States (backend only)", value: "us" },
  { title: "International (backend only)", value: "international" },
];

/**
 * Target markets: either international on its own, or a UK/US
 * subset. Mixing international with a country value is ambiguous
 * planning data, so it is rejected in Studio.
 * @param {unknown} values
 * @returns {true|string}
 */
export function validateTargetMarkets(values) {
  const list = values ?? [];
  if (!Array.isArray(list)) return "Choose UK, US, or international.";
  const allowed = new Set(TARGET_MARKETS.map((m) => m.value));
  if (!list.every((v) => allowed.has(v))) {
    return "Target markets are uk, us or international only.";
  }
  if (new Set(list).size !== list.length) return "Target markets must not repeat.";
  if (list.includes("international") && list.length > 1) {
    return "International already covers UK and US — choose it on its own, or pick UK/US.";
  }
  return true;
}

/** Editorial workflow states (backend only, never projected). */
export const WORKFLOW_STATUSES = [
  { title: "Researching", value: "researching" },
  { title: "Drafting", value: "drafting" },
  { title: "Verifying against official sources", value: "verifying" },
  { title: "Owner review", value: "owner-review" },
  { title: "Ready to publish", value: "ready-to-publish" },
  { title: "Published — current", value: "published-current" },
  { title: "Published — needs refresh", value: "needs-refresh" },
  { title: "Archived", value: "archived" },
];

/**
 * Editorial listing-tier intent. The public tier is derived by the
 * join from what is actually published (detailed profile vs
 * approved basic listing); this field records intent only and can
 * never upgrade a basic listing to indexable or downgrade a
 * published detailed profile.
 */
export const LISTING_TIERS = [
  { title: "Detailed profile", value: "detailed" },
  { title: "Basic listing (do not publish this profile yet)", value: "basic" },
];

/**
 * Editorial verification vocabulary, aligned with the Supabase
 * product verification_status values. For products the Supabase
 * status stays authoritative; this records the Sanity prose check.
 */
export const VERIFICATION_STATUSES = [
  { title: "Unverified", value: "unverified" },
  { title: "Verification pending", value: "pending" },
  { title: "Verified against official sources", value: "verified" },
  { title: "Disputed — facts under re-check", value: "disputed" },
];

/**
 * Authoritative editorial stance. Owned judgement with evidence
 * attached — never a compatibility verdict, rating or test claim.
 */
export const VERDICT_STANCES = [
  { title: "We recommend", value: "recommended" },
  { title: "We recommend, with conditions", value: "recommended-with-conditions" },
  { title: "Neutral — depends on the home", value: "neutral" },
  { title: "We would not choose this", value: "not-recommended" },
  { title: "Not enough verified evidence yet", value: "insufficient-evidence" },
];

/** Official support channels a brand/product may offer. */
export const SUPPORT_CHANNELS = [
  "help-centre",
  "email",
  "phone",
  "live-chat",
  "community-forum",
  "repair-centre",
  "warranty-registration",
];

/** Studio field groups shared by the three directory documents. */
export const DIRECTORY_GROUPS = [
  { name: "identity", title: "Identity" },
  { name: "editorial", title: "Editorial" },
  { name: "verdict", title: "Verdict & recommendation" },
  { name: "support", title: "Support & warranty" },
  { name: "media", title: "Images & provenance" },
  { name: "related", title: "Related" },
  { name: "verification", title: "Verification & sources" },
  { name: "seo", title: "SEO" },
  { name: "workflow", title: "Workflow (backend only)" },
];

export const slugField = (source = "title") =>
  defineField({
    name: "slug",
    title: "Slug (join key)",
    group: "identity",
    description:
      "Must exactly match the Supabase brand/product slug (or the approved basic-listing slug it graduates). Lowercase letters, numbers and hyphens only. Changing a published slug breaks the join and the URL.",
    type: "slug",
    options: { source, maxLength: 96 },
    validation: (rule) =>
      rule
        .required()
        .custom((value) =>
          isSlugValue(value?.current)
            ? true
            : "Slug must be lowercase letters, numbers and hyphens.",
        ),
  });

export const summaryField = defineField({
  name: "summary",
  title: "Summary",
  group: "editorial",
  description: "Owned judgement in one short paragraph. No invented testing, ratings or prices.",
  type: "text",
  rows: 3,
  validation: (rule) => rule.required().max(600),
});

export const bodyField = defineField({
  name: "body",
  title: "Detailed profile",
  group: "editorial",
  type: "array",
  of: [{ type: "block" }, { type: "image", options: { hotspot: true } }],
});

/**
 * Authoritative verdict/recommendation block. This is TechBoto's
 * owned editorial judgement ("we recommend / our pick / we would
 * choose") with its evidence in strengths, considerations and
 * sources — it is not a compatibility verdict (the deterministic
 * checker over verified Supabase specs decides that), not a
 * rating, and never a claim of first-hand testing.
 */
export const verdictField = defineField({
  name: "verdict",
  title: "Verdict & recommendation",
  group: "verdict",
  description:
    "Our owned judgement, with evidence. Never a compatibility verdict, star rating, exact price or invented test result. Leave blank rather than guessing — insufficient evidence is an honest stance.",
  type: "object",
  fields: [
    defineField({
      name: "stance",
      title: "Stance",
      type: "string",
      options: { list: VERDICT_STANCES, layout: "radio" },
    }),
    defineField({
      name: "headline",
      title: "Verdict headline",
      description: "One line a reader can act on, e.g. “Our pick for Matter-first homes”.",
      type: "string",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "summary",
      title: "Why — the evidence in brief",
      type: "text",
      rows: 4,
      validation: (rule) => rule.max(900),
    }),
    defineField({
      name: "recommendation",
      title: "Recommendation",
      description:
        "What we would choose and under what conditions. Name the condition (hub, region, wiring) whenever the recommendation depends on one.",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: "bestFor",
      title: "Best for",
      type: "array",
      of: [{ type: "string" }],
      validation: (rule) => rule.custom(validateStringList({ maxItems: 6, maxLength: 160 })),
    }),
    defineField({
      name: "notFor",
      title: "Not for / look elsewhere if",
      type: "array",
      of: [{ type: "string" }],
      validation: (rule) => rule.custom(validateStringList({ maxItems: 6, maxLength: 160 })),
    }),
  ],
});

export const strengthsField = defineField({
  name: "strengths",
  title: "Strengths",
  group: "verdict",
  description:
    "Verified strengths only, each traceable to a source below. No invented testing or ratings.",
  type: "array",
  of: [{ type: "string" }],
  validation: (rule) => rule.custom(validateStringList({ maxItems: 8, maxLength: 240 })),
});

export const considerationsField = defineField({
  name: "considerations",
  title: "Considerations",
  group: "verdict",
  description:
    "Honest limitations and conditions a buyer must weigh (region variants, hub requirements, subscription or wiring needs).",
  type: "array",
  of: [{ type: "string" }],
  validation: (rule) => rule.custom(validateStringList({ maxItems: 8, maxLength: 240 })),
});

export const faqsField = defineField({
  name: "faqs",
  title: "FAQs",
  group: "editorial",
  description:
    "Real questions this page answers, in the reader's words. Answers must stay within verified facts — no compatibility verdicts or exact prices.",
  type: "array",
  of: [
    {
      type: "object",
      fields: [
        defineField({
          name: "question",
          title: "Question",
          type: "string",
          validation: (rule) => rule.required().max(200),
        }),
        defineField({
          name: "answer",
          title: "Answer",
          type: "text",
          rows: 3,
          validation: (rule) => rule.required().max(900),
        }),
      ],
      preview: { select: { title: "question" } },
    },
  ],
  validation: (rule) => rule.max(12),
});

/**
 * Support & warranty block. Warranty terms vary by region and
 * seller, so every claim here needs an official source and, where
 * it differs, the region it applies to. Category documents use
 * the checks variant (what to confirm before buying) instead of a
 * term in years.
 * @param {{warrantyTerm?: boolean}} [options]
 * @returns {object}
 */
export const supportWarrantyField = ({ warrantyTerm = true } = {}) =>
  defineField({
    name: "supportAndWarranty",
    title: "Support & warranty",
    group: "support",
    description:
      "Official support and warranty facts only. Terms vary by region and seller — state the region a term applies to, and leave unverified terms blank.",
    type: "object",
    fields: [
      defineField({
        name: "supportSummary",
        title: "Support summary",
        type: "text",
        rows: 3,
        validation: (rule) => rule.max(600),
      }),
      defineField({
        name: "supportUrl",
        title: "Official support URL",
        type: "url",
        validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
      }),
      defineField({
        name: "supportChannels",
        title: "Support channels",
        type: "array",
        of: [{ type: "string" }],
        options: { list: SUPPORT_CHANNELS },
      }),
      defineField({
        name: "warrantySummary",
        title: "Warranty summary",
        type: "text",
        rows: 3,
        validation: (rule) => rule.max(600),
      }),
      ...(warrantyTerm
        ? [
            defineField({
              name: "warrantyYears",
              title: "Standard warranty (years)",
              description:
                "Only where the manufacturer states one standard term. Leave blank when the term varies by region/seller — explain in the summary instead.",
              type: "number",
              validation: (rule) => rule.min(0).max(25),
            }),
          ]
        : []),
      defineField({
        name: "warrantyRegions",
        title: "Warranty regions (ISO alpha-2)",
        description: "Countries the stated warranty term was verified for. Blank means not verified.",
        type: "array",
        of: [{ type: "string" }],
        validation: (rule) =>
          rule.custom((values) =>
            (values ?? []).every((v) => /^[A-Z]{2}$/.test(v))
              ? true
              : "Use ISO 3166-1 alpha-2 country codes (e.g. GB, US).",
          ),
      }),
      defineField({
        name: "warrantyUrl",
        title: "Official warranty URL",
        type: "url",
        validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
      }),
      defineField({
        name: "repairAndReturnsSummary",
        title: "Repairs & returns",
        description: "Repair service, spare parts or returns facts from official sources only.",
        type: "text",
        rows: 3,
        validation: (rule) => rule.max(600),
      }),
      ...(!warrantyTerm
        ? [
            defineField({
              name: "warrantyChecks",
              title: "Warranty & support checks before buying",
              type: "array",
              of: [{ type: "string" }],
              validation: (rule) =>
                rule.custom(validateStringList({ maxItems: 8, maxLength: 240 })),
            }),
          ]
        : []),
    ],
  });

/**
 * Image/logo provenance block, mirroring the Supabase media
 * provenance vocabulary (source, licence, attribution, commercial
 * use, AI-generated flag). Provenance is never invented: unknown
 * stays blank/false, and a logo is only displayable when
 * commercial use is confirmed and it is not AI-generated.
 * @param {string} name
 * @param {string} title
 * @param {string} description
 * @returns {object}
 */
export const mediaProvenanceField = (name, title, description) =>
  defineField({
    name,
    title,
    group: "media",
    description,
    type: "object",
    fields: [
      defineField({ name: "sourceName", title: "Source name", type: "string" }),
      defineField({
        name: "sourceUrl",
        title: "Source URL",
        type: "url",
        validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
      }),
      defineField({
        name: "licence",
        title: "Licence / basis of use",
        description: "e.g. manufacturer press kit terms, CC BY 4.0, written permission, generated.",
        type: "string",
      }),
      defineField({
        name: "attributionRequired",
        title: "Attribution required",
        type: "boolean",
        initialValue: false,
      }),
      defineField({
        name: "attributionText",
        title: "Attribution text (as required)",
        type: "string",
      }),
      defineField({
        name: "commercialUseAllowed",
        title: "Commercial use confirmed",
        description:
          "True only with licence evidence or a permission reference below. Unknown is not yes.",
        type: "boolean",
        initialValue: false,
      }),
      defineField({
        name: "licenceEvidenceUrl",
        title: "Licence evidence URL",
        type: "url",
        validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
      }),
      defineField({
        name: "permissionReference",
        title: "Permission reference",
        description: "Reference for written permission where there is no public licence URL.",
        type: "string",
      }),
      defineField({
        name: "isAiGenerated",
        title: "AI-generated / illustrative",
        description:
          "An AI image is labelled illustrative and is never presented as a product photo or as a brand's logo.",
        type: "boolean",
        initialValue: false,
      }),
      defineField({
        name: "licenceVerifiedAt",
        title: "Licence verified at",
        type: "date",
      }),
    ],
  });

export const featuredImageProvenanceField = mediaProvenanceField(
  "featuredImageProvenance",
  "Featured image provenance",
  "Where the featured image came from and on what basis it is used. Record it before publishing; never invent provenance.",
);

/**
 * Related-slug list (brands/products/categories/guides). Slugs are
 * strings joined at render time, never Sanity references to
 * Supabase data — the same convention as relatedProductSlugs on
 * guides/posts.
 * @param {string} name
 * @param {string} title
 * @param {string} description
 * @returns {object}
 */
export const relatedSlugsField = (name, title, description) =>
  defineField({
    name,
    title,
    group: "related",
    description,
    type: "array",
    of: [{ type: "string" }],
    validation: (rule) => rule.max(12).custom(validateSlugList),
  });

/**
 * Alternate names / search synonyms for structured identity.
 * @param {string} [description]
 * @returns {object}
 */
export const aliasesField = (
  description = "Alternate or former names readers may search for. Verified names only.",
) =>
  defineField({
    name: "aliases",
    title: "Aliases / alternate names",
    group: "identity",
    description,
    type: "array",
    of: [{ type: "string" }],
    validation: (rule) => rule.custom(validateStringList({ maxItems: 8, maxLength: 120 })),
  });

export const sourcesField = defineField({
  name: "sources",
  title: "Sources",
  group: "verification",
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

/**
 * Editorial verification status for the Sanity prose. Paired with
 * lastVerifiedAt (in seoFields). For products, the Supabase
 * verification_status remains the structured authority.
 */
export const verificationStatusField = defineField({
  name: "verificationStatus",
  title: "Editorial verification status",
  group: "verification",
  description:
    "Whether the facts in this profile have been checked against the official sources below. Verified requires a last-verified date and at least one official source.",
  type: "string",
  options: { list: VERIFICATION_STATUSES, layout: "radio" },
  initialValue: "unverified",
});

export const seoFields = [
  defineField({
    name: "seoTitle",
    title: "SEO title",
    group: "seo",
    type: "string",
    validation: (rule) => rule.max(60),
  }),
  defineField({
    name: "seoDescription",
    title: "SEO description",
    group: "seo",
    type: "text",
    rows: 2,
    validation: (rule) => rule.max(160),
  }),
  defineField({
    name: "featuredImage",
    title: "Featured image",
    group: "media",
    description:
      "Licensed or generated editorial image only, with provenance recorded below. Never an AI image presented as a product photo; product photos live in Supabase media with provenance.",
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alt text",
        description: "Describe the image. An illustrative image must not be described as a photograph.",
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
  defineField({
    name: "lastVerifiedAt",
    title: "Last verified at",
    group: "verification",
    description: "Date the facts on this profile were last checked against official sources.",
    type: "date",
    validation: (rule) => rule.required(),
  }),
];

/**
 * Workflow / listing-tier / backend targeting fields.
 * workflowStatus, targetMarkets and internalNotes are backend-only
 * (never projected by GROQ, never in join output). listingTier is
 * editorial intent; the public tier is derived by the join.
 */
export const workflowFields = [
  defineField({
    name: "siteSection",
    title: "Site section",
    group: "workflow",
    description:
      "Which TechBoto website this profile belongs to. NAS & Storage profiles must choose NAS & Storage; legacy Smart Home profiles without this field stay on Smart Home only and never appear on another site.",
    type: "string",
    options: { list: [{ title: "Smart Home", value: "smart-home" }, { title: "NAS & Storage", value: "nas-storage" }] },
    initialValue: "smart-home",
  }),
  defineField({
    name: "workflowStatus",
    title: "Workflow status (backend only)",
    group: "workflow",
    description:
      "Internal editorial state. Never rendered publicly. Sanity draft/publish remains the publishing act — this tracks the work around it.",
    type: "string",
    options: { list: WORKFLOW_STATUSES },
    initialValue: "drafting",
  }),
  defineField({
    name: "listingTier",
    title: "Listing tier (editorial intent)",
    group: "workflow",
    description:
      "Intended tier. Publishing this detailed profile makes the public tier detailed and indexable regardless; choose basic only to signal “do not publish yet — this stays a basic listing”. It can never make a basic listing indexable.",
    type: "string",
    options: { list: LISTING_TIERS, layout: "radio" },
    initialValue: "detailed",
  }),
  defineField({
    name: "targetMarkets",
    title: "Target markets (backend only)",
    group: "workflow",
    description:
      "Backend editorial targeting only; never rendered as a public claim. International serves UK, US and beyond; choose UK and/or US only when the profile carries genuinely localised content for that market.",
    type: "array",
    of: [{ type: "string" }],
    options: { list: TARGET_MARKETS },
    initialValue: ["international"],
    validation: (rule) => rule.custom(validateTargetMarkets),
  }),
  defineField({
    name: "internalNotes",
    title: "Internal notes (backend only)",
    group: "workflow",
    description: "Editorial working notes. Never rendered publicly.",
    type: "text",
    rows: 4,
  }),
];

export const ecosystemField = defineField({
  name: "ecosystems",
  title: "Ecosystems",
  group: "editorial",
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
    group: "identity",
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

/**
 * Optional single slug reference by string (parent brand, product
 * line category...), validated to slug shape when present.
 * @param {string} name
 * @param {string} title
 * @param {string} description
 * @returns {object}
 */
export const optionalSlugField = (name, title, description) =>
  defineField({
    name,
    title,
    group: "identity",
    description,
    type: "string",
    validation: (rule) =>
      rule.custom(
        (v) => !v || isSlugValue(v) || "Must be lowercase letters, numbers and hyphens.",
      ),
  });
