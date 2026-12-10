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
export const adminProductListSchema = z.object({
  q: z.string().trim().max(200).optional().default(""),
  status: z.enum(PRODUCT_STATUSES).optional(),
  verification: z.enum(VERIFICATION_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
});
