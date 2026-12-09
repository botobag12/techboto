/**
 * User roles (DATABASE_SCHEMA.md §2.14, user_accounts.role).
 *
 * Roles are stored on user_accounts and enforced in two places:
 *   1. Row Level Security — the owner policies and the admin read
 *      policies in migration 0009 (which use current_user_role()).
 *   2. Route Handlers and Server Components — the guards in
 *      ./guards.js, which check the caller's role in code before any
 *      admin write. Role changes happen only through the service-role
 *      client (the owner UPDATE policy forbids self-escalation).
 */

// The three roles, in ascending privilege.
export const ROLES = {
  USER: "user",
  EDITOR: "editor",
  ADMIN: "admin",
};

/**
 * @param {string | null | undefined} role - A user_accounts role.
 * @returns {boolean} True when the role is admin.
 */
export function isAdmin(role) {
  return role === ROLES.ADMIN;
}

/**
 * @param {string | null | undefined} role - A user_accounts role.
 * @returns {boolean} True when the role is editor or admin.
 */
export function isEditorOrAdmin(role) {
  return role === ROLES.EDITOR || role === ROLES.ADMIN;
}

/**
 * Catalogue writes (products, specs, sources, media, compatibility
 * rules) are editor-or-admin work; the admin dashboard additionally
 * requires admin for users, roles and the audit log.
 * @param {string | null | undefined} role - A user_accounts role.
 * @returns {boolean} True when the role may manage the catalogue.
 */
export function canManageCatalogue(role) {
  return isEditorOrAdmin(role);
}

/**
 * @param {unknown} role - A candidate role value.
 * @returns {boolean} True when the value is one of the three roles.
 */
export function isValidRole(role) {
  return (
    role === ROLES.USER || role === ROLES.EDITOR || role === ROLES.ADMIN
  );
}
