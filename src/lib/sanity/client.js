import { createClient } from "next-sanity";

let sanityClient;

/**
 * Sanity client (editorial content only).
 *
 * Sanity holds guides, category introductions, methodology and help
 * pages — never structured product data (ARCHITECTURE.md §1 rule 2).
 * Reads use the CDN and published content only; draft previews need
 * SANITY_API_READ_TOKEN and are a Phase 7 concern.
 *
 * The client is created lazily so importing this module never throws
 * when no Sanity project exists yet (the project has not been created
 * as of Phase 1); the error surfaces only when editorial content is
 * actually fetched.
 * @returns {import("next-sanity").SanityClient}
 */
export function getSanityClient() {
  if (sanityClient) return sanityClient;

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

  if (!projectId) {
    throw new Error(
      "Sanity is not configured: create a Sanity project and set " +
        "NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local (see .env.example).",
    );
  }

  sanityClient = createClient({
    projectId,
    dataset,
    apiVersion: "2026-01-01",
    useCdn: true,
  });
  return sanityClient;
}
