# TechBoto — Image and Data Sources

## 1. Why this document exists

TechBoto's value is accurate, sourced information. Every image and every product fact must be traceable to a source with a known licence or permission. This document sets the rules and the audit mechanism. It is a living document: every new source type is added here before it is used.

## 2. Image sources — what is allowed

### 2.1 Product photographs (exact products)

Product photographs must come from one of these sources:

| Source | Conditions |
| --- | --- |
| Manufacturer media resources / press kits | Only where the manufacturer's terms permit use on a product comparison platform. Permission must be recorded (URL of the terms, or written permission reference). |
| Properly licensed image providers | Stock or catalogue providers whose licence explicitly covers commercial use on a comparison platform. Licence terms recorded. |
| Our own photography | Products photographed by us. No permission needed; creator recorded as TechBoto. |

**Not allowed for product photographs:** random image search results, images scraped from retailers or other websites, social media images, AI-generated images, renders or illustrations presented as photographs.

### 2.2 Generic editorial and category imagery

- **Unsplash** may be used for generic editorial and category imagery (e.g. a category hero image of a desk setup), subject to the Unsplash Licence as it stands at the time of use.
- The Unsplash Licence permits free use, including commercial use, without attribution (though attribution is given where practical). Two limits apply and must be respected:
  1. **Do not systematically compile Unsplash images into a competing product catalogue.** Unsplash images are for editorial and illustrative use on TechBoto — not for building a product image database out of Unsplash content, and not for resale or redistribution as a stock library.
  2. **Do not misrepresent people or imply endorsement.** Standard Unsplash Licence limits apply (no selling unaltered copies, no implying the photographer or subject endorses TechBoto).
- Because licences change, the licence text in force is recorded with a verification date each time an Unsplash image is added. If the Unsplash Licence changes in a way that affects our use, affected images are reviewed.
- Other generic sources (Pexels, manufacturer lifestyle imagery) follow the same rule: the licence is checked and recorded before use, not after.

### 2.3 AI-generated imagery

- AI-generated illustrations may be used only as clearly labelled illustrations (e.g. a diagram or a decorative header) — **never as product photographs** and never in a way that could make a user believe they are looking at the real product.
- Every AI-generated image has `is_ai_generated = true` in `product_media` and a caption stating it is an illustration.
- AI imagery is not a substitute for a missing product photograph. If no legitimate product photograph is available, the product page shows a neutral placeholder (no image) with the text "Product image not yet available" — never a fake photo.

### 2.4 Logos and brand marks

- Brand logos are used under nominative fair use to identify the brand, at a size appropriate for identification, and are stored as `media_type = 'logo'` with the source recorded.
- If a brand owner objects, the logo is removed promptly and the product page continues without it.

## 3. Product data sources — what is allowed

| Source | Conditions |
| --- | --- |
| Manufacturer spec sheets and official product pages | Primary source. Every spec value traces to a `product_sources` row. |
| Manufacturer manuals and press releases | Allowed; record title, URL, access date. |
| Licensed data providers | Only with a written agreement. Agreement reference recorded in `product_sources.permission_reference` or an internal record. |
| Own measurement | Allowed where we physically test a product; recorded as `own_measurement` with method notes. |

**Not allowed:** scraping restricted or terms-prohibited sources; copying spec data from competing comparison sites; inventing, estimating or interpolating specification values; using review scores or ratings as if they were specifications.

**Unconfirmed values:** if a value cannot be verified from an allowed source, the specification is left empty and displayed as "No data". A missing value never counts for or against a product in comparisons, and the compatibility engine treats it as Unknown.

## 4. Price data sources

- Only approved affiliate feeds, authorised APIs, or other permitted sources. Each `price_records` row stores `source_type`, `merchant_name`, `permission_reference` and `collected_at`.
- No scraping of restricted price data. No assumption that an affiliate relationship grants unrestricted price-data rights.
- No exact prices are displayed publicly at launch regardless of source.

## 5. The image and data audit registry

Every image is a row in `product_media` with: `source_name`, `creator`, `licence`, `attribution_required`, `attribution_text`, `verified_at`, `original_url`, `is_ai_generated`. Every product fact traces to `product_sources` (and per-value `source_id` on `product_specifications`).

Audit rules:

1. **No image is used without a registry row.** An image file with no `product_media` row is not referenced by any page.
2. **Verification date is mandatory.** `verified_at` is the date the licence was last checked. Images with no verification date are not publishable.
3. **Attribution is rendered where required.** If `attribution_required` is true, the attribution text is shown with the image. There is no "attribution later" state.
4. **Quarterly review.** Every quarter, a sample of registry rows is re-checked against the source licence. Any licence change triggers a review of all affected images.
5. **Removal is fast.** If a licence is withdrawn or a source objects, the image is unpublished from the site the same day (set the media row inactive; the file is removed from Storage in the same change).

## 6. Unsplash — practical workflow

1. Choose an image for an editorial/category purpose (never as a product photograph).
2. Record in `product_media`: source "Unsplash", creator (photographer name + Unsplash profile URL), licence "Unsplash Licence", `attribution_required` false (attribution still given as a caption credit where practical), `verified_at` = today, `original_url` = the Unsplash photo page URL.
3. Download the file once and store it in Supabase Storage. Do not hotlink Unsplash URLs in production pages (hotlinking is fragile and bypasses our audit trail).
4. If the same image is used in more than one place, it is still one registry row, referenced by each use.

No Unsplash API key is required for this workflow (direct download + documentation). If programmatic access is needed later, an API key is added through the secure credential flow and recorded here.

## 7. Open licensing questions (owner decisions)

1. **Manufacturer media permission — DECIDED 2026-12-10 by the owner:** manufacturer product photos are used on an editorial / nominative fair use basis to identify the product on a comparison page, with source, licence and terms evidence recorded in `product_media` and a `permission_reference` on each row recording the owner's decision. Any brand's photo is removed immediately if the brand objects (the §5 removal rule applies). Written permission is still sought where practical. Applied 2026-12-10 to the first data pass (80 images, `commercial_use_allowed = true`).
2. **Licensed data provider:** is there a provider we should evaluate for product data (specifications, images) under a commercial licence? This is the main alternative to slow manual curation — see ARCHITECTURE.md open question 6.
3. **Unsplash API:** not needed at launch (see §6). Revisit if editorial volume grows.
4. **Missing product photos — DECIDED 2026-12-10 by the owner:** the 9 products without a photo get images "from any source for editorial purpose". Applied 2026-12-10, so 89 of 89 products now have a photo: 4 manufacturer photos (Vispero store for both Focus Blue displays; Logitech media resources for Logi Dock; OM System US product page for OM-1 Mark II) and 5 freely licensed Wikimedia Commons photos (Canon EOS R1 and EOS R5 Mark II, CC BY-SA 4.0, Dinkun Chen; Leica SL3, CC BY-SA 4.0, ScribblingGeek; Leica SL3-S, CC BY-SA 4.0, Ferencvizi; Sony Alpha 7R V, CC BY 4.0, PantheraLeo1359531). Every image was visually verified as the correct product and model before saving; Commons photos carry attribution in `attribution_text` and the Commons file page as `licence_evidence_url`. Load via `supabase/seed/add-missing-product-images.sql` (9 media rows + 9 primary-media links, one transaction, idempotent); the category SQL files do not need re-running for these images.

## 8. Category thumbnails (added 2026-12-10)

One generic editorial photo per category, used as the thumbnail on the
homepage category links, the categories index and the category page
hero. These are not product photographs. Full provenance (file, Pexels
photo ID, source URL, description) is in
`public/images/categories/README.md`; the lookup lives in
`src/lib/categories/images.js`.

- Source: **Pexels** (pexels.com), Pexels License — free to use
  including commercially, no attribution required. Verified 2026-12-10.
  Pexels is an allowed generic editorial source under §2.2.
- Files (all 1200 px wide JPEGs in `public/images/categories/`):
  photography (Pexels 4211025, camera lens on a wooden desk);
  computer-accessories (Pexels 15372902, desk setup with monitor,
  keyboard, mouse and headphones); nas-storage (Pexels 4508751, server
  room aisle); assistive-technology (Pexels 8127977, a man in a
  wheelchair using a laptop); smart-home (Pexels 4790266, smart speaker
  in a living room).
- Files are stored in the repo and served locally; nothing is hotlinked.
- Substitution note: the brief asked for Unsplash, but unsplash.com
  could not be fetched from this environment (blocked by policy) and no
  Unsplash photo page could be verified, so the documented equivalent
  free-licence source (Pexels) was used. The owner can swap in Unsplash
  images later by replacing the file and updating the README record here.

## 9. Homepage hero banner (added 2026-12-10)

A photographic-style banner image on the homepage hero. It shows
generic technology on a bright desk — a mirrorless camera, a
laptop, wireless headphones, a smart speaker and a network storage
box — in the site's navy/white palette, so it resembles the
technology the site covers without showing any real product. It
is used as the **full-bleed hero background**, with the heading,
tagline, subtext and search bar overlaid on top of it and a white
wash (gradient, 90% on the left to 45% on the right) dimming the
image so the dark text stays readable. It is also the homepage
Open Graph image.

- File: `public/images/hero/home-banner.webp` (2048×1152, 16:9,
  288 KB), served locally; nothing is hotlinked.
- Source: **AI-generated** (Muse image generation, 2026-12-10),
  from the owner's brief: a photographic-style banner for the
  homepage, technology-related, an image rather than an
  illustration. Recorded here per §2.3: it is a decorative hero
  image only — it is **not** a product photograph, it does not
  depict any real product, and it is never presented as one. No
  product page uses AI imagery; the neutral placeholder rule for
  missing product photos (§2.3) is unchanged.
- Alt text: "Camera, laptop, headphones, smart speaker and storage
  device on a bright desk".

## 10. Slim page banners (added 2026-12-10)

One photographic-style banner per landing page, in the same style
as the homepage hero (§9) but much shorter: a slim full-width
band (224px on mobile, 256px on desktop) with the page heading and
intro overlaid, dimmed by the same white gradient wash so the dark
text stays readable. Each image reflects what its page does, so a
visitor understands the page at a glance. All five are rendered by
the shared `src/components/PageBanner.js` component.

- Files (all 2352×1008 WebP in `public/images/banners/`,
  served locally; nothing is hotlinked):
  categories (flat lay of many different tech products together —
  camera, headphones, NAS box, smart speaker — on a bright desk);
  compare (two cameras side by side); compatibility (a laptop
  cabled to a USB-C dock, with camera, smart speaker and
  headphones nearby); guides (open notebook with sketches, camera
  and laptop — a learning feel); blog (laptop, notebook, coffee
  and glasses — a reading feel).
- Source: **AI-generated** (Muse image generation, 2026-12-10),
  from the owner's brief: one banner per page, each reflecting
  the page's purpose, full width but much shorter than the
  homepage hero. Same status as §9, recorded here per §2.3: they
  are decorative header images only — they are **not** product
  photographs, they do not depict any real product, and they are
  never presented as such. They carry an empty alt and are hidden
  from assistive technology. No product page uses AI imagery.
- Pages: `/categories`, `/compare` (index only), `/compatibility`,
  `/guides`, `/blog` (listing only).

## 11. Phase 1 editorial visuals — AI-generated illustrations and diagrams (added 2026-12-10)

Ten original visuals for the seven new Phase 1 drafts (content strategy §5):
seven featured images and three in-article diagrams. All are clean,
professional, flat vector-style technology illustrations in the TechBoto
navy (#0F2D5C), white and light grey palette. All ten are **AI-generated
editorial illustrations/diagrams** (Muse image generation, 2026-12-10),
created from each article's own verified facts — ports, cables and
relationships were checked against the article text before use, and every
image was visually inspected. They are decorative and educational only:
they are **not product photographs, do not depict any real product, and
are never presented as real products**. No product page uses AI imagery;
the neutral placeholder rule for missing product photos (§2.3) is
unchanged. Local copies are kept at
`~/workspace/techboto/editorial-drafts/visuals/` (not in the repo); the
files were uploaded as Sanity image assets and attached to the drafts
(still drafts — nothing was published).

| File | Article (draft) | What it shows |
|---|---|---|
| `usb-c-docking-station-complete-guide-featured.webp` | USB-C Docking Station Complete Guide (`usb-c-docking-station-complete-guide`) | Laptop connected by one cable to a docking station with two monitors, keyboard and external drive |
| `how-to-choose-a-usb-c-docking-station-featured.webp` | How to Choose a USB-C Docking Station (`how-to-choose-a-usb-c-docking-station`) | Desk setup with a dock and a checklist motif; no readable text |
| `what-is-a-usb-c-docking-station-featured.webp` | What Is a USB-C Docking Station? (`what-is-a-usb-c-docking-station`) | Docking station with labelled ports: HDMI, DisplayPort, USB-A, USB-C, Ethernet, card reader |
| `what-is-a-usb-c-docking-station-diagram.webp` | Same post (diagram, last block of the body) | Connection diagram: laptop → one USB-C cable → dock → two monitors, external drive, wired network, charger (video via DisplayPort Alt Mode, power via USB Power Delivery, as the article states) |
| `nas-storage-complete-guide-featured.webp` | NAS Storage Complete Guide (`nas-storage-complete-guide`) | NAS box on a home network with laptop, phone and TV connected |
| `how-to-choose-a-nas-hard-drive-featured.webp` | How to Choose a NAS Hard Drive (`how-to-choose-a-nas-hard-drive`) | NAS-rated hard drives and drive bays, with a checklist motif |
| `what-is-nas-featured.webp` | What Is NAS? (`what-is-nas`) | NAS device connected to a laptop, phone and TV over a home network |
| `what-is-nas-diagram.webp` | Same post (diagram, last block of the body) | Architecture diagram: home router → NAS box with drive bays → laptop, phone, TV (NAS sits on the home network, devices reach it over the network, as the article states) |
| `hdd-vs-ssd-for-nas-featured.webp` | HDD vs SSD for NAS (`hdd-vs-ssd-for-nas`) | A hard disk drive and a solid-state drive side by side |
| `hdd-vs-ssd-for-nas-diagram.webp` | Same post (diagram, last block of the body) | HDD cut open showing spinning platters and a read/write head vs SSD showing flash chips and no moving parts (the real differences from the article: moving parts, speed, capacity per cost, noise, endurance — no invented figures) |

- All images are 2048×1152 WebP (16:9). Each featured image is set as the
  draft's `featuredImage` with descriptive alt text; each diagram is an
  inline image block at the end of the draft's body, with alt text that the
  frontend renders as the figure caption and that states it is an
  illustration.
- Sanity asset IDs (short form): `26e4154b…` (dock complete guide),
  `99921078…` (how to choose a dock), `c1b4c99e…` / `6bb6ffc9…`
  (what is a dock, featured / diagram), `6d30178f…` (NAS complete guide),
  `daf8f160…` (NAS hard drive guide), `e988db4a…` / `f7569309…` (what is
  NAS, featured / diagram), `a67042b4…` / `bb41ee35…` (HDD vs SSD,
  featured / diagram). Full IDs are in `/tmp/visual-assets.json` and
  `/tmp/visual-attach.json`.

## 12. About and Contact page illustrations (added 2026-12-11)

Three original AI-generated illustrations for the About and Contact
pages, in the same flat vector style and navy (#0F2D5C), white and
light grey palette as the Phase 1 editorial visuals (§11). All are
**AI-generated** (Muse image generation, 2026-12-11) and were
visually inspected: no readable text, no real product depicted, no
logos. They are decorative supporting illustrations only — they are
**not product photographs, do not depict any real product, and are
never presented as real products**. No product page uses AI imagery;
the neutral placeholder rule for missing product photos (§2.3) is
unchanged. No policy page (Privacy, Terms, or the five policy
documents) carries a decorative image — readability first.

| File | Page | What it shows |
|---|---|---|
| `public/images/about/discovery-research.webp` (2048×1152, 288 KB) | `/about` | Laptop showing a product comparison table with a magnifying glass, beside a camera, headphones and a storage device |
| `public/images/about/compatibility-concept.webp` (2048×1152, 231 KB) | `/about` | Laptop cabled to a docking station with two monitors and a green checkmark showing the connection works |
| `public/images/contact/contact-illustration.webp` (2048×1152, 97 KB) | `/contact` | Open envelope with a letter, chat bubbles and a telephone handset |

Alt text: as written in the page markup — each describes the
illustration. All three are served locally; nothing is hotlinked.

## 13. TechBoto logo and favicon set (added 2026-12-11)

One consistent mark everywhere, chosen by the owner: a bold white
"T" on a navy tile, whose crossbar sweeps down at the right end
into a green check tick (the Compatible status colour). The mark
is **hand-drawn SVG paths** — no text elements, no AI-generated
raster image, no external asset. Colours only: navy `#0F2D5C`,
white `#FFFFFF`, Compatible green `#15803D` (from
`tailwind.config.mjs`). The single source is
`src/app/icon.svg` (64×64 viewBox, navy rounded square rx=12);
the reusable React component is `src/components/LogoMark.js`.

- Header (`src/components/layout/Header.js`): mark + "TechBoto"
  wordmark. Footer brand block: same. Admin header
  (`src/app/admin/layout.js`): mark + "TechBoto Admin". Auth
  pages (`/auth/login`, `/auth/forgot-password`,
  `/auth/reset-password`): mark beside the heading. The old
  white "TB" badge and the plain-T favicon are gone — no
  "TB" badge remains anywhere in the UI.
- Favicon: `src/app/favicon.ico`, multi-size (16/32/48),
  regenerated from the new SVG. `src/app/icon.svg` is the
  favicon source (served at `/icon.svg`).
- Apple touch icon: `src/app/apple-icon.png`, 180×180, solid
  navy background (no transparency).
- Manifest: `src/app/manifest.js` (first manifest — none existed
  before), icons `public/icons/icon-192.png` and
  `public/icons/icon-512.png`.
- OG link-preview image: `public/images/og-default.png`
  (1200×630), mark + "TechBoto" wordmark + tagline "Discover.
  Compare. Check Compatibility." on navy. Wired as the default
  `openGraph.images` in `src/app/layout.js`; pages with their own
  OG image (homepage hero banner, article/product images) keep
  theirs — the default is inherited only where a page sets no
  image.
- Raster assets are rendered from the SVG by
  `scripts/render-logo-assets.mjs` (Playwright/Chromium); the
  favicon ICO is built from the 16/32/48 PNGs. Re-run the script
  after any change to `icon.svg`.
- The check tick was verified legible at 16 px (zoomed screenshot
  in `~/workspace/techboto/design-check/logo-favicon-2026-12-11/`).

## 14. Smart-home subcategory images and brand logos (plan, 2026-12-21)

Audit and lawful plan: `docs/smart-home/MEDIA_AND_LOGO_PLAN_2026-12-21.md`;
data/config: `src/lib/smart-home-media.js` (not wired into any page);
review-only SQL: migration `0020_smart_home_media_assignment.sql` and
`supabase/seed/smart-home-media-review.sql`. Nothing was downloaded,
applied or deployed in that pass.

- Subcategories are `product_types`; until 0018 there is nowhere to
  assign a subcategory image. One Unsplash candidate per subcategory is
  recorded as `candidate_unverified` / not publishable: unsplash.com
  remains policy-blocked from this environment (§8), so free-vs-
  Unsplash+ status, photographer and photo page must be verified on
  Unsplash itself, with a full-size check for legible logos, recognisable
  people, artwork and screen UI (the Unsplash License does not cover
  those). Download from Unsplash only, serve locally, credit the
  photographer in the caption. Generic photos are never product photos.
- `smart-sensor` and `smart-appliance` use the generated illustrative
  fallback (flat illustration, no text/logos/faces/identifiable product,
  `is_ai_generated = true`, caption "Illustration — not a product
  photo."). Same option for thermostat/controller if a photo fails the
  rights check.
- Brand logos (39 Wave 1 + Tier 1 brands): none acquired. Official
  press/media/trademark resources only, exact source + terms recorded,
  nominative identification only (§2.4), parent-vs-product-line mark
  confirmed first. Where terms forbid or are unclear, keep the current
  initial-letter tile / plain text name. Never image search, Wikipedia,
  retailer, favicon scrape, or a generated/redrawn logo.
- Unverified media must never be inserted into `product_media`: the
  0009 RLS policy makes media for active brands/categories publicly
  readable regardless of licence status.
