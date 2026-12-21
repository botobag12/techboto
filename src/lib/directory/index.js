/**
 * Worldwide smart-home directory — pure architecture surface.
 * Server joins live in ./service.js (imported by routes/pages only,
 * so unit tests never pull in Supabase/Sanity clients).
 */
export * from "./config.js";
export * from "./normalize.js";
export * from "./quality-gate.js";
export * from "./staging.js";
export * from "./adapters.js";
export * from "./sanity-queries.js";
export * from "./join.js";
export * from "./completeness.js";
