import { z } from "zod";

/**
 * Zod schemas for compatibility checks (Phase 6).
 *
 * The check itself runs client-side from data the page loaded
 * server-side (active rules + the product's verified specs), so
 * there is no write endpoint to guard. These schemas validate the
 * two untrusted inputs that do exist: the product slug in the URL
 * and the device specs a shareable link carries as query params.
 * Anything that fails validation is dropped, never defaulted —
 * a bad link degrades to "Unknown", never to a false Compatible.
 */

// A product slug is lowercase letters and digits, hyphen-separated.
// Defined here rather than imported from lib/utils/validation
// because the compare slice is adding the same schema there on its
// own branch; the two can be consolidated at merge time.
export const productSlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "must be a lowercase, hyphen-separated product slug",
  });

/**
 * One device specification value: a single select/enum answer, a
 * number, a yes/no answer, or a list of protocols.
 */
export const deviceSpecValueSchema = z.union([
  z.string().trim().min(1).max(200),
  z.number().finite(),
  z.boolean(),
  z.array(z.string().trim().min(1).max(200)).max(20),
]);

/**
 * The device specs for a check: spec keys to values. Unknown keys
 * are stripped by the parser in share.js, so extra query params
 * can never smuggle a spec the workflow did not ask for.
 */
export const deviceSpecsSchema = z.record(z.string(), deviceSpecValueSchema);

/**
 * The check request as the compatibility page understands it: a
 * product slug and the device specs for that product's category.
 */
export const compatibilityCheckSchema = z.object({
  productSlug: productSlugSchema,
  deviceSpecs: deviceSpecsSchema,
});
