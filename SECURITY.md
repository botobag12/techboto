# TechBoto — Security

## 1. Principles

1. **Never expose a secret key.** Supabase service-role key, Sanity write token and any API secret are server-side only. They never appear in browser code, client bundles, logs or public repositories.
2. **Never disable a security policy to make a feature work.** If RLS blocks a legitimate operation, the operation is redesigned — the policy is not dropped.
3. **Validate on the server, always.** Client-side validation is a courtesy; server-side validation (Zod schemas in Route Handlers) is the enforcement.
4. **Least privilege.** Every component uses the weakest credential that can do its job: anon key for public reads, user session for owner data, service-role only where RLS must be bypassed for a validated admin operation.
5. **No security by obscurity.** Admin routes are protected by authentication and role checks, not by unlinked URLs.

## 2. Authentication and authorisation

- **Supabase Auth** (email + password; magic-link sign-in may be added later). Sessions are cookie-based via `@supabase/ssr` so Server Components can read the session.
- **Roles** in `user_accounts.role`: `user` (default), `editor` (content management), `admin` (full management). Role changes are admin-only and only through the service-role client — a user can never change their own role.
- **Role checks** happen in two places: RLS policies (via a `SECURITY DEFINER` function `public.current_user_role()`) and server-side guards in Route Handlers and admin layouts (`src/lib/auth/guards.js`). Both must agree; the RLS policy is the last line of defence.
- **Admin area** (`/admin/*`) is a separate layout with a server-side role check. Unauthenticated users are redirected to login; authenticated non-admins get a 403 page, not a redirect loop.
- **Password policy:** Supabase defaults (minimum length, breached-password screening where available). No custom password storage anywhere.

## 3. Row Level Security (per-table summary)

Full policy detail is in [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) §4. Summary:

| Table | Public read | Authenticated write |
| --- | --- | --- |
| `categories`, `product_types`, `brands` | Active rows only | Admin only |
| `products` | `status = 'published'` only | Admin only |
| `specification_definitions` | Yes | Admin only |
| `product_specifications` | Only for published products | Admin only |
| `product_sources`, `product_media` | Only for published products / active brands | Admin only |
| `product_relationships` | Only where both products published | Admin only |
| `compatibility_rules` | Active rule versions only (`status = 'active'`) | Admin only |
| `device_profiles` | No | Owner only |
| `compatibility_checks` | No public `SELECT`; single-row lookup via `SECURITY DEFINER` function by token where `is_public` | Insert via Route Handler only; owners read own rows |
| `price_records` | No | Admin / service-role only |
| `user_accounts` | No | Owner reads own row; role change admin-only |
| `saved_comparisons` | By `public_id` where `is_public` | Owner only |
| `saved_comparison_items` | By parent comparison's `public_id` where parent `is_public` | Owner only (via parent comparison) |
| `reported_data_issues` | No | Public insert only (rate-limited); admin read/update |
| `product_verification_history` | No | Admin read only; inserts by trigger only |
| `admin_audit_log` | No | Admin read only; inserts by trigger/service-role only; no UPDATE/DELETE for anyone |

RLS is enabled on **every** table, including tables that are admin-only (deny-by-default).

## 4. Environment variables and secrets

- `.env.local` holds real values locally. It is gitignored and **never committed**. `.env.example` holds placeholders only.
- Vercel project settings hold production values. The service-role key is stored as a Vercel environment variable marked sensitive; it is never printed in build logs.
- Required variables (see `.env.example` when created in Phase 1):
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable — safe in the browser)
  - `SUPABASE_SERVICE_ROLE_KEY` (server only)
  - `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_TOKEN` (server only; read token may be public, write token never)
  - `NEXT_PUBLIC_SITE_URL`
- **No other secrets exist at launch.** No affiliate keys, no payment keys, no third-party API keys until a feature needs them — each addition requires owner approval and a documented home in the secrets store.
- Credentials are never requested in ordinary chat and never pasted into chat messages. They are provided through the secure credential flow or set directly in Vercel/Supabase dashboards.

## 5. Input validation and sanitisation

- **Every API route validates its input with a Zod schema** before touching the database. Unknown fields are stripped; wrong types are rejected with a 400 and a generic message (no stack traces, no database errors leaked to the client).
- **Slugs** are generated server-side from names (`src/lib/utils/slugs.js`) and checked for uniqueness; user-supplied slugs are normalised and validated against `^[a-z0-9-]+$`.
- **URLs** (source URLs, brand websites, affiliate links) are validated with the `URL` constructor and an allow-list of schemes (`https:` only, except `mailto:` where applicable).
- **Rich text** from Sanity is rendered with Portable Text, not `dangerouslySetInnerHTML`. No user-supplied HTML is ever rendered raw.
- **Search input** is passed as a parameter to Postgres full-text search — never interpolated into SQL. No raw SQL is built from user input anywhere in the application.
- **File uploads** (product media): signed upload URLs issued server-side, file type allow-list (JPEG, PNG, WebP), size limit (10 MB), virus scanning deferred to the storage provider's capabilities; uploaded files are served from Supabase Storage with the bucket set to private-by-default and public read only for published media.

## 6. Rate limiting and abuse prevention

- **Public write endpoints** (`/api/report-issue`, `/api/compatibility/check`) are rate-limited per IP (30 requests per 10 minutes for reports, 60 per 10 minutes for checks). **Phase 2 decision:** the store is Supabase — migration 0014 (`rate_limits` table + `check_rate_limit()` function) and `src/lib/rate-limit/` (`RATE_LIMITS` presets, `withRateLimit()` wrapper). It works across Vercel's serverless instances with no new vendor, and the library is store-agnostic: when Vercel is connected, the store swaps to Vercel Edge Config or Upstash Redis and the callers do not change. A simple in-memory limiter is not acceptable for production (it does not survive serverless cold starts), so the public launch must not precede a real limiter. Keys are hashed client identifiers (preset + SHA-256 of the IP); raw IPs are never stored, and windows are pruned after 24 hours. On a store error the limiter fails CLOSED (the request is denied) and logs the failure. The compatibility result lookup (`GET /api/compatibility/results/[id]`) is rate-limited per IP as well (60 requests per 10 minutes): it is the only public path to anonymous results and must resist token-guessing.
- **Auth endpoints** rely on Supabase's built-in rate limiting and CAPTCHA support (to be enabled in the Supabase dashboard).
- **Admin endpoints** require a valid session + admin role; failed attempts are logged.
- **Search** is read-only and cacheable; abusive query volume is handled by Vercel's platform protections plus the rate limiter above if needed.

## 7. Error handling and logging

- Client-facing errors are generic ("Something went wrong. Please try again.") with a correlation id. Full error detail goes to server logs only.
- Server logs: Vercel runtime logs at launch; structured logging (request id, route, user id hash, outcome) added in Phase 2. No personal data in logs; no credentials in logs.
- **Admin audit log** (`admin_audit_log` table, append-only, defined in DATABASE_SCHEMA.md §2.19): every admin write records `actor_id`, `action` (`insert`/`update`/`delete`/`publish`/`unpublish`/`verify`/`role_change`/`login`/`logout`/`bulk_operation`), `table_name`, `record_id`, `previous_values`/`new_values` (JSONB), `ip_address`, `user_agent`, `created_at`. Two paths: a generic trigger on the seven admin-managed tables logs row-level changes (actor from session context, falling back to `auth.uid()`), and the Route Handler inserts explicit rows for business actions the trigger cannot see (logins, role changes, bulk operations, publish/verify). Insert is trigger/service-role only; no update/delete policies exist for this table for anyone, including admins. Retention is a separate owner-approved purge, never an admin UI action.

## 8. Admin area security

- Separate layout, server-side session + role check on every admin route (page and API).
- Admin API routes live under `/api/admin/*` and repeat the same checks — the UI is never the only guard.
- Admin sessions use the same Supabase Auth as users; there is no separate admin password or shared credential.
- Admin actions that change published data (publish/unpublish, rule activation, product verification) are audit-logged (§7).

## 9. Data protection and privacy

- Collect the minimum personal data: email, display name, optional country code. No tracking of browsing behaviour beyond anonymous, aggregated analytics (if added later, it requires a privacy review and a cookie-policy update).
- Device profiles and saved comparisons belong to their owner; they are never shared by default (`is_public = false`).
- Compatibility checks store device specs as a frozen snapshot of specification values only; anonymous checks store no identity. No name, email, IP address or user-agent string is ever written to `compatibility_checks` (DATABASE_SCHEMA.md §2.12). Anonymous results are addressed by a 256-bit random token and returned only through the `SECURITY DEFINER` lookup function — there is no public `SELECT` policy and no list endpoint, so results cannot be enumerated.
- User data export and deletion: a delete-account flow is planned for Phase 8 (Supabase Auth user deletion cascades to `user_accounts`, `device_profiles`, `saved_comparisons` via `ON DELETE CASCADE`).
- Privacy policy, terms and cookie policy are published pages from day one (content in Sanity).

## 10. Backups and recovery

- Supabase provides daily backups on paid plans and point-in-time recovery where available. The plan tier is an owner decision (see DEPLOYMENT.md) — backups must be confirmed as part of the plan choice, not assumed.
- Database migrations are the recovery mechanism for schema: every change is a numbered file in `supabase/migrations/`; the database can be rebuilt from migrations + seed data.
- A backup-restore test is part of Phase 9 QA.

## 11. Dependency and code hygiene

- `npm audit` on every dependency addition; no dependency with a known critical vulnerability is added without a documented exception.
- Lockfile (`package-lock.json`) is committed.
- No `eval`, no dynamic `require` of user input, no `dangerouslySetInnerHTML` with unsanitised content.
- ESLint runs in CI; the build fails on lint errors in `src/lib/compatibility` and `src/lib/compare` (the engines must stay clean).

## 12. Security checklist (Phase 9 gate)

Before any production launch, all of the following must be verified:

- [ ] RLS enabled on every table; policies tested with anon, user and admin sessions
- [ ] No service-role key in any client bundle (grep build output)
- [ ] No `.env` file committed (git history checked)
- [ ] Admin area returns 403 for non-admins and redirects logged-out users
- [ ] Rate limiting live on public write endpoints
- [ ] Error responses contain no stack traces or database detail
- [ ] Upload allow-list and size limits enforced server-side
- [ ] Audit logging verified for admin writes
- [ ] Backup plan confirmed for the Supabase plan in use
- [ ] `npm audit` clean of critical issues
