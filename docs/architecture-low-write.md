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

## Remaining engineering / preview verification (2026-12-27 follow-up)

Authorised scope: engineering, testing and preview only. No
production low-write deployment. Fix2 deployment/measurement
remains separate and uncombined.

### Vinext build now verified in VM

`npm ci` installed the locked dependency tree including vinext
(previous "vinext absent" blocker was an incomplete
node_modules). `npm run build:vinext` passes. Route table shows
detail ISR 7776000s (90d), listings/home/blog/sitemap 2592000s
(30d), search/compare dynamic, APIs lambda.

### Critical defect found and fixed: chunk incompatibility

Next.js prerendered HTML references `/_next/static/chunks/*`
files that vinext does not emit (different names/paths), and
vinext forbids a `public/_next` folder. Static-first pages would
have been unstyled and never hydrated. Fix: generation rewrites
references to `/__static-chunks/*`, copies the exact referenced
CSS/JS into `public/__static-chunks/` (gitignored), and the
Worker serves that prefix from Workers Static Assets with
immutable caching (`tryStaticChunk`, traversal rejected, test
added). Generation must run BEFORE the vinext build so assets
are bundled. Verified: every chunk referenced by
`/__static/about.html` exists in
`.cloudflare/output/.../assets/__static-chunks/`.

### Local preview Worker evidence (not production)

`npm run start:vinext` local preview (missing-secret warning for
Supabase/Sanity secrets; static/dynamic shell routes still
served): `/about` 200 `x-techboto-delivery: static-asset`,
preview `noindex, nofollow` protection applied. Preview script
passed all routes `/, /products, /brands, /categories, /blog,
/compatibility, /about` static-asset 200, 10-13 assets checked
per page, RSC 307 / prefetch 204 / authenticated 200 /
functional-query 404 / search 200 / API 200 all vinext/edge
never static, missing product genuine 404. Dynamic checks:
search/compare/compatibility/auth-login 200, admin 307,
sitemap/robots 200, missing product 404. Playwright Chromium
hydration: `/, /about, /products, /compatibility` 200, H1 and
36-49 links present, zero console/page errors.

SEO baseline versus production (title/canonical/OG/H1/JSON-LD
count) identical for `/, /products, /brands, /categories, /blog,
/about`. Robots differ only by intentional preview noindex
protection; production baseline is index/follow. The preview
script `--baseline` accepts stricter preview robots
(`noindex, nofollow` against production `index, follow` or a
tool's `noindex, follow`) as protection, not drift, while still
failing any loosening of baseline restrictions and any drift in
other SEO fields.

### Catalogue generation blocker (exact)

`--require-catalogue` correctly fails in this VM:
`NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY not
set`. The Supabase connector credential must not be extracted
into build environment variables, and no `.env.local` exists
here. Prerendered counts remain products=0, brands=0,
categories=1 (rejected missing H1), blog=0, other=18; 18 shell
assets, 800 KiB, 16 copied chunks, 864 KiB. No invented records,
no seed fallback treated as catalogue. Real product/brand/
category static generation requires Rahat's deploy machine with
Supabase/Sanity configuration.

Incremental/version proof locally: `--only=/about
--version=testv1` copied exactly 1 asset into the version tree;
`--only=/products/definitely-missing-xyz` removed/no-op stale
asset handling without regenerating others. One-product update
path remains: update Supabase, rebuild/prerender, `--only` the
product plus affected brand/category routes, redeploy assets or
bump `TECHBOTO_STATIC_VERSION`.

### Comparison: current vs fix2 vs low-write

| Measure | Current production (measured 27 Dec) | fix2 (expected, unmeasured) | Low-write (expected/local) |
|---|---|---|---|
| DO rows written/day | 110.44k, over 100k limit | Target <20k combined | Near-zero stable static routes; dynamic only |
| DO requests | 17.11k | Reduced by edge/canonical/HEAD/scanner | Further reduced where static assets serve |
| Worker requests | 25,475 | Similar traffic, fewer renders | Static HTML/chunks asset-served; Worker still entrypoint |
| Error rate | pilot 17.6%, NAS 5.0%, 0% 5xx | Handled 503/logging; measure | Prefetch/static bypass; measure |
| Static delivery % | 0% static-first | 0% static-first | Local shell routes 100% static-asset in preview script; catalogue % unknown until generation |
| Remaining runtime | vinext Response Store all public routes | vinext + edge cache | Search/compare/compatibility/API/admin/auth/revalidation |

Expected is not measured. Fix2 two-day analytics and low-write
preview/production analytics remain required.

### Owner run sheet (deploy machine, preview only)

Windows CMD, TechBoto repo folder. Do not deploy low-write to
production. Preview Worker name/host must be clearly
non-production; stop and paste exact error on any failure.

```cmd
git status
git fetch origin
git checkout architecture-low-write-2026-12-27
git pull origin architecture-low-write-2026-12-27
npm ci
npm test
set NEXT_PUBLIC_SUPABASE_URL=https://idbwlliiqnodtncugobg.supabase.co
set NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste anon key locally, never in chat>
set NEXT_PUBLIC_SANITY_PROJECT_ID=k9hdnqf8
set NEXT_PUBLIC_SANITY_DATASET=production
npm run build
node scripts\generate-static-assets.mjs --require-catalogue
npm run build:vinext
npm run start:vinext -- --port 4173 --host 127.0.0.1
```

In a second CMD window:

```cmd
node scripts\verify-static-preview.mjs --base=http://127.0.0.1:4173
```

Expected: `--require-catalogue` passes only if product, brand
and category detail pages actually prerender; preview script
passes; hydration checked in browser; then report before any
production approval. Cloudflare preview Worker deployment
requires Rahat's Cloudflare auth and a non-production Worker
name; not attempted from VM.

### Recommendation

Fix2 deploy once after reset, measure 28-29 Dec separately.
Low-write branch is preview-proven locally for shell routes and
chunk/hydration compatibility, but catalogue static generation
and Cloudflare preview Worker remain blocked on deploy-machine
secrets/auth. No production low-write deployment until that
preview report and separate approval.

### Final preview verification attempt 2026-12-27 (VM blockers, exact)

Attempted in this VM, not faked:

- No `.env.local`; no Supabase/Sanity build environment variables in
  the process environment (names checked, values never read).
  `node scripts/generate-static-assets.mjs --require-catalogue`
  exits 1: Supabase URL/anon key not set, refusing seed/empty
  catalogue. Counts unchanged: products=0, brands=0,
  categories=1 (rejected, missing H1), blog=0, other=18;
  18 shell assets, 800 KiB. Real catalogue generation therefore
  still requires Rahat's deployment machine.
- No Cloudflare auth in this VM, and `cloudflare.config.ts`
  previously hardcoded production Worker names
  (`techboto-pilot`/`techboto-nas`), so any deploy from here would
  have targeted production. Fixed on this branch:
  `TECHBOTO_PREVIEW_WORKER=<name-containing-preview>` selects a
  separate non-production Worker with its own response-store
  bucket; invalid/non-preview names throw. Unset = production
  names unchanged. `TECHBOTO_STATIC_FIRST` (kill switch, `0`
  disables) and `TECHBOTO_STATIC_VERSION` are now deploy-time
  bindings; defaults enabled/unversioned, empty version verified
  safe in `staticAssetPath`.
- Tests 611/611 pass. Fix2 deployment/measurement remains
  separate and uncombined. No production deployment, Paid, DNS,
  data deletion or intentional SEO change.

### Owner CMD run sheet: real catalogue + Cloudflare preview Worker

Windows CMD, TechBoto repo folder, deployment machine only.
Stop and paste the exact error on any failure; never paste keys
in chat. Preview Worker only; production deployment is NOT
authorised by this sheet.

```cmd
git status
git fetch origin
git checkout architecture-low-write-2026-12-27
git pull origin architecture-low-write-2026-12-27
npm ci
npm test
set NEXT_PUBLIC_SUPABASE_URL=https://idbwlliiqnodtncugobg.supabase.co
set NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste anon key locally, never in chat>
set NEXT_PUBLIC_SANITY_PROJECT_ID=k9hdnqf8
set NEXT_PUBLIC_SANITY_DATASET=production
set NEXT_PUBLIC_TECHBOTO_SITE=
set TECHBOTO_SITE=
rmdir /s /q .next
npm run build
```

Deleting `.next` first is required: empty Sanity/Supabase fetch
results cache for 30 days and caused blog=0 on 2026-12-27.
Detailed catalogue is Supabase UNION Sanity profiles (products
58 Supabase-only vs 1,534 detailed); static params now union both.
Brand/category listings read searchParams behind Suspense, so
their prerendered HTML is an incomplete shell: capture complete
bare page-1 HTML from the local production server instead.
Functional query variants (?page/?sort/?type) still fall through
static-first to vinext, preserving pagination/sort/filter.

Window 1 (leave running):
```cmd
npm run start
```
Window 2 (same folder, same env vars set again):
```cmd
node scripts\generate-static-assets.mjs --require-catalogue --from-server=http://localhost:3000
```
Then Ctrl+C window 1.

Expected Smart Home counts approx: products 1534, brands 100,
categories 1, blog 16, other 18. `--require-catalogue` exits 0
only with product/brand/category/blog generated, every HTML valid
title/H1, chunks/local images resolving, incomplete shells
rejected, manifest written. Record counts. If it fails, stop;
do not enable static-first for catalogue routes.

Then deploy ONLY the preview Worker. A brand-new preview Worker
has no secrets and `vinext-cloudflare deploy` has no
`--secrets-file` passthrough, so use the guarded wrapper. First
create `.preview-secrets.env` locally in the repo folder (gitignored,
never paste values in chat, delete after deploy) with the three
lines `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`,
`SUPABASE_SERVICE_ROLE_KEY=...`, `SANITY_REVALIDATE_SECRET=...`
copied from the existing deployment environment/dashboard:

```cmd
set TECHBOTO_PREVIEW_WORKER=techboto-lowwrite-preview
npm run deploy:preview
del .preview-secrets.env
```

The wrapper refuses production Worker names and non-gitignored
secrets files, checks required secret names only, builds with the
preview name set, then runs `cf deploy --prebuilt --secrets-file`.

Record the preview URL from deploy output. It must not be
www.techboto.com, nas.techboto.com, techboto-pilot or
techboto-nas. Then verify (second CMD window, same folder):

```cmd
node scripts\verify-static-preview.mjs --base=https://<preview-host> --baseline=https://www.techboto.com
```

Expected: static routes 200 with `x-techboto-delivery:
static-asset`, chunks/images resolve, RSC/prefetch/authenticated/
functional-query/search/API never static, missing product genuine
404, preview noindex present, SEO fields match production except
intentional preview robots. Open one product, brand and category
page in the browser: CSS/JS/images load, hydration works, no
console errors, internal links work. Check search, compare,
compatibility, auth login, admin redirect and APIs dynamic.

Incremental update + version rollback + kill switch test:

```cmd
node scripts\generate-static-assets.mjs --only=/products/<slug> --version=v2
set TECHBOTO_STATIC_VERSION=v2
set TECHBOTO_PREVIEW_WORKER=techboto-lowwrite-preview
npm run deploy:preview
```

Update one product in Supabase first, rebuild (`npm run build`),
regenerate only that product plus genuinely affected brand/
category routes with `--only=`, confirm manifest shows only those
assets changed, preview serves new specification. Rollback:
redeploy preview with `TECHBOTO_STATIC_VERSION=` (empty) and
confirm previous generation serves. Kill switch: redeploy preview
with `set TECHBOTO_STATIC_FIRST=0` and confirm pages still 200 via
vinext with no `static-asset` delivery header; restore with
`set TECHBOTO_STATIC_FIRST=1`.

### Final preview report template (complete before production approval)

- Branch/commit tested:
- `--require-catalogue` result and exit code:
- Prerender counts: products / brands / categories / blog / other:
- Rejected incomplete shells (routes + reason):
- Manifest route count, total static KiB, chunk count/KiB:
- Cloudflare preview Worker name and URL:
- Static delivery evidence (`x-techboto-delivery` per route type):
- CSS/JS/image/hydration browser result, console errors:
- Dynamic routes result (search/compare/compatibility/API/auth/admin):
- RSC/prefetch/functional-query/authenticated never-static result:
- Missing product status (must be genuine 404):
- Preview noindex confirmed:
- SEO baseline comparison (title/canonical/robots/OG/H1/JSON-LD/
  breadcrumbs/internal links/sitemap/redirects), unexplained drift:
- One-product update: routes regenerated, unrelated assets untouched:
- Version switch and rollback result:
- Kill switch (`TECHBOTO_STATIC_FIRST=0`) result:
- Errors/exceptions observed in preview logs:
- Remaining limitations:
- Recommendation: initial static-first routes (shell + verified
  product/brand/category detail only; search/compare/API/admin/
  auth never static), production approval requested separately:

Initial-route recommendation stands: enable static-first first
for verified shell pages and, only after `--require-catalogue`
passes on the deployment machine, product/brand/category detail
pages. Blog/editorial after Sanity generation counts are proven.
Search, compare, compatibility calculation, APIs, admin and auth
remain dynamic permanently.
