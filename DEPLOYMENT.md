# TechBoto — Deployment

## 1. Hosting: Vercel

- **Platform:** Vercel (initial preference).
- **Framework preset:** Next.js.
- **Repository:** `botobag12/techboto` (GitHub). Vercel connects to the repository; pushes to `main` deploy to production, pushes to `develop` and feature branches create preview deployments.
- **Production deployment requires owner approval.** The Vercel GitHub integration must be configured so that production deploys are deliberate — if the integration is set to auto-deploy `main`, the owner must approve that setting explicitly before it is enabled. Until then, production deploys are triggered manually from the Vercel dashboard after approval in chat.
- **Node version:** pinned via `.nvmrc` (set in Phase 1 to the current LTS).

## 2. Environments

| Environment | Source | Purpose |
| --- | --- | --- |
| Local | `npm run dev` | Development |
| Preview | Vercel, per branch | Review of feature work; shareable URLs for the owner |
| Production | Vercel, `main` branch | Public site — only after owner approval |

Each environment has its own Supabase project (or at minimum its own set of credentials) so that development and testing never touch production data. At minimum: one Supabase project for development/preview and one for production. The production Supabase project is created only when the owner approves it.

## 3. Environment variables

Real values live in Vercel project settings and in the local `.env.local` only. **Never commit `.env` or `.env.local`.** `.env.example` contains placeholders only.

### 3.1 Required variables (Phase 1)

```bash
# Public — safe in the browser
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SANITY_PROJECT_ID=your-sanity-project-id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SITE_URL=https://techboto.com

# Server only — never exposed to the browser
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SANITY_API_TOKEN=your-sanity-api-token
```

### 3.2 Later variables (added when the feature needs them)

```bash
# Analytics (only after a privacy review)
NEXT_PUBLIC_ANALYTICS_ID=

# Affiliate feeds (only after programme approval)
AFFILIATE_FEED_API_KEY=

# Rate limiting (Upstash Redis or equivalent, Phase 2)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Each new variable is added to `.env.example` with a placeholder and documented here at the same time. No variable is added silently.

## 4. Domain (Spaceship) — no changes without approval

- The domain has been purchased separately through Spaceship.
- **No DNS or domain changes are made without the owner's explicit approval.** This includes nameserver changes, DNS record changes, and connecting the domain to Vercel.
- When the owner approves domain connection, the steps are:
  1. Add the domain in the Vercel project dashboard (Vercel provides the required DNS values).
  2. Owner (or the owner-approved operator) adds the DNS records in Spaceship.
  3. Verify DNS propagation and HTTPS certificate issuance in Vercel.
  4. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
- Until the domain is connected, the production site (when approved) runs on its Vercel-assigned URL.

## 5. Build and deploy checklist (per release)

- [ ] `npm run build` passes locally with no errors
- [ ] `npm run lint` passes
- [ ] Tests pass (`npm test`)
- [ ] No `.env` file in the commit; `git status` clean of secrets
- [ ] Migrations reviewed and applied to the target Supabase project (never by editing the dashboard)
- [ ] Sanity content published for any new editorial pages
- [ ] Preview deployment reviewed by the owner (for user-facing changes)
- [ ] Owner approval recorded for production deploys

## 6. Rollback

- **Code:** redeploy the previous Vercel deployment from the dashboard (one click), or revert the merge commit on `main`.
- **Database:** migrations are forward-only. A bad migration is fixed by a new migration, not by editing history. Data restores use the Supabase backup for the plan in use (see SECURITY.md §10).
- **Content:** Sanity keeps document history; a bad publish is reverted in Sanity Studio.

## 7. Performance targets (Phase 9)

- Lighthouse performance ≥ 90 on homepage, category and product pages (desktop).
- Largest Contentful Paint < 2.5 s on a standard broadband connection.
- Product and category pages served from cache with revalidation (see ARCHITECTURE.md §4).
- Images served via `next/image` with explicit dimensions (no layout shift).

## 8. Monitoring (Phase 9)

- Vercel Analytics and Speed Insights (free tier) for traffic and Web Vitals.
- Supabase dashboard for database health and Auth activity.
- Error tracking (e.g. Sentry) is a Phase 9 decision — it requires an account and is not set up without owner approval.
- Uptime monitoring to be configured before public launch.
