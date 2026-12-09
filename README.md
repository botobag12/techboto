# TechBoto

**Independent Technology Product Discovery, Comparison and Compatibility Platform.**

TechBoto helps people discover technology products, compare specifications side by side, and check whether a product is compatible with the devices they already own. It is an independent product intelligence platform — not an online store.

Primary markets: United States and United Kingdom, accessible internationally.

## What TechBoto does

- **Discover** — search and browse products across five categories: photography and camera equipment, computer accessories and connectivity, NAS / storage / home servers, assistive technology, and smart home technology.
- **Compare** — side-by-side specification comparisons within a category, with meaningful differences highlighted and shared features identified.
- **Check compatibility** — a deterministic, rules-based compatibility engine that tests a product against a user's existing device and explains the result feature by feature. No AI model decides compatibility.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend / application | Next.js (App Router), React, JavaScript (not TypeScript), Tailwind CSS |
| Database, auth, storage | Supabase (PostgreSQL, Auth, Row Level Security) |
| Editorial content | Sanity CMS (guides, buying advice, methodology, help pages) |
| Hosting | Vercel |
| Version control | GitHub |

**Data ownership:** Supabase is the single source of truth for structured product and compatibility data. Sanity manages editorial content only. Structured product data is never duplicated into Sanity.

## Repository layout

```
techboto/
├── src/
│   ├── app/            # Next.js App Router pages and API routes
│   ├── components/     # Reusable UI components
│   ├── lib/            # Supabase, Sanity, compare and compatibility logic
│   └── sanity/         # Sanity schemas and configuration
├── supabase/
│   ├── migrations/     # Database migrations (reviewed before applying)
│   └── seed/           # Seed data (schema examples only — no invented products)
├── public/             # Static assets
├── .env.example        # Environment variable placeholders (no real values)
├── README.md
├── PROJECT_REQUIREMENTS.md
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── SECURITY.md
├── API_DOCUMENTATION.md
├── COMPATIBILITY_ENGINE.md
├── IMAGE_AND_DATA_SOURCES.md
├── IMPLEMENTATION_PROGRESS.md
└── DEPLOYMENT.md
```

Full architecture: see [ARCHITECTURE.md](ARCHITECTURE.md).
Full database schema: see [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md).
Compatibility engine design: see [COMPATIBILITY_ENGINE.md](COMPATIBILITY_ENGINE.md).

## Branch workflow

- `main` — stable, production-ready code only. Never commit directly to `main`.
- `develop` — integration branch. Feature work merges here first.
- `feature/<short-name>` — individual features and fixes, branched from `develop`.

Rules:

- Meaningful commit messages, one logical change per commit.
- No force-pushes to `main` or `develop`.
- No production deployment without the owner's approval.
- No destructive database operation without the owner's approval.

## Local setup (after credentials are configured)

```bash
git clone https://github.com/botobag12/techboto.git
cd techboto
npm install
cp .env.example .env.local
# Fill in .env.local with the values from the secure credential store.
# Never commit .env.local and never paste real keys into chat.
npm run dev
```

Required environment variables are listed in `.env.example` with placeholder values only. Real values live in the secure credential store and in Vercel project settings — never in this repository.

## Project documents

| Document | Contents |
| --- | --- |
| `PROJECT_REQUIREMENTS.md` | Condensed requirements, categories, routes, phase plan |
| `ARCHITECTURE.md` | System architecture, folder structure, key decisions |
| `DATABASE_SCHEMA.md` | Complete relational schema and RLS approach |
| `COMPATIBILITY_ENGINE.md` | Deterministic compatibility rules engine |
| `SECURITY.md` | Security standards and rules |
| `API_DOCUMENTATION.md` | Planned server-side API routes |
| `IMAGE_AND_DATA_SOURCES.md` | Image and data licensing and audit rules |
| `IMPLEMENTATION_PROGRESS.md` | Phase-by-phase progress log |
| `DEPLOYMENT.md` | Vercel deployment preparation |

## Status

**Phase 0 complete** — repository created 2026-12-09. Architecture proposal drafted and awaiting owner approval before any application code is written. See [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md).

## Approval policy (summary)

Independent work: project files, approved features, dependencies, reusable components, tests, ordinary bug fixes, migrations for review, documentation.

Owner approval required before: spending money, paid subscriptions, destructive database operations, deleting repositories/branches/files, DNS changes, production deploys, publishing publicly, exposing private information, using data sources with unclear licensing.

## Licence

Proprietary. All rights reserved. Product data is sourced from manufacturers and licensed providers only — see [IMAGE_AND_DATA_SOURCES.md](IMAGE_AND_DATA_SOURCES.md).
