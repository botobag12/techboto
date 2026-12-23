/**
 * Slice one page out of a combined list and report honest totals.
 * Brand pages merge catalogue and Sanity-only products into ONE
 * list before paginating; paginating one source while rendering
 * the other in full offered a Page 2 after every product was
 * already on Page 1.
 * @param {object[]} items combined items
 * @param {number} page requested 1-based page
 * @param {number} pageSize
 * @returns {{items: object[], total: number, page: number, totalPages: number}}
 */
export function paginateItems(items, page, pageSize) {
  const total = items?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const clamped = Math.min(Math.max(1, page || 1), totalPages);
  const start = (clamped - 1) * pageSize;
  return {
    items: (items ?? []).slice(start, start + pageSize),
    total,
    page: clamped,
    totalPages,
  };
}
