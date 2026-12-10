import { getSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Latest active manufacturer list price per product — server only.
 *
 * price_records has no public access at all (no RLS policies, no
 * grants to anon or authenticated — service-role only), so this
 * reads through the admin client, exactly like the admin product
 * loader in src/lib/admin/products.js. The amounts returned here
 * must NEVER be rendered or passed to a client component: the
 * compare page feeds them straight into rankProductPrices()
 * (src/lib/compare/pricing.js) and renders only relative positions
 * and bar widths. Importing this module from client code throws
 * via getSupabaseAdminClient().
 *
 * The latest record is the most recently collected active one; an
 * older or inactive record never stands in for the current price.
 * @param {string[]} productIds
 * @returns {Promise<Array<{ productId: string, amount: number|null, currency: string|null }>>}
 *   One entry per requested id, in the requested order; amount is
 *   null when the product has no active price record.
 */
export async function getLatestProductPrices(productIds) {
  const ids = [...new Set((productIds ?? []).filter(Boolean))];
  const blank = ids.map((productId) => ({
    productId,
    amount: null,
    currency: null,
  }));
  if (ids.length === 0) return blank;

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("price_records")
    .select("product_id, price, currency, collected_at, created_at")
    .in("product_id", ids)
    .eq("is_active", true)
    .order("collected_at", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  // Rows arrive newest first, so the first row per product is its
  // latest active price.
  const latestById = new Map();
  for (const row of data ?? []) {
    if (!latestById.has(row.product_id)) {
      latestById.set(row.product_id, row);
    }
  }
  return blank.map((entry) => {
    const row = latestById.get(entry.productId);
    if (!row) return entry;
    const amount = Number(row.price);
    if (!Number.isFinite(amount) || amount <= 0) return entry;
    const currency =
      typeof row.currency === "string" && row.currency.trim() !== ""
        ? row.currency.trim().toUpperCase()
        : null;
    if (currency === null) return entry;
    return { productId: entry.productId, amount, currency };
  });
}
