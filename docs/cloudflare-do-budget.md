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

## Second exhaustion 2026-12-27

Blocked again until 2026-12-28 00:00 UTC despite 70bd7cf. Sites
kept serving 200s from cache; only new cache writes were blocked.

Why the first fix was not enough:

1. `caches.default` is per-datacentre. Repeat requests landing in
   different colos (verified live: DEN/MIA/SJC misses for the same
   product URL) each reach vinext. Edge cache only removes
   same-colo repeats; bot crawls are geographically distributed.
2. The quota day (27 Dec UTC) started with the OLD code until the
   ~03:40 UTC deploy, then two further deploys that day for the
   contact-email/subject changes. Each deploy and each expiring
   daily-TTL entry forces catalogue regeneration as crawlers walk
   the sitemap: at an estimated 80-160 rows per cold page,
   ~700-1,250 regenerated pages exhaust 100k rows. Both Workers
   share the one account quota.
3. HEAD requests bypassed the edge cache entirely (GET only).
4. Shell/detail pages kept ?brand=/?page= etc. in the cache key
   although the server ignores them, minting separate edge and
   Response Store entries for identical HTML.

Fixes (branch cloudflare-do-fix2-2026-12-27): HEAD served from
the edge entry; page keys keep only params the server reads
(search q, category type/sort/page, brand page; APIs unchanged);
sitemap/robots/API edge TTL kept at 1d after audit (7d made publishing invisible too long); edge TTLs now strictly below ISR TTLs (detail edge 7d vs ISR 30d, listings/sitemap/API edge 1d vs data 7d); 404/410 negative-cached
600s at the edge; WordPress/PHP scanner paths 404 in the Worker
without reaching vinext.

Operating rules from here: batch changes into ONE deploy per day
at most (deploy churn cold-starts regeneration), never warm the
catalogue, and consider enabling Tiered Cache in the Cloudflare
dashboard (zone-level, reduces per-colo misses; owner action).
If rows still exceed the free tier on a normal single-deploy day,
Workers Paid ($5, already in the owner's $25 hosting budget) is
the remaining lever — owner approval required.

## Pre-deployment repair pass 2026-12-27 (fix2 + single-flight)

Added on top of 2de479d, same branch, no unrelated refactor:

- Single-flight sharing was evaluated and REJECTED: Cloudflare
  forbids performing I/O on behalf of a different request, so a
  shared render promise/body across concurrent requests can itself
  throw uncaught errors. Per-colo edge entries plus Tiered Cache
  (owner dashboard decision) are the safe deduplication layers.
  Canonical requests now pass `request.signal` so client
  disconnects cancel renders instead of completing DO writes
  into dead streams.
- Scanner-path rejection extracted to `isScannerPath` (adds
  `/.git`, `/vendor/`, `/phpmyadmin`) with unit tests.
- Edge-cache `match` failure no longer 500s the page.
- Worker entrypoint catches handler exceptions, logs one
  structured JSON line (`worker_uncaught`, method, pathname,
  host, colo, error name/message; never query/cookies) for
  Workers Logs, and returns handled 503 + Retry-After with
  `no-store` instead of an uncaught exception. `ctx.waitUntil`
  is wrapped so vinext background regeneration/cache-store
  rejections log as `worker_background` instead of invisible
  uncaught exceptions. Method gate: non-GET/HEAD only for
  `/api/*`, `/admin`, `/auth`. Proxy session refresh failure no
  longer throws. Exception routes become identifiable without
  paid observability; errors are logged, not hidden.
- Write-regression tests: render count is the proxy for DO
  writes. Tracking variants, functional-param
  separation, negative caching, non-200 non-storage, TTL table,
  scanner paths, HEAD, RSC separation, webhook narrowness.

Known limitation, stated plainly: Sanity webhook invalidation
purges vinext/Response Store paths (max 4) but cannot purge
`caches.default` entries in other colos. Edge entries therefore
serve until their TTL (detail 7d, listings/API/sitemap 1d,
search 1h) with stale-while-revalidate. Publishing freshness at
the edge is bounded by TTL, not instant. Shortening TTLs trades
freshness against DO writes; owner decision after measurement.

## Monitoring thresholds (combined both Workers, per UTC day)

| Rows written/day | Status |
|---|---|
| Under 10k | Excellent |
| 10k-20k | Acceptable target |
| 20k-30k | Investigate |
| 30k-50k | Serious warning |
| Above 50k | Critical |
| Above 80k | Emergency investigation |

Record daily from Cloudflare dashboard (Workers > Durable
Objects, and each Worker's Metrics): rows written/read, DO
requests, duration, Worker requests, error rate, uncaught
exceptions, per Worker and combined. Cache hit ratio: sample
`x-techboto-edge-cache` header on representative URLs; true
ratio needs dashboard Cache analytics if available. No paid
observability without owner approval.

## One-deploy run sheet (after 2026-12-28 00:00 UTC reset)

Windows CMD, from the TechBoto repo folder. One deploy of both
Workers, then no further production deploys for two measurement
days unless emergency. Rollback point: main 8776a98 / previous
Worker versions in Cloudflare dashboard (Workers > techboto-pilot
/ techboto-nas > Deployments > rollback).

```cmd
git status
git fetch origin
git checkout cloudflare-do-fix2-2026-12-27
git pull origin cloudflare-do-fix2-2026-12-27
npm install
npm test
set NEXT_PUBLIC_TECHBOTO_SITE=
set TECHBOTO_SITE=
npm run deploy:vinext
set NEXT_PUBLIC_TECHBOTO_SITE=nas-storage
set TECHBOTO_SITE=nas-storage
npm run deploy:vinext
set NEXT_PUBLIC_TECHBOTO_SITE=
set TECHBOTO_SITE=
```

Stop and paste the exact error if: git status shows local
changes, tests fail, or either deploy errors. Do not re-run a
failed deploy repeatedly; one retry maximum after reading the
error. After deploy, minimal live checks only (homepage, one
product, sitemap on each host; expect 200 and
`x-techboto-edge-cache` MISS then HIT on repeat).

## Two-day measurement plan

- Day 1 (28 Dec UTC, deploy day): record baseline table fields
  at end of UTC day. Deploy-day regeneration is expected; this
  day proves the ceiling, not steady state.
- Day 2 (29 Dec UTC, no deploy, no bulk publish): steady-state
  verdict day. Target under 20k rows written combined.
- Compare with 27 Dec baseline (110.44k written, 123.56k read,
  17.11k DO requests, 132 GB-sec, 25,475 Worker requests;
  pilot 17.6% errors / ~7.24k uncaught, NAS 5.0% / ~133).
  Note baseline was a partial day with old code until ~03:40
  UTC plus two extra deploys, so comparison is directional.
- Decision only after Day 2: stay Free, further optimisation,
  architecture change, or Paid. Paid is not justified by quota
  exhaustion alone.

Audit minimum fixes applied: param value normalisation (defaults/invalid/duplicate collapse, page clamp), unused/param-less API params dropped, segment-prefetch allowlist, origin no-store/private never stored, edge TTL capped at origin s-maxage, HEAD body stripped on all paths.
