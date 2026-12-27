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

## Next-stage verification (2026-12-27, bd06359 follow-up)

Authorised scope: isolated branch only, no production deployment,
fix2 deployment/measurement remains separate and uncombined.

### Defects found and fixed in static-first

1. **Functional query strings** (`?page=2`, `?sort=`, filter and
   compatibility params) were eligible for the bare-path asset and
   would have received the wrong page. Now only tracking
   parameters (utm_*, gclid, fbclid, etc.) may ride along; any
   other parameter falls through to vinext.
2. **RSC variants**: `Accept: text/x-component`, `next-action`
   and `purpose: prefetch` now excluded alongside the existing
   RSC/prefetch headers; auth-cookie detection widened.
3. **Freshness TTL**: static responses carried
   `s-maxage=2592000` (30d), which would have served outdated
   specifications after a publish/redeploy. Now
   `max-age=0, s-maxage=3600, stale-while-revalidate=86400`:
   the asset fetch writes no DO rows, so a one-hour bound costs
   nothing in quota.
4. **Versioned assets**: `TECHBOTO_STATIC_VERSION` switches the
   asset generation (`/__static/<version>/<path>.html`)
   atomically with one Worker variable, instead of purging every
   colo. Generation script `--version=<id>` writes that tree.

### Catalogue generation

`scripts/generate-static-assets.mjs` now: validates every HTML
file (title, H1, every `/_next/static/*` chunk and local image
resolves on disk; external images recorded, never fetched),
writes a sha256 manifest, supports `--only=/products/<slug>,...`
incremental replacement (one product update regenerates only its
asset; a vanished source removes the stale asset), `--version=`,
and `--require-catalogue`, which fails unless Supabase build
configuration is present AND product/brand/category detail pages
actually prerendered. No invented records, no silent seed
fallback treated as catalogue.

Measured in this VM (no build-time Supabase env): prerendered
routes products=0, brands=0, categories=1, blog=0, other=18.
18 shell assets copied (799 KiB); `/categories/smart-home` was
**rejected by validation: missing H1** — it prerenders as an
incomplete Suspense shell and must never be served static-first
until its shell carries complete server-rendered content.
`--require-catalogue` correctly failed. Conclusion: real
catalogue static generation requires a build environment with
Supabase (and Sanity) configuration — Rahat's deploy machine —
and must be run there with `--require-catalogue` before any
catalogue asset is enabled. Incremental design is implemented;
the one-product path is: update Supabase, rebuild (or targeted
prerender), `--only=/products/<slug>` plus affected brand/
category listing routes, redeploy assets or bump
`TECHBOTO_STATIC_VERSION`.

### Freshness / invalidation evaluation

- Targeted purge via Cloudflare Cache Purge API: precise, but
  needs zone id + API token in Worker secrets and a purge call
  per publish; not available/approved yet, and `caches.default`
  entries are not purgeable by URL through that API in the same
  way as zone cache. Deferred, owner decision.
- Versioned asset paths: implemented (above). Atomic, no purge,
  rollback by reverting the variable. Recommended primary
  mechanism for static generations.
- Bounded TTL: static s-maxage now 1h; edge detail/blog 30d and
  other public 7d remain the freshness bound for non-static
  routes, with Sanity webhook (max 4 site-filtered paths) and
  Supabase admin publish targeted revalidation unchanged.
- A 90d ISR safety TTL therefore cannot serve outdated specs
  after a successful update **provided** the publish workflow
  either bumps the static version/redeploys assets or the route
  is not static-first. Routes whose publish workflow does not
  regenerate assets must not be static-first; this remains the
  gating rule.

### Preview verification

`scripts/verify-static-preview.mjs --base=<preview>` (refuses
production by default): per route status, delivery layer, SEO
fields (title/canonical/robots/OG/H1/JSON-LD count), every
referenced chunk/local image resolved by HEAD on the same host,
RSC/prefetch/authenticated/functional-query/search/API never
served static, missing product genuine 404. `--baseline=<url>`
fails on any SEO field drift versus current production.

Local proof (Next production server, this VM): `/`, `/products`,
`/brands`, `/categories`, `/blog`, `/compatibility`, `/about`
all 200 with expected SEO fields, 10–13 assets checked per page
all resolving, dynamic checks never static, missing product
404, exit 0. Note delivery was vinext/edge locally — Cloudflare
Static Assets delivery, chunk paths under vinext, and hydration
in a real browser still require the preview Worker on the
deploy machine; not claimed verified here. Compatibility page
is noindex with no canonical (pre-existing, unchanged).

### Error verification plan

Baseline remains pilot 17.6% / NAS 5.0% uncaught, 0% 5xx.
Evidence required, in order: fix2 deploy-day and steady-state
Cloudflare analytics (separate, already approved); structured
`worker_uncaught` / `worker_background` log review by route,
method, host, colo; DO rows written/read and requests; cache
hit sampling via `x-techboto-edge-cache` /
`x-techboto-delivery`. Acceptance: near-zero avoidable uncaught
exceptions on a normal no-deploy day, <20k rows/day combined.
Passing tests (610/610) are not presented as production proof.

### Recommendation

Unchanged sequence: fix2 once after reset, measure two days.
Low-write branch production deployment only after preview
verification report (deploy-machine vinext build, catalogue
generation with `--require-catalogue`, preview script pass,
hydration check) and separate approval.
