# Assistive Technology — seed data report (2026-12-10)

Research and files by the assistive-technology worker. All data is from
official manufacturer websites, spec sheets, manuals or press releases only.
Nothing was written to the database; JSON + image files only.

## Products completed — 16 of 16 (2 per company, 8 companies)

| Brand | Product | Type | Manufacturer list price (USD) | Image |
|---|---|---|---|---|
| Tobii Dynavox | TD I-13 | assistive-communication-device | — (none published) | `tobii-dynavox-td-i-13.jpg` |
| Tobii Dynavox | TD I-16 | assistive-communication-device | — (none published) | `tobii-dynavox-td-i-16.jpg` |
| PRC-Saltillo | Accent 1400 | assistive-communication-device | — (none published) | `prc-saltillo-accent-1400.png` |
| PRC-Saltillo | NovaChat 10 | assistive-communication-device | — (see note) | `prc-saltillo-novachat-10.png` |
| AbleNet | Jelly Bean (10033400) | specialist-input-device | $75.00 | `ablenet-jelly-bean.webp` |
| AbleNet | Big Red (10033500) | specialist-input-device | $75.00 | `ablenet-big-red.jpg` |
| Microsoft | Adaptive Mouse | specialist-input-device | $69.99 | `microsoft-adaptive-mouse.jpg` |
| Microsoft | Adaptive Hub | specialist-input-device | $99.99 | `microsoft-adaptive-hub.jpg` |
| Logitech | Adaptive Gaming Kit for Xbox | specialist-input-device | $99.99 | `logitech-adaptive-gaming-kit-xbox.png` |
| Logitech | Adaptive Gaming Kit for Access Controller | specialist-input-device | $79.99 | `logitech-adaptive-gaming-kit-access-controller.png` |
| OrCam | MyEye 3 Pro | specialist-input-device | $4,250.00 | `orcam-myeye-3-pro.webp` |
| OrCam | Read 3 | specialist-input-device | $2,790.00 | `orcam-read-3.webp` |
| HumanWare | Brailliant BI 40X | specialist-input-device | $3,759.00 | `humanware-brailliant-bi-40x.jpg` |
| HumanWare | BrailleNote evolve 32 | specialist-input-device | $6,199.00 | `humanware-braillenote-evolve-32.png` |
| Freedom Scientific | Focus 40 Blue 6th Generation | specialist-input-device | $3,495.00 | — none (see below) |
| Freedom Scientific | Focus 14 Blue 5th Generation | specialist-input-device | $1,622.25 | — none (see below) |

Files: `supabase/seed/products/assistive-technology/<brand-slug>/<product-slug>.json`
(16 files). Images: `supabase/seed/product-images/<product-slug>.<ext>`
(14 files, all visually verified to show the correct product; largest is
`orcam-read-3.webp` at 611 KB — no image is over 1 MB).
All 16 JSON files were validated: they parse, use only real category/type
slugs and spec keys from `reference.json`, enum values match the allowed
lists exactly, every spec value carries its own official source, and every
media filename matches a downloaded file.

## Products considered but not used

- **Tobii Dynavox classic I-13 / I-16** — the original models had a Global
  End of Sale notice dated 2023-05-04 and were replaced by the updated
  TD I-Series. The current TD I-13 / TD I-16 were used instead.
- **AbleNet "Jelly Bean Twist"** — a third-party listing called the Jelly
  Bean Twist discontinued, but AbleNet's own store currently sells
  "Jelly Bean" (model 10033400); that current product was used.
- **OrCam Read 5** — newer and sold at $2,790, but Read 3 is still sold on
  orcam.com, so Read 3 was kept as the second OrCam product.
- **HumanWare BrailleNote Touch Plus (special edition)** — superseded by
  BrailleNote evolve (HumanWare runs a trade-in programme toward evolve);
  the current flagship evolve 32 was used.
- **Freedom Scientific Focus 40 Blue 5th Generation** — still sold
  ($3,748.50), but the 6th Generation is the current 40-cell flagship, so
  the 6th Generation was used; the 5th Generation remains the pick for the
  14-cell line (Focus 14 Blue 5th Generation).

## Brands whose image terms are unclear — all 8

`commercial_use_allowed` is `null` (unknown) for **every** image. No brand's
terms page clearly permits use of its product photos on a product
comparison platform; most reserve all rights or limit use to personal /
non-commercial purposes. The terms page checked for each brand is recorded
as `licence_evidence_url` in its media blocks:

- Tobii Dynavox — https://us.tobiidynavox.com/pages/terms-of-use
  (returns 403 to curl; the page exists and was read via text fetch)
- PRC-Saltillo — https://prc-saltillo.com/terms-of-use
- AbleNet — https://www.ablenetinc.com/terms-of-use
- Microsoft — https://www.microsoft.com/en-us/legal/terms-of-use
- Logitech — https://www.logitech.com/tos/terms.html
  (Logitech's Terms of Use state all website content is owned/controlled
  by Logitech; no comparison-platform permission)
- OrCam — https://www.orcam.com/en-us/terms-of-use
- HumanWare — https://www.humanware.com/en-usa/home/Terms_of_use
  (website materials are HumanWare's IP; no comparison-platform permission)
- Freedom Scientific / Vispero — no media, so no licence recorded
  (https://www.freedomscientific.com/terms-of-use returned 403 to curl)

Per the seed rules, a `null` image is not set as the product's primary
image — these products will show the placeholder until a licence is
confirmed. **Decision needed:** whether to seek permission from any of
these manufacturers, or to accept placeholder images for the category.

## Images — problems and caveats

- **Freedom Scientific (both products): `media` is null.** The official
  store (shop.vispero.com, Shopify) returns 403 to curl and its product
  pages expose no image URLs to the text fetcher (collection and product
  pages return text only, no image list). The Freedom Scientific support
  site has only a header banner image, not a product photo. No legitimate
  product photo could be obtained from an official source, so no image was
  used rather than using a retailer or distributor photo.
- **PRC-Saltillo (both products): time-limited signed URLs.** The welcome
  images come from PRC's documentation CDN (cdn.document360.io) behind
  signed URLs that expire 2026-12-10T07:56:57Z. The files were downloaded
  while valid and are stored in the repo, but the `original_url` recorded
  in the JSON will no longer be fetchable after that time. If the seed
  loader re-fetches `original_url`, PRC images will fail.
- **Tobii Dynavox (both products): one shared image.** The TD I-Series
  product page has a single hero image showing both the TD I-13 and TD
  I-16 side by side. The same file is stored twice
  (`tobii-dynavox-td-i-13.jpg`, `tobii-dynavox-td-i-16.jpg`).
- **OrCam MyEye 3 Pro:** the image used is OrCam's generic MyEye product
  shot (`2020_10_orcam-my-eye.webp`, 500×300, 5 KB) — no distinct MyEye 3
  Pro studio shot was identified on orcam.com. A lifestyle photo of a man
  wearing the device in a supermarket was rejected as a primary image.
  A Red Herring award badge found on the Read 3 page was rejected (not a
  product photo).
- **AbleNet Jelly Bean:** the downloaded file is WebP content served from
  the BigCommerce CDN, so it is stored as `.webp`, not `.jpg`.

## Prices omitted (no manufacturer list price recorded)

- **Tobii Dynavox TD I-13 / TD I-16:** no list price is published on
  tobiidynavox.com (devices are sold through dealers/assessment). No
  `price` object.
- **PRC-Saltillo Accent 1400:** no list price found; the PRC store page
  was blocked by a cookie-consent wall in the text fetcher and returned
  only a shell to curl. No `price` object.
- **PRC-Saltillo NovaChat 10:** the only manufacturer-published figure
  found is **$6,095 in a 2024 PRC brochure PDF** (prentke-romich.de).
  It was deliberately **not** recorded — a 2024 brochure figure is too
  stale to present as a current list price. Re-check the PRC store for a
  current price before publishing.

Other price notes: OrCam MyEye 3 Pro is listed at $4,250 with $4,490
struck through; OrCam Read 3 is "starting from $2,790".

## Spec definitions that could not be filled, and why

General: no `release_date` is recorded for any product — no exact release
date was verified from an official source for any of the 16. Battery-life
ranges are recorded as the lower bound with the full range in `display`
(e.g. Accent 1400: 13, "13–15 hours; 10–12 hours with eye tracking").

- **Tobii Dynavox (both):** `connection_type` is recorded as `USB-C`
  (the device also has 2× USB 3.0 and a 3.5 mm jack; the enum is
  single-valued, so USB-C was chosen and the full port list is in
  `display`).
- **PRC-Saltillo Accent 1400:** `connection_type` left out — no official
  PRC source in the documentation read states the USB ports (the docs
  mention a USB flash drive only as a component). `mounting_options` left
  out — no mounting options are published in the official docs.
  `eye_tracking` is `true` (Look module); `switch_access` is `true`
  (docs: "a variety of available switch accessories").
- **PRC-Saltillo NovaChat 10:** `eye_tracking` left out — eye tracking is
  not stated for this model (the docs' generic "eye tracking system"
  boilerplate is shared across PRC documents and is not product-specific).
  `mounting_options` left out — none published.
- **AbleNet Jelly Bean / Big Red:** `weight_g` left out — no weight is
  published in official AbleNet sources. `battery_life_hours` left out —
  both are wired switches with no battery. `os_support` left out — a
  switch needs a separate switch interface for computer access; no OS
  list is published. `mounting_options` left out — AbleNet sells mounting
  accessories, but the specific plate names could not be verified on the
  official product pages (their spec tables are JavaScript-loaded and do
  not appear in the text fetch). `output_methods` left out — a switch has
  no output method (auditory click / tactile feedback is feedback, not
  output). `eye_tracking` is `false` (wired mechanical switches).
- **Microsoft Adaptive Mouse:** `battery_life_hours` left out — only the
  579 mAh capacity is published, no hours. `switch_access` left out —
  not applicable to a mouse. `mounting_options` left out — none published
  (Tail/Thumb Support is a separate accessory).
- **Microsoft Adaptive Hub:** `battery_life_hours` left out — same reason
  (579 mAh, no hours). `mounting_options` left out — the page says only
  that the design is "easy to mount", with no named mounting option.
  `eye_tracking` is `false`.
- **Logitech Adaptive Gaming Kit (both):** `connection_type` left out —
  the kits plug into the base controller (Xbox Adaptive Controller /
  PlayStation Access controller) rather than the host, and no official
  Logitech text stating a 3.5 mm connection for the kits themselves was
  verified. `os_support` left out — Xbox / PlayStation 5 are platforms,
  not operating systems. `weight_g` and `battery_life_hours` left out —
  not published. `output_methods` left out — the kits are input-only.
  `eye_tracking` is `false`.
- **OrCam MyEye 3 Pro / Read 3:** `os_support` left out — both are
  standalone wearables with no host OS. `switch_access` left out — not
  applicable. `eye_tracking` is `false` (the cameras look outward at the
  world; they do not track the user's eyes). MyEye 3 Pro
  `mounting_options` left out — the glasses-frame attachment is not
  described as a mounting option in the official spec list.
  Read 3 `connection_type` is recorded as `Bluetooth` (the device also
  has Wi-Fi; the enum is single-valued, so Bluetooth was chosen and
  Wi-Fi is noted in `display`).
- **HumanWare Brailliant BI 40X:** `switch_access` and `mounting_options`
  left out — not applicable / not published. `eye_tracking` is `false`.
  `os_support` is recorded as Windows / iOS / macOS, inferred from the
  officially listed screen readers (JAWS, NVDA, SuperNova on Windows;
  VoiceOver on iOS and macOS) — see the source note in the JSON.
- **HumanWare BrailleNote evolve 32:** `connection_type` is recorded as
  `Bluetooth` (the device also has Wi-Fi 6 and USB-C Thunderbolt; the
  enum is single-valued, so Bluetooth was chosen and the others are in
  `display`). `switch_access` and `mounting_options` left out — not
  applicable / not published. `eye_tracking` is `false`.
- **Freedom Scientific Focus 40 / Focus 14:** `switch_access` and
  `mounting_options` left out — not applicable / not published.
  `eye_tracking` is `false`. Focus 14 battery (20 h) comes from the
  official 5th-generation user's guide, not the store page (the store
  page lists no battery figure). A candidate `release_date` of
  2017-12-15 for the 5th generation (from a Freedom Scientific press
  release) was **not** verified in this pass and was left out.

## Discrepancies and things to re-check

- **Logitech Adaptive Gaming Kit for Xbox:** the product page shows
  "Sold Out Temporarily" but its JSON-LD structured data says InStock.
  The product is still listed (not discontinued), so it was included;
  availability should be re-checked before launch.
- **PRC-Saltillo image URLs** expire the same day (see above).
- **All prices** are manufacturer list prices as published on
  2026-12-10; re-check before publishing, as assistive-technology
  pricing changes and several products are sold through dealers.
- **Freedom Scientific media** needs a follow-up: either a direct
  request to Vispero for product photos, or a live-browser capture from
  shop.vispero.com (curl is blocked there).
