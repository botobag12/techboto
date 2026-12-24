import { z } from "zod";
import { isValidSlug } from "../utils/slugs.js";
import { uuidSchema } from "../utils/validation.js";

/**
 * Zod schemas for admin product writes (ARCHITECTURE.md §9).
 *
 * These validate every admin mutation payload server-side before any
 * database write; the database CHECKs, triggers and foreign keys are
 * the second line of defence. Unknown fields are stripped by Zod's
 * default behaviour on .object(); wrong types are rejected with a
 * 400 and a generic message (no database errors leaked).
 *
 * Category and product type are set once, at creation: the
 * product_type_id immutability guard (DATABASE_SCHEMA.md §2.4) and
 * the composite (product_type_id, category_id) foreign key make the
 * pair effectively fixed after creation, so the edit form does not
 * offer either field and the update schema forbids them.
 */

export const PRODUCT_STATUSES = ["draft", "published", "archived"];
export const VERIFICATION_STATUSES = [
  "unverified",
  "pending",
  "verified",
  "disputed",
];
export const PRICE_POSITIONS = [
  "cheaper",
  "similar",
  "more_expensive",
  "unavailable",
];
export const SOURCE_TYPES = [
  "manufacturer_spec_sheet",
  "manufacturer_website",
  "manual",
  "press_release",
  "licensed_provider",
  "own_measurement",
];
export const PRICE_SOURCE_TYPES = [
  "affiliate_feed",
  "authorised_api",
  "manual_entry",
];

const slugField = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(isValidSlug, {
    message: "Slug may only contain lowercase letters, numbers and hyphens.",
  });

const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value === "" ? null : value ?? null));

const nullableDate = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: "Date must be YYYY-MM-DD.",
    })
    .nullable(),
);

/**
 * Create a product: category + type + brand are required; the rest
 * are the common fields from DATABASE_SCHEMA.md §2.4.
 */
export const adminProductCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: slugField,
  brand_id: uuidSchema,
  category_id: uuidSchema,
  product_type_id: uuidSchema,
  model: z.string().trim().min(1).max(200),
  tagline: optionalText(200),
  description: optionalText(5000),
  release_date: nullableDate,
  price_position: z.enum(PRICE_POSITIONS).optional().nullable(),
});

/**
 * Edit a product: only the mutable common fields. Status changes
 * go through the publish/unpublish/archive actions, verification
 * through the verify action, and category/type are immutable.
 */
export const adminProductUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: slugField,
  brand_id: uuidSchema,
  model: z.string().trim().min(1).max(200),
  tagline: optionalText(200),
  description: optionalText(5000),
  release_date: nullableDate,
  price_position: z.enum(PRICE_POSITIONS).optional().nullable(),
});

/**
 * Publish: the licence override is optional; when given it must
 * carry a recorded reason (the gate enforces this too).
 */
export const adminPublishSchema = z.object({
  licence_override: z
    .union([z.boolean(), z.literal("on"), z.literal("off")])
    .optional()
    .transform((value) => value === true || value === "on"),
  licence_override_reason: z.string().trim().max(500).optional().default(""),
});

/**
 * Verify: the new status plus the reviewer note and the source the
 * verification relied on (optional). The verification-history
 * trigger records the change automatically.
 */
export const adminVerifySchema = z.object({
  new_status: z.enum(VERIFICATION_STATUSES),
  note: z.string().trim().max(2000).optional().default(""),
  source_id: uuidSchema.optional().nullable(),
});

/**
 * Add a source (DATABASE_SCHEMA.md §2.7). The URL must be https
 * when given (SECURITY.md §5).
 */
export const adminSourceSchema = z.object({
  source_type: z.enum(SOURCE_TYPES),
  title: z.string().trim().min(1).max(500),
  url: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === "" ? null : value ?? null))
    .refine(
      (value) =>
        value === null ||
        (() => {
          try {
            return new URL(value).protocol === "https:";
          } catch {
            return false;
          }
        })(),
      { message: "Source URL must be a valid https URL." },
    ),
  publisher: optionalText(200),
  accessed_at: nullableDate,
  notes: optionalText(2000),
});

/**
 * Add a price record (DATABASE_SCHEMA.md §2.13). Exact prices live
 * in this table only — they are never shown on a public surface.
 */
export const adminPriceSchema = z.object({
  merchant_name: z.string().trim().min(1).max(200),
  merchant_url: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === "" ? null : value ?? null))
    .refine(
      (value) =>
        value === null ||
        (() => {
          try {
            return new URL(value).protocol === "https:";
          } catch {
            return false;
          }
        })(),
      { message: "Merchant URL must be a valid https URL." },
    ),
  price: z.coerce.number().finite().positive().max(9999999999.99),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, { message: "Currency must be a 3-letter ISO code." }),
  collected_at: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
      message: "Collected date must be YYYY-MM-DD.",
    }),
  source_type: z.enum(PRICE_SOURCE_TYPES),
  permission_reference: optionalText(500),
  affiliate_link: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === "" ? null : value ?? null))
    .refine(
      (value) =>
        value === null ||
        (() => {
          try {
            return new URL(value).protocol === "https:";
          } catch {
            return false;
          }
        })(),
      { message: "Affiliate link must be a valid https URL." },
    ),
});

/**
 * Admin list filters, from the query string (GET form). Parsed with
 * safeParse in the page; an invalid value falls back to no filter
 * rather than erroring.
 */
const adminSiteField = z.enum(["all", "smart-home", "photography", "nas-storage", "computer-accessories", "assistive-technology"]).optional();

export const adminProductListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  status: z.enum(PRODUCT_STATUSES).optional(),
  verification: z.enum(VERIFICATION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

// ---------------------------------------------------------------------------
// Slice 2: specification definitions, media, compatibility rules,
// reported issues (DATABASE_SCHEMA.md §2.5, §2.8, §2.10, §2.16).
// ---------------------------------------------------------------------------

export const DATA_TYPES = ["text", "number", "boolean", "enum", "date", "list"];
export const LIST_ELEMENT_TYPES = ["text", "number"];
export const MEDIA_TYPES = [
  "product_photo",
  "lifestyle",
  "logo",
  "diagram",
  "editorial",
];
export const RULE_TYPES = [
  "exact_match",
  "set_includes",
  "set_intersects",
  "numeric_min",
  "numeric_max",
  "numeric_range",
  "boolean_required",
];
export const ISSUE_STATUSES = ["open", "investigating", "resolved", "rejected"];
export const ISSUE_TYPES = [
  "wrong_spec",
  "wrong_price",
  "wrong_image",
  "outdated",
  "other",
];

const checkbox = z
  .union([z.boolean(), z.literal("on")])
  .optional()
  .transform((value) => value === true || value === "on");

const machineKey = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z][a-z0-9_]*$/, {
    message:
      "Key may only contain lowercase letters, numbers and underscores, starting with a letter.",
  });

const nullableTriState = z.preprocess(
  (value) =>
    value === "true" ? true : value === "false" ? false : null,
  z.boolean().nullable(),
);

const nullableThreshold = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null ? null : value,
  z.coerce.number().finite().min(0).max(100).nullable(),
);

/** A comma-separated form field, parsed into a string array. */
const commaSeparatedValues = z.preprocess((value) => {
  if (value === "" || value === undefined || value === null) return [];
  if (Array.isArray(value)) return value;
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
}, z.array(z.string().max(200)));

const listElementField = z.preprocess(
  (value) =>
    value === "" || value === undefined || value === null ? null : value,
  z.enum(LIST_ELEMENT_TYPES).nullable(),
);

const httpsUrlField = (message) =>
  z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === "" ? null : value ?? null))
    .refine(
      (value) =>
        value === null ||
        (() => {
          try {
            return new URL(value).protocol === "https:";
          } catch {
            return false;
          }
        })(),
      { message },
    );

/**
 * The definition-level CHECKs from DATABASE_SCHEMA.md §2.5, as a
 * Zod refinement: an enum carries its allowed values (an empty
 * array is representable and rejects every value — the V24 state),
 * a list carries its element type, and both are null otherwise.
 * The transform then normalises the inapplicable field to null so
 * the stored row can never violate the CHECK.
 * @param {object} shape - The Zod object schema to refine.
 * @returns {object} The refined schema.
 */
function definitionChecks(shape) {
  return shape
    .superRefine((value, ctx) => {
      if (value.data_type === "list" && value.list_element_type === null) {
        ctx.addIssue({
          code: "custom",
          path: ["list_element_type"],
          message: "A list definition needs an element type (text or number).",
        });
      }
    })
    .transform((value) => ({
      ...value,
      enum_values: value.data_type === "enum" ? value.enum_values : null,
      list_element_type:
        value.data_type === "list" ? value.list_element_type : null,
    }));
}

const specDefinitionFields = {
  label: z.string().trim().min(1).max(200),
  area: z.string().trim().min(1).max(100),
  data_type: z.enum(DATA_TYPES),
  unit: optionalText(20),
  enum_values: commaSeparatedValues,
  list_element_type: listElementField,
  is_comparable: checkbox,
  is_key_spec: checkbox,
  higher_is_better: nullableTriState,
  difference_threshold_pct: nullableThreshold,
  display_order: z.coerce.number().int().min(0).default(0),
  help_text: optionalText(1000),
};

/**
 * Create a specification definition: product type, key and data
 * type are set once, at creation (key + type identify the
 * definition; changing them later would orphan stored values).
 */
export const adminSpecDefinitionCreateSchema = definitionChecks(
  z.object({
    product_type_id: uuidSchema,
    key: machineKey,
    ...specDefinitionFields,
  }),
);

/**
 * Edit a specification definition: key, product type and data type
 * are immutable (the update function enforces this, and the schema
 * does not accept them). enum_values / list_element_type may only
 * change while the definition is unused — the update function
 * checks usage first and refuses otherwise.
 */
export const adminSpecDefinitionUpdateSchema = definitionChecks(
  z.object(specDefinitionFields),
);

/**
 * Evidence CHECK from DATABASE_SCHEMA.md §2.8: a commercial-use
 * claim must have evidence behind it — a licence evidence URL or
 * a permission reference. NULL commercial_use_allowed never means
 * yes.
 * @param {object} shape - The Zod object schema to refine.
 * @returns {object} The refined schema.
 */
function mediaEvidenceCheck(shape) {
  return shape.superRefine((value, ctx) => {
    if (
      value.commercial_use_allowed === true &&
      !value.licence_evidence_url &&
      !value.permission_reference
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["licence_evidence_url"],
        message:
          "Marking commercial use as allowed needs licence evidence: an evidence URL or a permission reference.",
      });
    }
  });
}

const mediaLicenceFields = {
  licence: z.string().trim().min(1).max(200),
  licence_evidence_url: httpsUrlField("Evidence URL must be a valid https URL."),
  permission_reference: optionalText(500),
  commercial_use_allowed: nullableTriState,
  licence_verified_at: nullableDate,
  licence_expires_at: nullableDate,
  review_due_at: nullableDate,
  attribution_required: checkbox,
  attribution_text: optionalText(500),
};

/**
 * Register a media row (DATABASE_SCHEMA.md §2.8, the licence
 * registry). storage_path is the Supabase Storage path once a file
 * is uploaded; a row may be registered first with only an
 * original_url while the upload is arranged. is_primary is never
 * set here — the set-primary action owns it.
 */
export const adminMediaCreateSchema = mediaEvidenceCheck(
  z.object({
    product_id: uuidSchema.optional().nullable(),
    brand_id: uuidSchema.optional().nullable(),
    category_id: uuidSchema.optional().nullable(),
    media_type: z.enum(MEDIA_TYPES),
    storage_path: optionalText(500),
    original_url: httpsUrlField("Original URL must be a valid https URL."),
    alt_text: z.string().trim().min(1).max(500),
    caption: optionalText(1000),
    source_name: z.string().trim().min(1).max(200),
    creator: optionalText(200),
    is_ai_generated: checkbox,
    ...mediaLicenceFields,
  }),
);

/**
 * Edit a media row's licence and descriptive fields. Product,
 * brand, category, media type and storage_path are immutable — the
 * storage path is the file's identity.
 */
export const adminMediaUpdateSchema = mediaEvidenceCheck(
  z.object({
    alt_text: z.string().trim().min(1).max(500),
    caption: optionalText(1000),
    source_name: z.string().trim().min(1).max(200),
    creator: optionalText(200),
    is_ai_generated: checkbox,
    ...mediaLicenceFields,
  }),
);

/**
 * A rule's expected value, as JSON text from the form. The shape
 * depends on rule_type and is checked in the rule schema's
 * superRefine; the lib function parses the already-validated text.
 */
const expectedValueField = z
  .string()
  .trim()
  .min(1)
  .transform((raw, ctx) => {
    try {
      return JSON.parse(raw);
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "Expected value must be valid JSON.",
      });
      return z.NEVER;
    }
  });

/**
 * Whether a parsed expected value has the shape its rule type
 * needs (DATABASE_SCHEMA.md §2.10).
 * @param {string} ruleType
 * @param {unknown} value - The parsed JSON expected value.
 * @returns {boolean} True when the shape matches the rule type.
 */
function ruleValueShape(ruleType, value) {
  switch (ruleType) {
    case "exact_match":
      return (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean"
      );
    case "set_includes":
    case "set_intersects":
      return Array.isArray(value);
    case "numeric_min":
    case "numeric_max":
      return typeof value === "number" && Number.isFinite(value);
    case "numeric_range":
      return (
        Array.isArray(value) &&
        value.length === 2 &&
        value.every((item) => typeof item === "number" && Number.isFinite(item)) &&
        value[0] <= value[1]
      );
    case "boolean_required":
      return typeof value === "boolean";
    default:
      return false;
  }
}

/**
 * The rule-value CHECK, as a Zod refinement: the expected value
 * must have the shape its rule type needs.
 * @param {object} shape - The Zod object schema to refine.
 * @returns {object} The refined schema.
 */
function ruleChecks(shape) {
  return shape.superRefine((value, ctx) => {
    if (!ruleValueShape(value.rule_type, value.expected_value)) {
      ctx.addIssue({
        code: "custom",
        path: ["expected_value"],
        message: `Expected value does not match rule type ${value.rule_type}.`,
      });
    }
  });
}

const ruleFields = {
  feature_label: z.string().trim().min(1).max(200),
  rule_type: z.enum(RULE_TYPES),
  expected_value: expectedValueField,
  is_mandatory: checkbox,
  weight: z.coerce.number().finite().min(0).max(99.99).default(1),
  pass_text: optionalText(1000),
  fail_text: optionalText(1000),
  unknown_text: optionalText(1000),
  conditional_text: optionalText(1000),
};

/**
 * Create a compatibility rule: a new draft version (version 1 for
 * a new feature key, otherwise the next version for the group).
 */
export const adminRuleCreateSchema = ruleChecks(
  z.object({
    category_id: uuidSchema,
    product_type_id: uuidSchema.optional().nullable(),
    feature_key: machineKey,
    ...ruleFields,
  }),
);

/**
 * Edit a draft rule: category, product type and feature key are
 * the rule's identity and never change (a different identity is a
 * different rule). Only drafts may be edited — the update function
 * refuses anything else.
 */
export const adminRuleUpdateSchema = ruleChecks(z.object(ruleFields));

/**
 * Resolve or dismiss a reported issue: resolved/rejected need a
 * resolution note; investigating does not.
 */
export const adminIssueResolveSchema = z
  .object({
    status: z.enum(["investigating", "resolved", "rejected"]),
    note: z.string().trim().max(2000).optional().default(""),
  })
  .superRefine((value, ctx) => {
    if (
      (value.status === "resolved" || value.status === "rejected") &&
      !value.note.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Resolving or dismissing an issue needs a resolution note.",
      });
    }
  });

/**
 * Request a signed upload URL: the file name only (no path — the
 * server builds the storage path from the product slug), plus the
 * product the file belongs to. Uploads are product-scoped; brand
 * and category images are registered with an original URL instead.
 */
export const adminSignUploadSchema = z.object({
  product_id: uuidSchema,
  filename: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .refine((value) => !value.includes("/") && !value.includes("\\") && !value.startsWith("."), {
      message: "File name must be a plain file name, without a path.",
    }),
  content_type: z.string().trim().min(1).max(100),
});

/** List filters for the slice 2 admin pages (GET forms). */
export const adminSpecListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  product_type_id: uuidSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminMediaListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  media_type: z.enum(MEDIA_TYPES).optional(),
  licence: z.enum(["licensed", "unlicensed", "unknown"]).optional(),
  needs_review: z
    .union([z.boolean(), z.literal("on")])
    .optional()
    .transform((value) => value === true || value === "on"),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminRuleListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  category_id: uuidSchema.optional(),
  status: z.enum(["draft", "active", "superseded", "retired"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminIssueListSchema = z.object({
  site: adminSiteField,
  status: z.enum(ISSUE_STATUSES).optional().default("open"),
  issue_type: z.enum(ISSUE_TYPES).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminSourceListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  source_type: z.enum(SOURCE_TYPES).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

// ---------------------------------------------------------------------------
// Slice 3: categories, product types, brands (DATABASE_SCHEMA.md
// §2.1–§2.3). Slugs are public URL keys and are set once, at
// creation — the update schemas do not accept them.
// ---------------------------------------------------------------------------

const optionalUrl = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  z.string().trim().url().max(500).nullable(),
);

const sortOrderField = z.coerce.number().int().min(0).max(10000).default(0);

const taxonomyBaseFields = {
  name: z.string().trim().min(1).max(200),
  description: optionalText(2000),
  sort_order: sortOrderField,
  is_active: checkbox,
};

export const adminCategoryCreateSchema = z.object({
  ...taxonomyBaseFields,
  slug: slugField,
  short_name: optionalText(100),
  icon_key: optionalText(100),
});

export const adminCategoryUpdateSchema = z.object(taxonomyBaseFields);

export const adminProductTypeCreateSchema = z.object({
  ...taxonomyBaseFields,
  category_id: uuidSchema,
  slug: slugField,
  segment: optionalText(200),
});

export const adminProductTypeUpdateSchema = z.object(taxonomyBaseFields);

export const adminBrandCreateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: slugField,
  description: optionalText(2000),
  website_url: optionalUrl,
  country_of_origin: optionalText(2),
  is_active: checkbox,
});

export const adminBrandUpdateSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: optionalText(2000),
  website_url: optionalUrl,
  country_of_origin: optionalText(2),
  is_active: checkbox,
});

/** List filters for the slice 3 admin pages (GET forms). */
export const adminCategoryListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminProductTypeListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  category_id: uuidSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export const adminBrandListSchema = z.object({
  site: adminSiteField,
  q: z.string().trim().max(200).optional().default(""),
  page: z.coerce.number().int().min(1).default(1),
});
