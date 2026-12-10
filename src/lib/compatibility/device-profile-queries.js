/**
 * The public device-profile read, with the client passed in (the
 * admin-lib pattern) so it runs against the in-memory fake client
 * in tests. The wrapper in ./queries.js only adds the admin client
 * and cannot be imported under node:test (it uses the `@/` alias),
 * like every other function in that file.
 *
 * RLS decision (see also the wrapper's doc comment): the picker
 * list is read server-side with the admin (service-role) client
 * because device_profiles has no public SELECT policy. Only
 * profiles owned by an admin account are returned — the starter
 * laptops in supabase/seed/device-profiles.sql belong to the
 * owner's admin account, and a future visitor's own saved devices
 * must never appear in someone else's picker. `user_id` is never
 * selected, so the owner's auth UUID never reaches the browser.
 * @param {object} supabase Supabase client (admin client in
 *   production, fake client in tests).
 * @returns {Promise<Array<import("./device-profiles").DeviceProfile>>}
 */
export async function fetchPublicDeviceProfiles(supabase) {
  const { data: admins, error: adminError } = await supabase
    .from("user_accounts")
    .select("id")
    .eq("role", "admin");
  if (adminError) throw adminError;
  const adminIds = (admins ?? []).map((row) => row.id);
  if (adminIds.length === 0) return [];
  const { data, error } = await supabase
    .from("device_profiles")
    .select("id, name, category_id, specs")
    .in("user_id", adminIds)
    .order("name", { ascending: true });
  if (error) throw error;
  // Project the rows explicitly: the select list above is the
  // first line of defence, but `user_id` must never reach the
  // browser even if that list changes — and the in-memory fake
  // used in tests returns whole rows regardless of the select.
  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    category_id: row.category_id,
    specs: row.specs ?? {},
  }));
}
