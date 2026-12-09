# TechBoto — Project Requirements

Condensed from the full project instruction (2026-12-09). This document is the working reference for what is in scope. The full instruction is the authority; where this document and the instruction disagree, the instruction wins and this document must be corrected.

## 1. Product summary

**TechBoto** is an independent technology product intelligence platform. Users discover products, compare specifications, and check compatibility with devices they already own. It is not an online store. Primary markets: United States and United Kingdom; accessible internationally.

Three central functions, stated on the homepage:

1. Discover products.
2. Compare specifications.
3. Check compatibility.

## 2. Categories (initial scope)

Five categories. The architecture must allow new categories and product types to be added without redesigning the application.

### 2.1 Photography and camera equipment — `/categories/photography`

Digital cameras, mirrorless cameras, DSLR cameras, camera lenses, camera accessories, memory cards, camera batteries, photography equipment.

### 2.2 Computer accessories and connectivity — `/categories/computer-accessories`

USB-C hubs, Thunderbolt docks, USB hubs, chargers, power banks, cables, adapters, KVM switches, networking adapters, computer connectivity accessories.

### 2.3 NAS, storage and home servers — `/categories/nas-storage`

NAS devices, network storage systems, internal HDDs, external HDDs, SATA SSDs, NVMe SSDs, NAS-specific hard drives, storage expansion units, network cards, home servers, backup systems.

### 2.4 Assistive technology — `/categories/assistive-technology`

Assistive communication devices, accessibility equipment, specialist input devices, communication software and hardware, assistive technology accessories, other relevant accessibility solutions.

### 2.5 Smart home technology — `/categories/smart-home`

Smart sensors, smart switches, smart hubs, smart controllers, smart lighting, home automation devices, smart security accessories, connectivity protocols and ecosystems.

## 3. Brand and design direction

- **Brand:** TechBoto. Original branding, layouts, components and visual identity.
- **Design reference (UX pattern only):** versus.com comparison pages. Study the pattern — head-to-head layout, biggest-differences summary, full spec tables grouped by area, per-area leaders, missing data shown as "no data" rather than guessed. Do **not** copy Versus branding, proprietary assets, text or exact layouts.
- **Colours:** navy blue (primary — buttons, navigation, important headings, selected elements), white (main background), light grey (secondary backgrounds, borders, cards), dark grey (body text). Green and red only for compatibility statuses — never used indiscriminately.
- **Feel:** modern, professional, clean, trustworthy, international, technology-focused, easy to navigate, responsive on desktop, tablet and mobile.
- **Avoid:** unnecessary gradients, excessive animations, overcrowded layouts, generic AI-generated website designs.
- **Deliverable:** a reusable design system — consistent typography, spacing, buttons, cards, navigation, tables, badges and form elements.

Design tokens are defined in [ARCHITECTURE.md](ARCHITECTURE.md).

## 4. Technology stack (fixed unless a genuine limitation is found)

- Next.js, App Router, JavaScript (not TypeScript), React, Tailwind CSS, reusable components, responsive design.
- Supabase: PostgreSQL, authentication, user accounts, Row Level Security, storage where appropriate, server-side database operations. Supabase is the source of truth for structured product and compatibility data.
- Sanity CMS: editorial content only (guides, buying advice, educational articles, category introductions, comparison methodology, help pages). No duplication of structured product data into Sanity.
- Hosting: Vercel (initial preference). Domain purchased separately via Spaceship — **no DNS or domain changes without owner approval**.

## 5. Route structure

| Route | Purpose |
| --- | --- |
| `/` | Homepage |
| `/categories` | All categories |
| `/categories/photography` | Photography and camera equipment |
| `/categories/computer-accessories` | Computer accessories and connectivity |
| `/categories/nas-storage` | NAS, storage and home servers |
| `/categories/assistive-technology` | Assistive technology |
| `/categories/smart-home` | Smart home technology |
| `/products/[slug]` | Product detail |
| `/brands/[slug]` | Brand page |
| `/compare/[slug]` | Comparison page (2+ products, same category) |
| `/compatibility/check` | Compatibility checker entry |
| `/compatibility/results/[id]` | Saved compatibility check result |
| `/guides/[slug]` | Editorial guides (Sanity) |
| `/about`, `/contact`, `/methodology` | Informational pages |
| `/privacy-policy`, `/terms`, `/cookie-policy` | Legal pages |
| `/admin/*` | Secure administration area (authenticated, role-checked) |

Route structure may be improved when justified; major changes must be documented in [ARCHITECTURE.md](ARCHITECTURE.md).

## 6. Homepage requirements

The homepage must contain:

1. Navigation header with TechBoto logo and branding.
2. Prominent product search bar.
3. Hero section explaining what TechBoto does.
4. All five main product categories.
5. Featured product comparisons.
6. Popular product comparisons.
7. Prominent compatibility-checking section.
8. Latest buying guides and educational content.
9. Clear explanation of how TechBoto works.
10. Footer with essential company and legal links.

It must communicate the three central functions (discover, compare, check compatibility) and must not look like an online store.

## 7. Product data model

Common product architecture across all five categories — not five disconnected databases. Entities: categories, product_types, brands, products, specification_definitions, product_specifications, product_sources, product_media, product_relationships, compatibility_rules, device_profiles, compatibility_checks, price_records, user_accounts, saved_comparisons, reported_data_issues.

Each product supports: name, brand, model, slug, category, product type, description, image references, technical specifications, source references, verification status, last updated date, publication status.

Category-specific specification definitions are required. Examples:

- **Camera:** sensor size, megapixels, lens mount, ISO range, video capabilities.
- **NAS device:** drive bays, supported drive types, network ports, maximum memory, supported RAID configurations.
- **USB-C dock:** host connection, supported USB standards, display output, power delivery, operating-system support.

Unrelated categories must not be forced into one generic specification structure. Full schema: [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md).

## 8. Comparison engine

- Compare products within the same category (and same product type where meaningful). Never compare unrelated specifications across incompatible product types.
- Two or more products where meaningful; side-by-side specifications; important differences identified; shared features identified; category-specific specification tables.
- Include: product images, names, brand names, key differences, specification tables, feature summaries, price-position indicators, compatibility-checking entry points.
- Comparison pages must show the basis of any scoring or ranking, and must show "no data" for unconfirmed values — never guess.

## 9. Compatibility checker (core differentiator)

- **Deterministic rules engine** using verified product specifications and explicitly defined compatibility rules. No AI chatbot. No AI model decides compatibility.
- Category-specific workflows (computer accessories, NAS/storage, photography, smart home, assistive technology). Users select their existing device from the database where possible; only necessary information is requested.
- Four result statuses: **Compatible** (green), **Conditional** (amber), **Incompatible** (red), **Unknown / Insufficient information** (neutral).
- Never treat missing information as proof of compatibility.
- Results explained feature by feature (e.g. connection type: Compatible; display output: Conditional; power delivery: Compatible; OS support: Unknown).
- Overall assessment respects mandatory requirements: a product failing a mandatory requirement must not be labelled compatible, however well it scores elsewhere.
- A weighted feature-fit score may be shown where meaningful, but never as a probability of success.

Full design: [COMPATIBILITY_ENGINE.md](COMPATIBILITY_ENGINE.md).

## 10. Price comparison

- No exact prices displayed initially. Use relative indicators only: Cheaper / More expensive / Similar price range / Price information unavailable.
- Prices (when collected) come only from approved affiliate feeds, authorised APIs or other permitted sources. Store source, currency, collection date and permissions. Never scrape restricted price data. Never invent prices.
- No affiliate links until the relevant programme and advertiser permissions are in place. Affiliate disclosure must be prominent and understandable when links are added.

## 11. Search and discovery

Search by product name, brand, model number, category, product type and relevant technical specification. Category-appropriate filters and sorting. Architecture must allow advanced filtering to be expanded later.

## 12. Administration

Secure admin dashboard (authenticated, role-based, RLS-enforced) for: adding/editing/publishing/unpublishing products; managing categories, product types, brands, specifications, compatibility rules, product images, source references; verifying product information; managing editorial references; reviewing user-reported data issues; viewing system activity. Never a public or insecure admin interface.

## 13. User features

Architecture must support: registration and login, user profiles, saved comparisons, saved device profiles, saved compatibility checks, shareable comparison links, reporting incorrect product information. Collect no unnecessary personal information. Provide privacy controls.

## 14. SEO and editorial

Unique titles and meta descriptions, canonical URLs, XML sitemap, robots.txt, structured data (Product, ItemList, BreadcrumbList, FAQPage where applicable), semantic HTML, internal linking, fast loading, accessible navigation, image alt text, original editorial content via Sanity. No hundreds of thin or repetitive pages for keyword targeting.

## 15. Monetisation (future-ready, not active)

Prepare for affiliate programmes, approved product feeds, merchant referrals and potential advertising. Do not assume affiliate approval exists. Affiliate-link support must allow merchant-specific tracking and clear disclosure.

## 16. Security and engineering standards

Supabase RLS, server-side validation, secure authentication, role-based permissions, environment-variable management, safe error handling, input sanitisation, rate limiting where appropriate, secure file uploads, logging, database migrations, backup/recovery considerations, accessibility checks, performance optimisation. Never expose Supabase secret/service-role keys in browser code or public repositories. Never commit `.env` or `.env.local`. Placeholders only in `.env.example`. Never disable security policies to make a feature work. See [SECURITY.md](SECURITY.md).

## 17. Image and data sourcing

Unsplash for generic editorial/category imagery, subject to its current licence. Exact product photographs only from sources with suitable commercial catalogue/image rights, manufacturer media resources where permitted, properly licensed providers, or our own photography. Never present AI-generated illustrations as actual product photographs. Record image source, creator, licence, attribution requirements and verification date for every image. Never use random image URLs without documenting their source. See [IMAGE_AND_DATA_SOURCES.md](IMAGE_AND_DATA_SOURCES.md).

## 18. Approval policy

**Independent:** creating project files, implementing approved features, installing appropriate dependencies, building reusable components, writing tests, fixing ordinary bugs, creating database migrations for review, improving code quality, documenting decisions.

**Owner permission required before:** creating paid subscriptions or purchasing services, spending money, upgrading hosting/database plans, destructive database operations, deleting repositories/branches/important files, changing domain DNS records, deploying to production, publishing publicly, enabling public access to private information, changing account security settings or permissions, using any data source whose licensing is unclear, significant changes to business model or technology stack, any action that could expose credentials or sensitive data.

Never request passwords or private keys in ordinary chat. Credentials are configured through environment variables or an approved secrets manager only.

## 19. Development roadmap (9 phases, in order)

| Phase | Name | Focus |
| --- | --- | --- |
| 1 | Project foundation | Repo, Next.js + Tailwind, project structure, Supabase/Sanity integration, documentation, design system |
| 2 | Database and backend | Complete relational schema, migrations, RLS, server-side operations, initial admin architecture |
| 3 | Frontend and public website | Homepage, five category pages, product detail, brand pages, search and filters, responsive design |
| 4 | Administration | Product/specification/source/image/rule management |
| 5 | Comparison engine | Product selection, side-by-side comparisons, category spec tables, meaningful differences |
| 6 | Compatibility engine | Category forms, deterministic rules, per-feature and overall assessments, edge cases |
| 7 | Sanity and editorial integration | Content schemas, guides, editorial pages, internal linking |
| 8 | User features and monetisation readiness | Accounts, saved comparisons/device profiles, affiliate-link infrastructure |
| 9 | Quality assurance and launch preparation | Workflow testing, security review, RLS review, responsive/performance/accessibility review, deployment prep, domain connection instructions |

Progress is tracked in [IMPLEMENTATION_PROGRESS.md](IMPLEMENTATION_PROGRESS.md). A feature is not complete because its interface exists — its actual functionality must be verified.
