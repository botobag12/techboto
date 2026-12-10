import { z } from "zod";

/**
 * Zod schemas for the sign-in flow (Phase 4, slice 3 — admin
 * access). The login page is shared infrastructure: Phase 8 user
 * accounts sign in here too, so the schema is role-agnostic — the
 * admin guard decides who may enter /admin, not the sign-in form.
 */

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Enter your email address." })
    .max(254)
    .email({ message: "Enter a valid email address." }),
  // No strength rules on sign-in: the password is whatever the
  // account was created with.
  password: z
    .string()
    .min(1, { message: "Enter your password." })
    .max(256),
  next: z.string().max(500).optional().default("/admin"),
});

/**
 * Forgot-password form: an email address only. The action never
 * reveals whether the email is registered, so the schema only
 * needs to check the address itself.
 */
export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Enter your email address." })
    .max(254)
    .email({ message: "Enter a valid email address." }),
});

/**
 * Reset-password form: a new password, typed twice.
 *
 * Supabase Auth accepts passwords of 6 characters by default, but
 * 8 is the minimum this site asks for — an admin password guards
 * the whole catalogue, so the floor is higher than the platform
 * default. The two fields must match; the action never says which
 * check failed, only that the pair was not accepted.
 */
export const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "Use at least 8 characters." })
      .max(256),
    confirmPassword: z.string().min(1, {
      message: "Type your new password again to confirm it.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "The two passwords do not match.",
    path: ["confirmPassword"],
  });
