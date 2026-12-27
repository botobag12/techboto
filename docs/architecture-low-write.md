# TechBoto low-write architecture (2026-12-27)

Branch: `architecture-low-write-2026-12-27`, based on fix2
(`2de479d`, `94c3dff`, `a7d0ae2`). Rollback: main `8776a98` /
previous Worker versions. Not deployed. No Paid, DNS, data or
intentional SEO changes.

## Decision

Hybrid, not full static export:

1. **Static-first assets** for stable public HTML when a
   pre-generated asset exists at `/__static/<path>.html` in
   Workers Static Assets. Served without vinext, Response Store
   or Durable Objects writes. Missing asset falls through to the
   existing edge-cache + vinext path unchanged.
2. **Long safety TTLs** instead of periodic regeneration:
   detail/editorial ISR 90d, listings/home/blog/sitemap 30d,
   data-cache fetches 30d, edge detail/blog 30d, other public
   edge 7d, compare/API/sitemap edge 1d, search 1h.
3. **Prefetch never mints**: RSC/prefetch cache misses return
   204 instead of rendering through vinext; navigation fetches
   normally on click.
4. Workers remain for search, compare, compatibility, APIs,
   admin, auth, studio and revalidation.

Why not full static export now: catalogue detail generation
depends on build-time Supabase/Sanity availability
(`generateStaticParams` returns [] when unconfigured, NAS uses
seed data), admin/auth/search/compare are genuinely dynamic,
and vinext asset layout for `/_next/static/*` chunks referenced
by Next.js HTML is unverified in this VM (vinext package absent).
Static-first with fallthrough gets the write reduction where
assets exist without risking blank/unstyled pages where they do
not. `scripts/generate-static-assets.mjs` copies only HTML
Next.js already prerendered; generated files are gitignored.

## Freshness

- Supabase product publish (admin actions) revalidates targeted
  public paths + sitemap; Sanity webhook revalidates max 4
  targeted paths, site-filtered. No whole-catalogue invalidation.
- Known limitation unchanged: webhook cannot purge
  `caches.default` in every colo, and static assets change only
  on redeploy. Edge/static freshness is bounded by TTL/deploy.
  Do not generate static assets for a route until its publish
  workflow includes regenerating that asset, or accept the
  bounded staleness explicitly.
- Kill switch: `TECHBOTO_STATIC_FIRST=0` disables static-first
  without code change.

## Error root causes

Measured 2026-12-27: pilot 17.6% Worker errors (~7.24k
uncaught), NAS 5.0% (~133), 0% 5xx both. Confirmed contributors:
DO quota-blocked cache writes surfacing as uncaught/background
exceptions, client disconnects completing renders, HEAD/param/
prefetch cache minting, scanner renders. Fix2 + this branch:
structured foreground/background logging, handled 503 +
Retry-After, abort-signal cancellation, scanner/method gates,
HEAD/404 edge handling, prefetch-miss suppression, static-first
bypass. Route-level attribution still requires production logs;
not claimed measured.

## Verification (this branch, local)

- Tests: 608/608 pass (605 fix2 + 3 static-first/prefetch).
- Next production build: pass, ~24s in VM; listings 30d,
  category detail 90d revalidate shown in build output.
- SEO comparison representative pages (home, about, products,
  brands, categories, blog, compatibility): title, canonical,
  robots, OG title, H1 and byte size identical before/after.
- Build output: 23 prerendered HTML files, `.next/static`
  7.7 MB, `.next/server/app` 6.4 MB, `public` 34 MB.
- `build:vinext` not run: vinext package absent in VM. Static
  asset chunk-path compatibility must be verified on the deploy
  machine / preview before production enablement.

## Deployment recommendation

Do not deploy this branch instead of fix2 blind. Sequence:
deploy fix2 once after 2026-12-28 00:00 UTC reset, measure
28-29 Dec. If rows/day still above 20k or errors persist,
deploy this branch once, generate static assets only for
verified shell routes first, measure again. Target remains
<20k DO rows/day combined, near-zero stable-catalogue writes
where static assets serve.
