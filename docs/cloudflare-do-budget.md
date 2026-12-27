# Cloudflare Durable Objects write budget

Incident 2026-12-26: Cloudflare blocked Durable Object operations
after TechBoto exceeded the free-tier limit of 100,000
`rows_written`/day (reset 2026-12-27 00:00 UTC). The sites stayed
up on already-cached responses; what was blocked was cache
metadata writes, so new/expired pages could not be stored.

## Root cause

vinext's Workers Response Store keeps cache metadata in a SQLite
Durable Object (bodies in R2, hot copies in Workers Cache). Every
entry stored or regenerated writes many SQLite rows: entry row,
tag rows, pending-object row, claim cleanup, plus index rows —
roughly 10–20 rows per entry. One cold product page stores HTML +
RSC + several data-cache entries, i.e. an estimated 80–160 rows.

Multipliers that exhausted the budget:

1. `revalidate = 86400` on every catalogue page: ~1,759 pages
   expired daily, and crawlers re-walking the sitemap rewrote
   them all. A full crawl is an estimated 140k–280k rows.
2. The Sanity webhook revalidated `/products/[slug]`,
   `/brands/[slug]` and `/blog/[slug]` with type `page` — every
   detail page — plus seven listings and both merged-dataset
   tags, on every publish, on both Workers (shared Sanity
   project, no site filter).
3. Compare pages cached every user-generated combination in the
   Response Store (unbounded entries).
4. Listing-card Link prefetch minted an RSC entry for every
   unvisited product in the viewport.
5. Tracking-parameter URL variants fragmented cache keys.

## Fixes (branch cloudflare-do-optimisation-2026-12-26)

- Public edge cache in the Worker (`caches.default`) in front of
  vinext: repeat public GETs never reach vinext or the Durable
  Object. Canonical keys strip tracking params, sort meaningful
  params, and separate HTML/RSC/prefetch representations.
  TTLs: product/brand/category detail 30d, other public pages
  and compare 7d, APIs/sitemap/robots 1d, search 1h.
  Admin/auth/studio and authenticated requests are never cached.
- ISR intervals: detail pages 30d, listings/blog/home/sitemap
  and data-cache fetches 7d (publishing still invalidates).
- Webhook invalidation narrowed to the published document's own
  page plus directly affected listings; dataset tags only for
  directory documents; other-site documents ignored.
- Compare and search are `force-dynamic` (no Response Store
  entries per combination/query); the edge cache covers repeats.
- Catalogue card links use `prefetch={false}`.
- Listing/compatibility APIs: browser max-age 60, edge
  s-maxage 7d.

## Budget after fixes

Steady state target: under 20,000 rows_written/day across both
Workers. Detail pages now regenerate at most monthly instead of
daily (30x fewer catalogue rewrites), edge hits write zero rows,
and a publish invalidates at most 4 paths instead of the whole
catalogue. The remaining writes are first-visit cache fills per
edge location and genuine content updates.

## If the limit is hit again

Immediate mitigation, in order: (1) wait for the 00:00 UTC reset
— cached pages keep serving; (2) deploy this branch to both
Workers; (3) only if writes still exceed the free tier with
these fixes live, Workers Paid ($5/month) raises Durable Object
limits — that is a spending decision for the owner, not a
default. Do not bulk-publish or warm-cache the full catalogue
on the free tier.
