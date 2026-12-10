# NAS / Storage & Home Servers — Seed Report

Date: 2026-12-10
Scope: 2 currently-selling flagship NAS devices per company, 8 companies = **16 products**, all product type `nas-device`.
All research from the manufacturer's own website / spec sheet / datasheet / press release only. No database writes, migrations, dashboard changes or code edits — JSON + image files only.

## Products done (16/16)

| Brand | Product | JSON | Image | Price recorded |
|---|---|---|---|---|
| Synology | DiskStation DS925+ | `synology/synology-ds925-plus.json` | `synology-ds925-plus.png` | none |
| Synology | DiskStation DS1525+ | `synology/synology-ds1525-plus.json` | `synology-ds1525-plus.png` | none |
| QNAP | TS-664 | `qnap/qnap-ts-664.json` | `qnap-ts-664.png` | none |
| QNAP | TS-464 | `qnap/qnap-ts-464.json` | `qnap-ts-464.png` | none |
| TerraMaster | F4-424 Pro | `terramaster/terramaster-f4-424-pro.json` | `terramaster-f4-424-pro.jpg` | $773.99 USD |
| TerraMaster | F6-424 | `terramaster/terramaster-f6-424.json` | `terramaster-f6-424.jpg` | $699.99 USD |
| ASUSTOR | Lockerstor 4 Gen2+ (AS6704T v2) | `asustor/asustor-as6704t-v2.json` | `asustor-as6704t-v2.png` | $619.99 USD (MSRP, launch press release) |
| ASUSTOR | Lockerstor 6 Gen3 (AS6806T) | `asustor/asustor-as6806t.json` | `asustor-as6806t.png` | $1,499 USD (MSRP, launch press release) |
| UGREEN | NASync DXP8800 Plus | `ugreen/ugreen-dxp8800-plus.json` | `ugreen-dxp8800-plus.png` | €1,049.99 EUR (EU store sale; list €1,509.99) |
| UGREEN | NASync DXP4800 Plus | `ugreen/ugreen-dxp4800-plus.json` | `ugreen-dxp4800-plus.png` | €599.99 EUR (EU store sale; list €729.99) |
| Buffalo | TeraStation 5420DN | `buffalo/buffalo-ts5420dn.json` | `buffalo-ts5420dn.jpg` | none |
| Buffalo | TeraStation 5820DN | `buffalo/buffalo-ts5820dn.json` | `buffalo-ts5820dn.jpg` | none |
| TrueNAS (iXsystems) | TrueNAS Mini X+ | `truenas/truenas-mini-x-plus.json` | `truenas-mini-x-plus.jpg` | none |
| TrueNAS (iXsystems) | TrueNAS Mini R | `truenas/truenas-mini-r.json` | `truenas-mini-r.png` | none |
| ZimaCube (IceWhale) | ZimaCube 2 | `zimacube/zimacube-2-standard.json` | `zimacube-2-standard.jpg` | $799 USD |
| ZimaCube (IceWhale) | ZimaCube 2 Pro | `zimacube/zimacube-2-pro.json` | `zimacube-2-pro.jpg` | $1,299 USD |

Brand slugs used: `synology`, `qnap`, `terramaster`, `asustor`, `ugreen`, `buffalo`, `truenas`, `zimacube`.
Brand-name decisions: the company listed as "iXsystems (TrueNAS)" in `companies.md` is seeded as brand **TrueNAS** (slug `truenas`) — that is the name on the products and the site; iXsystems is named in the brand description. The company listed as "ZimaCube (IceWhale)" is seeded as brand **ZimaCube** (slug `zimacube`); IceWhale Technology is named in the brand description.

Validation (2026-12-10): all 16 JSONs parse; every spec key matches a real `nas-device` definition in `reference.json`; every `drive_interface` enum value is in the allowed list; every spec value matches its definition's data type; every spec has a source URL + `accessed_at` 2026-12-10; every `media.filename` exists in `supabase/seed/product-images/`; every image was visually verified before use. 0 errors.

## Products skipped / substituted

- **TerraMaster F6-424 Max — skipped, replaced by F6-424.** B&H lists the Max as "Discontinued" and TerraMaster's own US store shows it "Sold out" ($999.99). The standard F6-424 was seeded instead.
- **ASUSTOR Lockerstor 4 Gen2 (AS6704T, original) — skipped, replaced by AS6704T v2 (Gen2+).** The original was superseded by the v2 (dual 5GbE, launched 2025-11-25); Adorama lists the original as no longer available. The flagship Gen3 AS6806T was seeded as the second product instead of the Gen2 AS6706T.
- **First-generation ZimaCube / ZimaCube Pro (Intel N100 / i5-1235U, DDR4) — skipped, replaced by ZimaCube 2 / ZimaCube 2 Pro.** The ZimaCube 2 (launched 2026-03-31) replaced the N100-based unit; the original is no longer the current product. Note the ZimaCube 2 Pro keeps the same i5-1235U CPU as the original Pro.
- **TrueNAS Mini X, Mini XL+ — not seeded.** The Mini X (4-core, 1GbE only) and Mini XL+ are older/lower-tier models; the Mini X+ and Mini R are the current flagships.
- **ZimaCube 2 Creator Pack — not seeded.** It is a Pro with a pre-installed GPU (RTX Pro 2000), 64 GB RAM and 1 TB SSD, not a distinct NAS model; the two seeded models cover the line.

## Image terms — all brands

**Every brand's terms restrict commercial reuse, so every product has `commercial_use_allowed: null`.** No brand clearly permits use of its product photos on a comparison platform. Do not flip any of these to `true` without written permission from the manufacturer.

- **Synology** — Website Terms of Use: site materials for "your own personal, non-commercial informational purposes" only; any other use without prior written permission strictly prohibited. Evidence: `https://www.synology.com/en-ph/company/legal/terms_conditions`.
- **QNAP** — Website Terms of Use: no altering/adapting/reproducing/publishing any content for commercial purposes without QNAP's prior licence. Evidence: `https://qnap.com/en-us/legal/qnap-website-terms-of-use`.
- **TerraMaster** — Terms and Conditions: content licensed for personal, non-commercial use only. Evidence: `https://www.terra-master.com/pages/clause`.
- **ASUSTOR** — Terms of Use: all site content protected by copyright; unauthorised copying/distribution/public display strictly prohibited. Evidence: `https://www.asustor.com/terms_of_use`.
- **UGREEN** — Terms of Service: limited personal, non-commercial licence; no reproduction, distribution, derivative works or scraping. Evidence: `https://ai.ugreen.com/policies/terms-of-service`.
- **Buffalo** — **unclear (no content-reuse terms found).** The legal page `https://buffaloamericas.com/about/legal` contains patent notices, a privacy notice and export controls, but no terms of use stating what may be done with site content. Recorded as "no content-reuse terms stated", `commercial_use_allowed: null`. This is the one brand where the terms are genuinely unclear rather than explicitly restrictive.
- **TrueNAS / iXsystems** — Terms of Use: site for personal, non-commercial use only; no reproduction, distribution, modification, public display or republication. Evidence: `https://www.truenas.com/terms/`.
- **ZimaCube / ZimaSpace** — Store Terms of Service: no reproduction, duplication, copying, sale or exploitation of any portion of the site/service without express written permission. Evidence: `https://shop.zimaspace.com/policies/terms-of-service`.

## Spec definitions not filled (and why)

- **`noise_level_db` — omitted for 7 of 16 products.** QNAP (both): spec sheet cites an ISO 7779 test environment but publishes no dB value. Buffalo (both): no noise figure published. TrueNAS Mini X+: described only as "whisper-quiet"; no single dB value (the launch blog quotes drive idle noise of 20–21 dBA, which is the hard drives, not the unit). UGREEN (both): only a 29–34 dB quiet-mode range is published, no single value. ZimaCube 2 (both): no figure published ("acoustic engineering keeps fan noise low"). Filled for: Synology (20.5 / 22.6 dB), TerraMaster (21.0 / 22.0 dB(A)), ASUSTOR (17.6 / 18.1 dB, HDD idle), TrueNAS Mini R (45 dB idle / 52 dB peak).
- **`max_raw_capacity_tb` — omitted for both QNAP products.** QNAP publishes no raw-capacity figure; the TS-664 page states 120 TB in RAID 5 with 6× 24 TB drives, which is usable RAID-5 capacity, not raw. Filled for all other products where the manufacturer states a figure directly.
- **`release_date` — omitted for TerraMaster (both), Buffalo (both).** TerraMaster F4-424 Pro launched ~Jan 2024 (press release exists but no exact date was verified). Buffalo TS5020 series was announced Dec 2022 (transition announcement) with no exact day verified. Filled where an official press release/announcement carries an exact date: Synology DS925+ 2025-04-23, DS1525+ 2025-06-25, ASUSTOR AS6704T v2 2025-11-25, AS6806T 2024-10-08, TrueNAS Mini X+ 2020-09-17, Mini R 2023-02-22, ZimaCube 2 / 2 Pro 2026-03-31.

## Caveats and judgement calls (read before importing)

### Synology
- DS1525+ capacity (100 TB across 5 bays / 300 TB with two DX525) is from the launch press release and is calculated using **20 TB drives**. The later DS1525neo+ variant quotes 120/360 TB using 24 TB drives — not used.
- DS925+ capacity (96 TB) is from official product-page copy as quoted verbatim by reseller mirrors; the crawled product page itself only showed the expansion figure (216 TB with DX525, using 24 TB drives). The 96 TB figure is the 4-bay figure without expansion.
- No list price: Synology publishes no list price on its own site.

### QNAP
- Specs are for the current TS-*-8G variant in force since 2024/01.
- QNAP's own store page shows a $0.00 placeholder price — recorded as no price, not $0.
- `pcie_slots` 1 for both (optional 10GbE card slot).

### TerraMaster
- **B&H discontinued flags**: B&H flags the F4-424 Pro "Discontinued" too, but TerraMaster's own store sells it (in stock) and it is still listed as a current product — B&H's flag appears to be its own stocking decision. The F6-424 is "Sold out" on TerraMaster's own US store ($699.99) but still sold by retailers and listed as a current product; the same is true of the T9-450 ($1,199.99) — the TerraMaster US store appears broadly out of stock. A successor series exists (F4-425 Pro, launched with dual 5GbE and 3× M.2, from $699.99) but its page is a landing page with ambiguous CPU (two variants) and no RAID list, so the 424 series was kept.
- **F4-424 Pro price discrepancy**: the product page body shows $773.99 (10% off $859.99) while the page's OG metadata says $759.99. Third-party reporting (2026-11-15) shows a 16 GB variant at $759.99 and the 32 GB variant at $773.99 (was $859.99); the spec table matches the 32 GB variant, so $773.99 was recorded with the variant noted.
- **Image sourcing difficulty**: the main TerraMaster site is behind Cloudflare bot protection for curl (HTML pages return 403; the `download2.terra-master.com` file host also returns 403 and was **not** retried after the block). Product images were obtained from TerraMaster's official Shopify CDN (`www.terra-master.com/cdn/shop/files/`) via image search, filtered to official product-page URLs only.
- F4-424 Pro USB connector types (1× USB-C + 1× USB-A, both 10 Gbps) are not in the official spec table; they come from the rear-panel listing corroborated by B&H. The spec table only says "USB3.2 Host Port 2 (10 Gbps)".

### ASUSTOR
- Neither datasheet PDF lists noise or raw capacity in its extracted text; those values came from the online spec pages (same official source).
- `pcie_slots` 1 for both: the optional 10GbE card slot, which requires removing the M.2 daughterboard.
- Prices are MSRPs from the official launch press releases, not store prices.

### UGREEN
- **Prices are EUR** (EU store sale prices). The US store (ai.ugreen.com) is Cloudflare-blocked for curl (403); search results show US prices of $1,207.99 / $1,509.99 for the DXP8800 Plus, but these were not directly verified on the store page, so EUR was recorded.
- **Capacity figures count M.2 slots**: UGREEN's published maxima (272 TB for DXP8800 Plus, 144 TB for DXP4800 Plus) are 8×/4× 32 TB SATA **plus** 2× 8 TB M.2 — unlike other brands' SATA-only figures. The display strings record the composition.
- **DXP4800 Plus image was cropped**: the official primary image had "#1 Best Seller amazon" and "#1 KICKSTARTER" badges baked into the top-right corner; the top 240 px were cropped off with the full unit retained. Documented in the JSON caption.
- Newer **DXP8800 Ultra** exists (Core 7 150U, max 96 GB) — the Plus pair was seeded as the established flagships still sold by UGREEN.

### Buffalo
- **Old-datasheet trap**: an older revision of the TS5020 datasheet (hosted on the 1worldsync CDN) still lists "4 GB DDR3 with ECC" and "2x USB 3.0". The current V9 revision (verified on Buffalo's own host at `https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf`) lists 8 GB DDR4 and 2× USB 3.2 + 2× USB 2.0, matching the product page and the transition announcement. Do not use the old revision's memory/USB rows.
- The product page's own USB table is inconsistent between models (TS5420 "2x USB 3.0; 2x USB 2.0" vs TS5820 "2x USB 3.2; 2x USB 2.0"); USB 3.0 = USB 3.2 Gen 1 (same 5 Gbps), so the datasheet V9 wording is used for both.
- **Capacity basis**: Buffalo states capacity *ranges* (8–80 TB / 32–160 TB), not a single maximum. `max_raw_capacity_tb` uses the largest sold SKU (TS5420DN8004 = 4× 20 TB; TS5820DN16008 = 8× 20 TB), recorded in the display strings.
- **Images**: the product page's hero image is a marketing diagram (door open, callouts) and was rejected. The photos used were extracted from the official V9 datasheet PDF (front views of the 4-bay and 8-bay desktop units) and are recorded with the datasheet PDF as `original_url`.
- No list price: Buffalo sells via channel; the product page shows "Click to check price" / "Click to contact sales". A retailer MSRP ($5,267.99 for TS5420DN6404) is not a manufacturer price.
- Buffalo's US store page at `/products/terastation-5020` is dead; the live page is `/products/terastation-5020-series-desktop`.

### TrueNAS
- **Drive bays count**: Mini X+ has 7 bays (5× 3.5" + 2× 2.5" SSD); recorded as `drive_bays` 7 with the composition in the display string. Mini R has 12 bays.
- **M.2 NVMe boot device**: both units have an internal M.2 NVMe boot device (Mini R: 250 GB), which is **not** a storage bay — `drive_interface` is "SATA" for both, with the boot device noted in the sources.
- **RAID naming**: TrueNAS uses OpenZFS RAIDZ1/RAIDZ2/Mirror/RAID0; recorded with the manufacturer's names and the conventional RAID equivalents in parentheses.
- No exact list price: the Mini R "starts at under $2,000" (not an exact price) and the Mini page's Open Graph metadata lists $1,048 for the generic "TrueNAS Mini" product without attributing it to a model — neither was recorded as a price.
- **Capacity discrepancy**: the current Mini page states up to 105 TB (Mini X+) / 216 TB (Mini R); a 2025 TrueNAS datasheet states up to 110 TB / 264 TB (using larger drives). The current page figures were used.

### ZimaCube
- **Generation**: the seeded products are the **ZimaCube 2** generation (launched 2026-03-31). The zimaboard.com/zimacube/ product page still shows the first-generation comparison table (Intel N100, DDR4) even though it links the ZimaCube 2 video — the first-generation CPU/memory rows were **not** used. All ZimaCube 2 specs come from IceWhale's official launch announcement on the Zima Store blog.
- **Capacity discrepancy**: the launch announcement says "over 212TB" in one paragraph but "6+4 hybrid storage (164 TB+)" in its shared-spec list; zimaboard.com also says "Up to 164TB". 164 TB was used.
- **Drive bays count**: 10 (6× SATA + 4× M.2 NVMe in the "7th bay"); recorded with the composition in the display string.
- **Prices verified live**: $799 (Standard) / $1,299 (Pro) were verified against the store's own `products.json` on 2026-12-10. Third-party checks in Nov–Dec 2026 report higher store prices ($849 / $1,479) during the 2026 memory shortage — re-check before relying on the price.
- **Images**: the Pro photo is the clean gunmetal front view from zimaspace.com. The Standard photo is the silver store image cropped to remove baked-in "ZimaCube 2 NAS" / "ZimaCube 2" text labels (unit unaltered); documented in the JSON caption. The other store images are lifestyle shots with marketing headlines and were not used.

## Price summary

Prices recorded for 8 of 16 products (manufacturer list price on its own site only): TerraMaster $773.99 / $699.99 USD; ASUSTOR $619.99 / $1,499 USD (MSRP from launch press releases); UGREEN €1,049.99 / €599.99 EUR (EU store sale prices); ZimaCube $799 / $1,299 USD. No price for Synology, QNAP, Buffalo or TrueNAS (no manufacturer list price published). Prices are time-sensitive — re-check before publishing or importing.
