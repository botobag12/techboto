# Photography seed data — report (2026-12-10)

18 products researched and written (2 per company × 9 companies), all
`mirrorless-camera`, all sourced ONLY from the manufacturer's own website /
spec sheet / manual / press release. All 18 JSON files validate against
`reference.json`: every spec key exists for `mirrorless-camera`, every enum /
number / boolean / list value is valid, all product slugs are unique.
No database writes, migrations, dashboard or code changes were made.

## Products done (18)

| Product | File | Specs | Price (USD) | Image |
| --- | --- | --- | --- | --- |
| Canon EOS R1 | canon/canon-eos-r1.json | 15/15 | 6,799.00 | none (see below) |
| Canon EOS R5 Mark II | canon/canon-eos-r5-mark-ii.json | 15/15 | 3,899.00 | none (see below) |
| Nikon Z9 | nikon/nikon-z9.json | 15/15 | 4,799.95 | nikon-z9.webp (272 KB) |
| Nikon Z8 | nikon/nikon-z8.json | 15/15 | 3,199.95 | nikon-z8.webp (59 KB) |
| Sony Alpha 1 II | sony/sony-alpha-1-ii.json | 15/15 | 6,799.99 | sony-a1-ii.jpg (465 KB) |
| Sony Alpha 7R V | sony/sony-alpha-7r-v.json | 15/15 | 3,299.99 | none (see below) |
| Fujifilm GFX100 II | fujifilm/fujifilm-gfx100-ii.json | 14/15 | 7,999.95 | fujifilm-gfx100-ii.jpg (30 KB) |
| Fujifilm X-H2S | fujifilm/fujifilm-x-h2s.json | 13/15 | 2,899.95 | fujifilm-x-h2s.jpg (14 KB) |
| Panasonic LUMIX S1RII | panasonic/panasonic-lumix-s1rii.json | 15/15 | 2,999.99 | panasonic-lumix-s1rii.png (202 KB) |
| Panasonic LUMIX GH7 | panasonic/panasonic-lumix-gh7.json | 13/15 | 1,799.99 | panasonic-lumix-gh7.png (271 KB) |
| OM System OM-1 Mark II | om-system/om-system-om-1-mark-ii.json | 15/15 | 1,999.99 | none (see below) |
| OM System OM-3 | om-system/om-system-om-3.json | 15/15 | 1,699.99 | om-system-om-3.webp (20 KB) |
| Leica SL3 | leica/leica-sl3.json | 15/15 | 7,485.00 | none (see below) |
| Leica SL3-S | leica/leica-sl3-s.json | 15/15 | 5,665.00 | none (see below) |
| Sigma fp L | sigma/sigma-fp-l.json | 14/15 | 2,749.00 | sigma-fp-l.png (135 KB) |
| Sigma FP2 | sigma/sigma-fp2.json | 13/15 | 2,199.00 | sigma-fp2.jpg (123 KB) |
| Hasselblad X2D II 100C | hasselblad/hasselblad-x2d-ii-100c.json | 11/15 | 7,799.00 | hasselblad-x2d-ii-100c.png (38 KB) |
| Hasselblad 907X & CFV 100C | hasselblad/hasselblad-907x-cfv-100c.json | 10/15 | 7,399.00 | hasselblad-907x-cfv-100c.png (26 KB) |

Prices are the manufacturer's own published list/current price on its own
store (never a retailer price). Where the current price differs from launch,
the launch price is noted in the price record's `permission_reference`.

## Products skipped

- **Sigma fp — skipped.** sigmaphoto.com lists it at $2,089 but
  "Availability: outofstock", and it is described as discontinued by the
  maker. Per the hard rule (currently sold, not discontinued) it was
  replaced by the Sigma FP2 (announced 2026-10-23, available 2026-11-11,
  $2,199, In Stock on sigmaphoto.com).
- **Hasselblad X2D 100C — skipped (superseded).** Hasselblad's own store
  lists it at $8,199 but "Out of stock"; its successor, the X2D II 100C
  ($7,799, Available), is the current flagship, so the X2D II was used
  instead. The X1D II 50C is no longer in Hasselblad's current line.

## Image terms — every brand is unclear / restrictive

`commercial_use_allowed` is null for **all 12 images**; no brand's terms
clearly permit use on a product comparison platform. Each media block
records the terms page checked as `licence_evidence_url`. A null-licence
image is NOT set as primary — the page shows the placeholder instead.

- **Canon** — usa.canon.com terms state materials may not be reproduced /
  distributed / used for any public or commercial purpose.
- **Nikon** — Nikon USA terms license content for "personal, noncommercial
  and informational purposes only".
- **Sony** — electronics.sony.com terms: site is "only for your personal
  use"; no distribution/transmission "for any business, commercial, or
  public purpose".
- **Fujifilm** — Fujifilm US terms: images/text may be downloaded "only for
  your private, non-commercial use".
- **Panasonic** — shop.panasonic.com terms: use "solely for your personal,
  non-commercial use unless otherwise agreed".
- **OM System** — OM Digital Solutions terms: materials "for your own
  personal, non-commercial use" only.
- **Leica** — Leica legal notices: images "may not be used without the prior
  written consent of Leica Camera AG".
- **Sigma** — Sigma Corporation site policy: materials "only for individual
  or personal use and for noncommercial purposes"; use otherwise forbidden
  without prior approval from Sigma.
- **Hasselblad** — the store terms page checked
  (store-eu.hasselblad.com/policies/terms-of-service) covers sales, returns
  and warranty only and is **silent** on website content / image use, so
  the licence is unknown (null).

## Images not obtained (media: null)

- **Canon EOS R1 / R5 Mark II** — usa.canon.com and its content/dam CDN
  return Akamai 403 "Access Denied" to curl from the sandbox. The only
  downloadable Canon asset found was a 49 MB animated GIF feature image
  (scene7), not a standard product photo — not used.
- **Sony Alpha 7R V** — PR Newswire press image returns 401 on direct
  download (with and without `?p=medium` and a Referer header). Alpha
  Universe has no product hero image for this model.
- **OM System OM-1 Mark II** — the only official image exposed is a
  dimensions diagram (front + top view with dimension callouts), not a
  product photo — not used. The global product page
  (om-system.com/en/products/om-1-mark-ii/) returned 404.
- **Leica SL3 / SL3-S** — Leica product pages are JS-rendered and expose no
  downloadable hero image. The SL3 press release PDF contains only a tiny
  logo image. Image search surfaced only retailer/social images.

## Image notes (obtained images)

- **Nikon Z9/Z8** — from Nikon Europe's DXP CDN (OptimizelyDesktopWebP
  variant). The base Z9 PNG was 42 MB (5572×5789) — the web variant was
  used instead (272 KB). Images are from Nikon Europe; the terms checked
  are Nikon's US terms.
- **Sony Alpha 1 II** — from Sony Alpha Universe
  (alphauniverseglobal.media.zestyio.com), Sony Electronics' own site.
  electronics.sony.com returns 403 to curl.
- **Fujifilm** — shop images are small: X-H2S 360×360, GFX100 II 635×635.
- **Panasonic** — scene7 CDN, 644×644 PNGs.
- **OM-3** — the image is a front + top view with black edge artifacts /
  bars on the sides (as served by OM System).
- **Sigma fp L** — clean front view, 1000×1000 PNG from sigma-global.com.
- **Sigma FP2** — the sigmaphoto.com product page's hero images are
  sample photos taken WITH the camera, an artistic close-up (ant on the
  body) and an X-ray diagram of internal memory — none is a standard
  product photo. The image used is the front-view press photo from Sigma
  Global's FP2 launch news page (1500×1200).
- **Hasselblad** — store thumbnails are only 330×330 PNGs on a green
  background (the only sizes exposed by the store pages); no larger
  product image was available from the official store.
- No image file is over 1 MB.

## Spec definitions not filled (and why)

- **lens_mount — omitted for both Hasselblad products.** The enum has no
  Hasselblad XCD value. This is a known enum gap: add `Hasselblad XCD`
  (and consider `Leica M`, `Sigma SA` for future types) to the definition.
- **max_video_resolution / max_video_fps_4k — omitted for both Hasselblad
  products.** Both cameras are stills-only: neither datasheet/manual
  contains any video recording specification (the X2D II datasheet has no
  video rows; the CFV 100C manual likewise).
- **weather_sealed — omitted for Fujifilm X-H2S, Hasselblad X2D II 100C,
  Hasselblad 907X & CFV 100C.** No weather-resistance row appears in the
  official spec sources consulted (Fujifilm's global spec page / online
  manual; Hasselblad's datasheet / manual), although the X-H2S is marketed
  as weather-resistant. Hasselblad publishes no weather-sealing rating.
- **autofocus_points — omitted for Fujifilm GFX100 II, Fujifilm X-H2S,
  Panasonic GH7, Sigma FP2.** Fujifilm's official spec gives only an AF
  frame grid (13×9 / 25×17, 117 areas), no point count; the 425-point
  figure appears only in secondary sources. Panasonic's GH7 spec lists AF
  modes with no point count. Sigma's FP2 spec gives no point count (the
  49-point figure for the FP2 appears only in secondary sources).
- **evf_resolution — omitted for Sigma fp L, Sigma FP2, Hasselblad 907X &
  CFV 100C.** None has a built-in EVF (optional accessories: Sigma EVF-11,
  Sigma EVF-21 (5.76M dots), Hasselblad 907X Optical Viewfinder).
- **max_video_resolution — omitted for Panasonic GH7 (in addition to the
  above).** GH7 max video is 5.7K 30p ProRes RAW HQ (5.8K open gate),
  which is in no enum value: recording "6K" would overstate it and "4K"
  would understate it, so it is left out. (Contrast: Fujifilm X-H2S 6.2K
  was recorded as enum "6K" because 6.2K meets-or-exceeds 6K.)

## Other caveats and judgement calls

- **Sigma fp L — flagged for review.** Sigma Global's product page marks
  the fp L "DISCONTINUED", but Sigma's US store still sells it new (In
  stock at $2,749 as of 2026-12-10) and secondary reporting says it sells
  from remaining stock after production ended. It was included as currently
  purchasable new; the user may prefer to replace it with the Sigma BF
  (current production, $1,999) if "discontinued" should be read strictly.
- **Sigma fp L ISO** — sigmaphoto.com lists base ISOs only (Still ISO 100,
  400); the settable range "ISO 100-25600 / Expanded sensitivity ISO 6, 12,
  25, 50, 51200, 102400" is Sigma's published spec text as reproduced in
  the official global spec page (verified 2026-12-10). Recorded iso_min
  100, iso_max 25600, display "25600 (expanded to 6–102400)".
- **Sigma FP2 weight** — Sigma's own spec page says 388 g body only
  (446 g including battery); secondary sources cite 376 g body only. The
  official spec page figure (388 g) was used.
- **Sigma FP2 4K fps** — full-frame 4K tops out at 59.94 fps; 119.88 fps is
  available only in DC crop mode. Recorded value 119.88 with display
  "119.88 fps (4K 120p, DC crop mode)".
- **OM System ISO** — manuals list ISO as "L80; L100; 200 – 102400".
  Recorded iso_min 200, iso_max 102400 with display noting the L80/L100
  low extensions. Some retailers describe 25600 as the native ceiling with
  102400 extended; OM's manual lists the setting range as 200–102400.
- **Battery life** — viewfinder (EVF/LVF) CIPA figure used where available,
  named in the display string. Exceptions: Sigma fp L / FP2 spec pages do
  not label the figure CIPA (display "240 shots" / "370 shots (approx.)").
  Panasonic GH7 spec table publishes four CIPA figures by card/lens
  (330–380); the seed uses 380, the most commonly cited headline figure.
  Hasselblad X2D II: 327 shots CIPA (466 with preview Hold and HDR off).
- **Continuous fps** — fastest full-resolution figure used; reduced-
  resolution burst modes (e.g. Nikon C120 at 11 MP) are not used as the
  value. Hasselblad 907X: 3.3 fps (a fractional value, per the datasheet).
- **AF points** — manufacturer's headline AF-area/point count for stills
  automatic selection (Canon 1,053; Nikon 493; Leica SL3 315 metering
  areas; Leica SL3-S 779 phase-detection areas; Hasselblad X2D II 425 PDAF
  zones; Hasselblad 907X 294 PDAF zones).
- **4K fps** — exact published figures used (Canon/Nikon 119.88, not
  rounded to 120).
- **Release dates** — omitted unless an exact date was verified from an
  official source. Included: Nikon Z8 (2023-05-25), Leica SL3
  (2024-03-07), Sigma FP2 (2026-11-11). Omitted: Canon R1/R5 Mark II
  (Fall/August 2024 only), Sony A1 II (December 2024), Sony A7R V
  (December 2022), Fujifilm GFX100 II (Sept 2023 announcement), Fujifilm
  X-H2S (conflicting secondary dates), Panasonic S1RII (late March 2025),
  Panasonic GH7 (June 2024 announcement), OM-1 Mark II (conflicting
  secondary dates), OM-3 (March 2025, not verified officially), Leica
  SL3-S (secondary sources conflict: Jan 16 vs Jan 23, 2025), Sigma fp L
  (mid-April 2021 only), Hasselblad X2D II 100C (announced late Aug 2025;
  shipping from late Sept 2025 per secondary sources), Hasselblad 907X &
  CFV 100C (announced Jan 2024 per secondary sources).
- **Price changes since launch** — Canon R1 $6,799 (launch $6,299); Canon
  R5 Mark II $3,899 (launch $4,299); Nikon Z9 $4,799.95 (list $5,899.95;
  launch SRP $5,499.95); Nikon Z8 $3,199.95 (launch $3,999.95); Sony A1 II
  $6,799.99 (list $6,999.99; launch $6,499.99); Sony A7R V $3,299.99 (list
  $3,799.99; launch $3,900); Fujifilm GFX100 II $7,999.95 (list $8,499.95;
  launch $7,499); Fujifilm X-H2S $2,899.95 (launch $2,499); Panasonic
  S1RII $2,999.99 (launch $3,299.99; body variant was Out of stock on
  shop.panasonic.com at collection); Panasonic GH7 $1,799.99 (launch
  $2,197.99); OM-1 Mark II $1,999.99 (list $2,399.99; launch $2,399.99);
  OM-3 $1,699.99 (list $1,999.99; launch $1,999); Leica SL3 $7,485 (launch
  $6,995); Leica SL3-S $5,665 (launch $5,295); Sigma fp L $2,749 (launch
  $2,499); Sigma FP2 $2,199 (launch $2,199); Hasselblad X2D II 100C $7,799
  (launch $7,399); Hasselblad 907X & CFV 100C $7,399 (list $8,199).
- **Sony spec-tab caveat** — electronics.sony.com spec-tab content is
  JavaScript-rendered and does not appear in text fetches; values taken
  from that official spec page are cross-checked against Sony's Help Guide
  where overlapping, and the sources row notes this.
- **Hasselblad store blog error (not used)** — Hasselblad's own CFV 100C
  guide blog claims the CFV 100C has "five-axis in-body stabilization
  rated at up to 7 stops". The official datasheet/manual and the store
  compare table show no stabilisation for the 907X & CFV 100C, so
  `has_ibis` is recorded as false, citing the store compare table.
- **Hasselblad 907X weight** — 620 g is the combined 907X body (160 g) +
  CFV 100C back (460 g), excluding battery and memory card; the display
  string says so.
