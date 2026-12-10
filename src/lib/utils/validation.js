import { z } from "zod";

/**
 * Zod schemas for every API input and Supabase write payload
 * (ARCHITECTURE.md §9). Validation runs server-side in Route Handlers
 * before any database write; the database CHECKs and triggers are the
 * second line of defence, not the first.
 *
 * These schemas mirror the database constraints (DATABASE_SCHEMA.md)
 * so a payload that passes here will not be rejected by the database
 * for a shape reason — only for a data reason (e.g. a duplicate slug).
 */

// --- Shared pieces ---------------------------------------------------------

export const uuidSchema = z.string().uuid();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(24),
});

// --- Search (Phase 3 page; schema defined now so the API route can reuse it) ---

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100).optional(),
  productType: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(24),
});

// --- Comparison (Phase 5) -------------------------------------------------
// A product slug is lowercase letters and digits, hyphen-separated.
// The compare-page URL joins 2–4 unique slugs with "+" — "+" is not a
// valid slug character, so the join is unambiguous, and the slugs are
// sorted alphabetically for a canonical, shareable order (see
// src/lib/compare/slug.js). The tray is client-side state only (no
// database rows), so its item id is a plain string, not a UUID — the
// design-system sample products use non-UUID ids and must round-trip
// through the tray too.

export const productSlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "must be a lowercase, hyphen-separated product slug",
  });

export const compareSlugSchema = z
  .string()
  .min(1)
  .max(1000)
  .refine(
    (value) => {
      const parts = value.split("+");
      if (parts.length < 2 || parts.length > 4) return false;
      if (new Set(parts).size !== parts.length) return false;
      return parts.every((part) => productSlugSchema.safeParse(part).success);
    },
    {
      message:
        "a comparison URL lists 2 to 4 unique product slugs separated by +",
    },
  );

export const compareTrayItemSchema = z.object({
  id: z.string().min(1).max(100),
  slug: productSlugSchema,
  name: z.string().min(1).max(200),
  model: z.string().max(200).nullable(),
  brandName: z.string().max(200).nullable(),
  imageSrc: z.string().max(500).nullable(),
  imageAlt: z.string().max(500).nullable(),
});

export const compareTraySchema = z.array(compareTrayItemSchema).max(4);

// --- Reported data issues (public submit; see reported_data_issues) --------
// Mirrors the CHECKs in migration 0007: issue_type and status enums,
// description required. The reporter email is required for anonymous
// reports and enforced in the Route Handler (not the database), so the
// schema keeps it optional and the handler applies the rule.

export const reportIssueSchema = z.object({
  product_id: uuidSchema,
  issue_type: z.enum([
    "wrong_spec",
    "wrong_price",
    "wrong_image",
    "outdated",
    "other",
  ]),
  field_key: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().min(10).max(2000),
  reporter_email: z.string().trim().email().max(254).optional(),
});

// --- Compatibility check input (Phase 6; schema defined now) -------------
// The engine itself is deterministic and rule-based; this schema only
// validates the shape of the request. See COMPATIBILITY_ENGINE.md.

export const compatibilityCheckInputSchema = z.object({
  product_id: uuidSchema,
  device_profile_id: uuidSchema.optional(),
  // Manual device entry: spec keys to values, using the same keys as
  // specification_definitions. Values are validated against the
  // product type's definitions by the engine, not by this schema.
  device_specs: z.record(z.string(), z.unknown()).default({}),
});

// --- Product specification values (DATABASE_SCHEMA.md §8) -----------------
// The database trigger validate_product_specification() (migration 0003)
// is the last line of defence; Route Handlers validate with Zod first,
// using the same rules, built dynamically from the definition row.
// The two layers are tested against the same fixture set
// (tests/validation.test.js): a fixture must pass or fail identically
// in both. When a rule changes, both layers change in the same commit.
//
// Input shape: an object with the four value columns
// (value_text, value_number, value_boolean, value_json). Exactly one
// must be populated, and it must match the definition's data_type.
// The other three must be absent (z.never() rejects any value they
// carry). Unknown keys are stripped, per the contract.

/**
 * Check that a YYYY-MM-DD string is a real calendar date (not just
 * the right shape — 2026-02-30 looks valid but is not a date).
 * @param {string} value - The date string to check.
 * @returns {boolean} True when the string is a real calendar date.
 */
export function isValidCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/**
 * Build the Zod schema for one specification value, from its
 * specification_definitions row. The Route Handler fetches the
 * definition first (unknown ids are a 400) and checks ownership
 * (the definition's product_type_id must equal the product's) before
 * calling this — those two checks live in the handler, not here.
 * @param {object} definition - A specification_definitions row.
 * @param {string} definition.key - The spec key (used in messages).
 * @param {string} definition.data_type - text | number | boolean |
 *   enum | date | list.
 * @param {string[] | null} [definition.enum_values] - Allowed values
 *   for enum definitions.
 * @param {string | null} [definition.list_element_type] - Element type
 *   for list definitions (text | number).
 * @returns {import("zod").ZodType} A schema for the four-column value
 *   object; safeParse succeeds only when exactly the right column is
 *   populated with a valid value.
 */
export function buildSpecValueSchema(definition) {
  const key = definition.key;
  // The three value columns that must stay empty for this data_type.
  const absent = {
    value_text: z.never().optional(),
    value_number: z.never().optional(),
    value_boolean: z.never().optional(),
    value_json: z.never().optional(),
  };

  if (definition.data_type === "text") {
    return z.object({
      ...absent,
      value_text: z.string(),
    });
  }

  if (definition.data_type === "number") {
    return z.object({
      ...absent,
      value_number: z.number().finite(),
    });
  }

  if (definition.data_type === "boolean") {
    return z.object({
      ...absent,
      value_boolean: z.boolean(),
    });
  }

  if (definition.data_type === "enum") {
    // The trigger rejects every value when a definition has no
    // allowed values; mirror that with a schema that always fails.
    if (!definition.enum_values || definition.enum_values.length === 0) {
      return z.object({
        ...absent,
        value_text: z
          .string()
          .refine(() => false, {
            message: `spec ${key} has no allowed values defined`,
          }),
      });
    }
    return z.object({
      ...absent,
      value_text: z.enum(definition.enum_values),
    });
  }

  if (definition.data_type === "date") {
    return z.object({
      ...absent,
      value_text: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, {
          message: `value is not a valid YYYY-MM-DD date for spec ${key}`,
        })
        .refine(isValidCalendarDate, {
          message: `value is not a valid date for spec ${key}`,
        }),
    });
  }

  if (definition.data_type === "list") {
    let elementSchema;
    if (definition.list_element_type === "text") {
      elementSchema = z.string();
    } else if (definition.list_element_type === "number") {
      elementSchema = z.number().finite();
    } else {
      // The trigger only constrains elements for text/number lists;
      // any other element type accepts any elements.
      elementSchema = z.unknown();
    }
    return z.object({
      ...absent,
      value_json: z.array(elementSchema),
    });
  }

  // An unknown data_type has no valid value in either layer; the
  // trigger raises for it (it falls through every branch and the row
  // is rejected by the column checks), so reject here too.
  return z.object({}).refine(() => false, {
    message: `spec ${key} has an unknown data_type ${definition.data_type}`,
  });
}
