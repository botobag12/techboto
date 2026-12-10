# Computer Accessories & Connectivity — Seed Data Report

Date: 2026-12-10
Research: manufacturer official websites / spec sheets / manuals / press releases only.
Output: 19 JSON seed files (target was 20 — see "Products skipped") and 18 primary images.

## Products done (19)

| # | Product | Slug | Type | Price (USD) | Image |
|---|---|---|---|---|---|
| 1 | Anker 565 USB-C Hub (11-in-1) | `anker-565-usb-c-hub` | usb-c-hub | $69.99 | `anker-565-usb-c-hub.webp` |
| 2 | Anker Prime Thunderbolt 5 Docking Station (14-in-1) | `anker-prime-tb5-docking-station` | thunderbolt-dock | $399.99 | `anker-prime-tb5-docking-station.webp` |
| 3 | Belkin CONNECT USB-C 11-in-1 Multiport Dock (INC004) | `belkin-connect-usb-c-11-in-1-multiport-dock-inc004` | usb-c-hub | — | `belkin-connect-usb-c-11-in-1-multiport-dock-inc004.png` |
| 4 | Belkin CONNECT Pro Thunderbolt 4 Dock (INC006) | `belkin-connect-pro-thunderbolt-4-dock-inc006` | thunderbolt-dock | — | `belkin-connect-pro-thunderbolt-4-dock-inc006.jpg` |
| 5 | CalDigit USB-C SOHO Dock | `caldigit-usb-c-soho-dock` | usb-c-hub | — | `caldigit-usb-c-soho-dock.jpg` |
| 6 | CalDigit TS4 Thunderbolt Station 4 | `caldigit-ts4-thunderbolt-station-4` | thunderbolt-dock | $379.99 | `caldigit-ts4-thunderbolt-station-4.webp` |
| 7 | UGREEN Revodok Pro 109 9-in-1 USB-C Hub | `ugreen-revodok-pro-109` | usb-c-hub | $31.99 | `ugreen-revodok-pro-109.webp` |
| 8 | UGREEN Revodok Max 213 Thunderbolt 4 Docking Station | `ugreen-revodok-max-213` | thunderbolt-dock | $299.99 | `ugreen-revodok-max-213.webp` |
| 9 | Satechi OntheGo 7-in-1 Multiport Adapter | `satechi-onthego-7-in-1-multiport-adapter` | usb-c-hub | $59.99 | `satechi-onthego-7-in-1-multiport-adapter.webp` |
| 10 | Satechi Thunderbolt 4 Dock | `satechi-thunderbolt-4-dock` | thunderbolt-dock | $209.99 (list $299.99) | `satechi-thunderbolt-4-dock.webp` |
| 11 | Plugable USB-C 7-in-1 Hub | `plugable-usbc-7in1` | usb-c-hub | $34.95 | `plugable-usbc-7in1.webp` |
| 12 | Plugable TBT4-UD5 Thunderbolt 4 Dock | `plugable-tbt4-ud5` | thunderbolt-dock | $199.95 | `plugable-tbt4-ud5.webp` |
| 13 | OWC USB-C Travel Dock E | `owc-usb-c-travel-dock-e` | usb-c-hub | $49.99 (list $59.99) | `owc-usb-c-travel-dock-e.webp` |
| 14 | OWC 11-Port Thunderbolt Dock | `owc-11-port-thunderbolt-dock` | thunderbolt-dock | $199.99 (list $229.99) | `owc-11-port-thunderbolt-dock.png` |
| 15 | StarTech.com USB-C Multiport Adapter (120B-USBC-MULTIPORT) | `startech-120b-usbc-multiport` | usb-c-hub | $96.34 | `startech-120b-usbc-multiport.jpg` |
| 16 | StarTech.com Thunderbolt 4 Dock (TB4CDOCK) | `startech-tb4cdock-thunderbolt-4-dock` | thunderbolt-dock | $169.99 | `startech-tb4cdock-thunderbolt-4-dock.jpg` |
| 17 | Logitech Logi Dock | `logitech-logi-dock` | usb-c-hub | — | none (media null) |
| 18 | Kensington UH1450P USB-C Mobile Dock | `kensington-uh1450p-usb-c-mobile-dock` | usb-c-hub | $59.99 | `kensington-uh1450p-usb-c-mobile-dock.jpg` |
| 19 | Kensington SD5780T Thunderbolt 4 Dual 4K Docking Station | `kensington-sd5780t-thunderbolt-4-docking-station` | thunderbolt-dock | $299.99 | `kensington-sd5780t-thunderbolt-4-docking-station.jpg` |

All files live under `supabase/seed/products/computer-accessories/<brand-slug>/<product-slug>.json`.
Images live in `supabase/seed/product-images/`. All 18 images are under 1 MB (largest: Belkin INC006, 563,823 bytes).

## Products skipped / replaced

- **Logitech thunderbolt-dock — skipped (no product exists).** Logitech makes no Thunderbolt dock; the Logi Dock is filed as the `usb-c-hub` instead (imperfect fit — it is a USB-C docking station with a built-in speakerphone; noted in its description). That is why the total is 19, not 20.
- **Anker 778 Thunderbolt 3 Docking Station — replaced.** Sold out / discontinued on anker.com. Replaced with the **Anker Prime Thunderbolt 5 Docking Station (A83B5)**, Anker's current flagship dock.
- **Kensington UH1440P — replaced.** Listed as "no longer available" on kensington.com. Replaced with the **Kensington UH1450P (K36900WW)**.
- **Satechi ST-UCMBAM Multiport Adapter — replaced.** On clearance / unavailable on satechi.com. Replaced with the **Satechi OntheGo 7-in-1 Multiport Adapter (ST-POTG7C)**.
- **StarTech DK30C2HAGPD — replaced.** Listed as "being discontinued" on startech.com (successor: 120B-USBC-MULTIPORT). Replaced with the **120B-USBC-MULTIPORT**.

## Image terms — unclear for all 10 brands

`commercial_use_allowed` is **null (unknown) for every product**. No brand's terms clearly permit use of product photos on a product comparison platform:

- Anker — https://www.anker.com/policies/terms-of-service
- Belkin — https://www.belkin.com/uk/terms-of-use.html (explicitly forbids commercial exploitation/copying without permission)
- CalDigit — https://us.caldigit.com/policies/terms-of-service (forbids reproducing/duplicating/copying without express written permission)
- UGREEN — https://www.ugreen.com/pages/terms-and-conditions (commercial use of site content requires prior written consent)
- Satechi — https://satechi.com/pages/terms-conditions (contents "intended solely for your personal, noncommercial use")
- Plugable — https://support.plugable.com/tos
- OWC — https://eshop.macsales.com/support/terms-and-conditions-of-sale
- StarTech — https://www.startech.com/en-eu/user-terms-and-conditions ("You must not use any part of the content on our Site for commercial purposes without obtaining our written permission first")
- Logitech — https://www.logitech.com/en-us/tos/terms
- Kensington — https://www.kensington.com/legal-notice/

Each media block records the checked terms page as `licence_evidence_url` with a descriptive `licence` string. **Decision needed before publishing:** whether to use these images under a fair-use / editorial basis, or to seek permission from each manufacturer. The publish gate already blocks a primary image that is not confirmed licensed.

## Spec definitions that could not be filled

- **Anker Prime Thunderbolt 5 Dock — `host_connection`, `usb_standard`, `thunderbolt_version` omitted.** The dock is Thunderbolt 5, and `reference.json` has no Thunderbolt 5 enum value for any of the three fields (the highest is Thunderbolt 4 / 40 Gbps). The three specs were left out rather than mislabelled as Thunderbolt 4. **Spec-definition gap:** Thunderbolt 5 values (`USB-C (Thunderbolt 5)`, `Thunderbolt 5 (80 Gbps)` / `(120 Gbps)`, `Thunderbolt 5`) need adding before this product can be fully specced. All other specs are filled: 3 displays, 8K, 140W PD, 3× USB-A, 2× USB-C, 2.5GbE, SD reader, Windows/macOS, driverless.
- **`os_support` omitted for two products** — no verified official OS list was found for them (third-party listings only): UGREEN Revodok Pro 109 and Satechi OntheGo 7-in-1 Multiport Adapter. All other products have `os_support` filled.
- Every other product carries all 13 spec definitions.

## Caveats and flags (all observed 2026-12-10)

- **Satechi Thunderbolt 4 Dock — out of stock.** Listed at $209.99 (sale, list $299.99) on satechi.com but `available: false`, inventory 0. Kept because it is still listed for sale; flag before seeding — confirm availability or replace with the DisplayLink variant (ST-DT4MDM, $299.99, up to 4 displays, requires DisplayLink software) if it stays out of stock.
- **UGREEN Revodok Pro 109 — out of stock on us.ugreen.com.** Listed at $31.99 (compare-at $44.99) but `available: false` for the default variant. Kept because it is still listed; flag before seeding.
- **Logi Dock — availability ambiguous.** Logitech's own business site still features it, but the product page now serves the Logitech Sync Portal app shell; B&H, Zoro and Best Buy list it as discontinued / no longer available, while Quill shows it in stock at $399 and CDW lists it backordered. Price omitted and **media set to null** — no clean product photo exists on Logitech's CDN (image-search results were retailer/third-party hosts or Logi Dock Flex). Revisit before seeding: if Logitech has discontinued it, it should be replaced or dropped.
- **CalDigit USB-C SOHO Dock — discontinuation unconfirmed.** A third-party blog claims it is discontinued, but caldigit.com still hosts the full live product page and store listing. Kept; flag for re-check. Price omitted — no price on caldigit.com and the us.caldigit.com product-data endpoint 404s; MSRP $99.95 is reported only by third parties.
- **Belkin INC004 / INC006 — price omitted.** No current list price is published on belkin.com (INC006's $399.99 was its 2022 launch price in the press release). Prices left null rather than using retailer or launch prices.
- **UGREEN Revodok Pro 109 — power-delivery conflict.** UGREEN's official spec table lists a 100W charging port, but the manual states 100W input with 85W pass-through to the host. Recorded **85W** (watts delivered to the host, per the category convention) and noted in the file's source notes.
- **Plugable TBT4-UD5 — 100W vs 96W.** Marketed as "up to 100W charging (96W certified)". Recorded **100W** and noted the 96W certification in the file's source notes.
- **OWC USB-C Travel Dock E — 100W vs 92W.** OWC markets "up to 100W pass-through charging"; the spec sheet gives 92W delivered. Recorded **92W** and noted in the file's source notes.
- **Anker Prime Thunderbolt 5 — triple display is host-dependent.** Anker states triple display is supported, but only the Razer Blade 18 has been verified, and M4 MacBooks with Thunderbolt 5 do not support three displays over a single connection. Recorded `max_displays: 3` with the caveat in the file's source notes.
- **Belkin INC004 image is Belkin's annotated overview image** (port callouts numbered 1–10), not a clean product photo — it is the best manufacturer-hosted image of the product available.
- **Release dates** are included only where the manufacturer's own store record is consistent with a known launch: Satechi OntheGo `2025-11-13`, Plugable USBC-7IN1 `2020-08-25`, Plugable TBT4-UD5 `2024-01-08`. Omitted elsewhere (Shopify `published_at` proved unreliable — e.g. UGREEN 109 shows 2023-11-16 against a June 2025 launch).

## Conventions used

- `usb_c_ports` = data-capable downstream USB-C ports only, excluding the host connection and PD-input-only ports.
- `power_delivery_w` = watts delivered to the host laptop, not input wattage.
- `display_outputs` uses connector names (`HDMI`, `DisplayPort`, `VGA`, `Thunderbolt 4`, `Thunderbolt 5`); duplicates represent port counts (e.g. dual HDMI = `["HDMI", "HDMI"]`).
- `model` is the manufacturer model/part number (e.g. `A8388`, `INC004`, `TS4`, `ST-POTG7C`, `K36900WW`).

## Validation

- All 19 JSON files parse. Filenames match product slugs; brand directories match brand slugs.
- Every spec key exists in `reference.json` for its product type; every enum value matches the definition's allowed list exactly; every value has the correct data type; every spec carries `source_title`, `source_url`, `source_type` and `accessed_at: 2026-12-10`.
- All 18 media files exist on disk under `supabase/seed/product-images/` and are under 1 MB.
- Prices are manufacturer list prices from the manufacturer's own site only (USD, `source_type: manual_entry`); 4 products have no price (Belkin ×2, CalDigit SOHO, Logi Dock — see above).
- No database writes, migrations, or code changes were made.
