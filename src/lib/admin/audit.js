/**
 * Application-level audit rows (DATABASE_SCHEMA.md §2.19, SECURITY.md
 * §7).
 *
 * Two complementary logging paths exist. The row-level trigger logs
 * what changed on the seven admin-managed tables, with the actor from
 * session context — but the app cannot set that context through
 * supabase-js (set_audit_context() is SET LOCAL in one transaction,
 * and each supabase-js call may use a different pooled connection;
 * see DATABASE_SCHEMA.md §9 and the comment on set_audit_context in
 * migration 0008). So the trigger rows fire with a NULL actor in
 * this path, and the record of *who* performed a business action
 * lives here instead: the Route Handler / Server Action inserts an
 * explicit row with actor_id passed as a column value, which does not
 * depend on session state at all. A publish therefore produces two
 * rows — the trigger's `update` row and this `publish` row — which
 * is intentional. The pooled-connection pattern (DATABASE_SCHEMA.md
 * §9 pattern 1, a `pg` client with DATABASE_URL) would restore
 * trigger-level attribution; it needs a database password the app
 * does not currently have, so it is a future hardening, not a
 * launch requirement.
 */

/**
 * Insert one application-level audit row.
 * @param {import("@supabase/supabase-js").SupabaseClient} client -
 *   The service-role client.
 * @param {object} entry
 * @param {string} entry.actorId - The admin's user id (auth.users id;
 *   matches user_accounts.id).
 * @param {string} entry.action - One of the actions in the
 *   admin_audit_log CHECK: insert | update | delete | publish |
 *   unpublish | verify | role_change | login | logout |
 *   bulk_operation.
 * @param {string|null} [entry.tableName] - The table touched.
 * @param {string|null} [entry.recordId] - The row's primary key.
 * @param {object|null} [entry.previousValues] - Row contents before.
 * @param {object|null} [entry.newValues] - Row contents after (for a
 *   publish override, this carries the recorded reason).
 * @returns {Promise<void>} Throws when the insert fails — an audit
 *   failure must not be silently swallowed.
 */
export async function logAdminAction(
  client,
  {
    actorId,
    action,
    tableName = null,
    recordId = null,
    previousValues = null,
    newValues = null,
  },
) {
  const { error } = await client.from("admin_audit_log").insert({
    actor_id: actorId,
    action,
    table_name: tableName,
    record_id: recordId,
    previous_values: previousValues,
    new_values: newValues,
  });
  if (error) throw error;
}
