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
