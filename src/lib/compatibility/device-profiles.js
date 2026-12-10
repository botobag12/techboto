/**
 * Device profiles (Phase 6/8) — turning a saved device into the
 * device specs a compatibility check needs.
 *
 * A device profile records a real machine (today: the 10 starter
 * laptops in supabase/seed/device-profiles.sql, all verified
 * against official manufacturer sources). Its `specs` object uses
 * the same keys as the compatibility workflows
 * (src/lib/compatibility/workflows.js), so a profile slots
 * straight into a check — but only the keys the product's
 * category workflow actually asks for, and only values the
 * workflow allows. Anything else is dropped, so a profile that
 * is missing a spec leaves that feature Unknown, never guessed.
 *
 * Profiles are public picker data, not personal data: they hold
 * laptop specifications only. Which profiles the picker may show
 * is decided server-side (see getPublicDeviceProfiles in
 * ./queries.js) — this module only maps and summarises rows that
 * have already been cleared for display.
 */

/**
 * @typedef {object} DeviceProfile A saved device, cleared for
 *   public display. `user_id` is never included — it stays on the
 *   server (see getPublicDeviceProfiles).
 * @property {string} id
 * @property {string} name e.g. "MacBook Air 13-inch (M4, 2025)".
 * @property {string} category_id The category the device belongs
 *   to (laptops live in computer-accessories).
 * @property {Record<string, unknown>} specs Spec values keyed by
 *   workflow field key, e.g. { host_connection: "Thunderbolt 4",
 *   power_delivery_w: 30, os_support: "macOS" }.
 */

/**
 * Map a profile's specs to the device specs a check needs, keeping
 * only the fields the workflow asks for and only values the field
 * allows. Mirrors the API route's sanitisation
 * (src/app/api/compatibility/check/route.js), so a profile and a
 * manual entry with the same values always produce the same check.
 * @param {DeviceProfile} profile
 * @param {import("./workflows").CategoryWorkflow|null} workflow
 * @returns {Record<string, unknown>}
 */
export function profileSpecsToDeviceSpecs(profile, workflow) {
  if (!profile || !workflow) return {};
  const specs = profile.specs ?? {};
  const clean = {};
  for (const field of workflow.fields) {
    const value = specs[field.key];
    if (value === undefined || value === null || value === "") continue;
    switch (field.type) {
      case "select": {
        if (typeof value === "string" && field.options?.includes(value)) {
          clean[field.key] = value;
        }
        break;
      }
      case "multiselect": {
        if (Array.isArray(value)) {
          const valid = value.filter(
            (item) =>
              typeof item === "string" && field.options?.includes(item),
          );
          if (valid.length > 0) clean[field.key] = valid;
        }
        break;
      }
      case "number": {
        if (typeof value === "number" && Number.isFinite(value)) {
          if (field.min !== undefined && value < field.min) break;
          if (field.max !== undefined && value > field.max) break;
          clean[field.key] = value;
        }
        break;
      }
      case "boolean": {
        if (typeof value === "boolean") clean[field.key] = value;
        break;
      }
      default:
        break;
    }
  }
  return clean;
}

/**
 * One line of key specs for a profile in a picker, e.g.
 * "Thunderbolt 4 · 65 W · macOS". Only the specs the profile
 * actually records are shown — a profile with no display figures
 * simply omits them rather than showing a blank.
 * @param {DeviceProfile} profile
 * @returns {string} "" when the profile records nothing showable.
 */
export function profileSummary(profile) {
  if (!profile) return "";
  const specs = profile.specs ?? {};
  const parts = [];
  if (typeof specs.host_connection === "string" && specs.host_connection) {
    parts.push(specs.host_connection);
  }
  if (
    typeof specs.power_delivery_w === "number" &&
    Number.isFinite(specs.power_delivery_w)
  ) {
    parts.push(`${specs.power_delivery_w} W`);
  }
  if (typeof specs.os_support === "string" && specs.os_support) {
    parts.push(specs.os_support);
  }
  if (
    typeof specs.max_displays === "number" &&
    Number.isFinite(specs.max_displays)
  ) {
    parts.push(
      `${specs.max_displays} display${specs.max_displays === 1 ? "" : "s"}`,
    );
  }
  if (
    typeof specs.max_display_resolution === "string" &&
    specs.max_display_resolution
  ) {
    parts.push(specs.max_display_resolution);
  }
  return parts.join(" · ");
}

/**
 * The profiles that can host a product of this category: a laptop
 * profile only makes sense for computer-accessories products. For
 * every other category the picker falls back to manual entry —
 * the workflow questions still cover any device, including a
 * phone, because they ask about ports, power and operating system,
 * not about a saved laptop.
 * @param {DeviceProfile[]} profiles
 * @param {string} categoryId
 * @returns {DeviceProfile[]}
 */
export function profilesForCategory(profiles, categoryId) {
  if (!Array.isArray(profiles) || !categoryId) return [];
  return profiles.filter((profile) => profile.category_id === categoryId);
}
