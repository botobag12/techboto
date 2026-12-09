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
