/**
 * Sanity environment values, shared by the Studio config and the
 * Sanity client. Same pattern as TrackAllInOne's src/sanity/env.js.
 *
 * These come from .env.local (never committed):
 * - NEXT_PUBLIC_SANITY_PROJECT_ID — the Sanity project, k9hdnqf8.
 * - NEXT_PUBLIC_SANITY_DATASET — the dataset, production.
 * - NEXT_PUBLIC_SANITY_API_VERSION — the Sanity API version to use.
 *
 * The project ID has no fallback: if it is missing, the Studio
 * fails with a clear configuration error instead of silently
 * opening with no project attached.
 */
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
