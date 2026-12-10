# TechBoto — Smart Home seed data report

Date collected: **2026-12-10**. All research from the manufacturer's own
website / spec sheet / manual / press release only. No database writes, no
migrations, no code edits — JSON + image files only.

## Products done — 20 of 20 (10 companies × 2)

| # | Product | Type | Price (manufacturer list) |
|---|---------|------|---------------------------|
| 1 | Philips Hue White and Color Ambiance A19 75W (Chromasync) | smart-lighting | $59.99 USD |
| 2 | Philips Hue Bridge | smart-hub | $79.99 USD |
| 3 | Aqara Door and Window Sensor P2 | smart-sensor | $29.99 USD |
| 4 | Aqara Hub M3 | smart-hub | $159.99 USD |
| 5 | IKEA DIRIGERA Hub | smart-hub | $139.99 USD |
| 6 | IKEA MYGGSPRAY Wireless Motion Sensor | smart-sensor | $11.99 USD |
| 7 | Google Nest Learning Thermostat (4th gen) | home-automation-device | $229.99 USD (holiday deal; list $279.99) |
| 8 | Google Nest Doorbell (battery) | smart-security-accessory | $199.99 USD |
| 9 | Ring Battery Doorbell 2K Plus (2nd Gen) | smart-security-accessory | $89.99 USD (holiday sale; list $179.99) |
| 10 | Ring Chime Plus | smart-controller | $47.99 USD (holiday sale; list $59.99) |
| 11 | Eve Motion (2nd gen, Matter) | smart-sensor | $54.95 USD |
| 12 | Eve Energy (Matter) | smart-switch | $43.95 USD |
| 13 | Lutron Diva Smart Dimmer (DVRF-6L-WH) | smart-switch | $92.40 USD list (MAP $69.95) |
| 14 | Lutron Caséta Smart Hub (L-BDG2-WH) | smart-hub | $121.00 USD list (MAP $89.95) |
| 15 | Shelly 1PM Gen3 | smart-switch | €14.90 EUR (EU store, incl. VAT) |
| 16 | Shelly BLU Motion | smart-sensor | $25.99 USD |
| 17 | Tapo P110M (Matter) | smart-switch | $35.99 USD (US store 4-pack; list $49.99) |
| 18 | Tapo H100 Smart Hub with Chime | smart-hub | $17.99 USD (US store; list $22.99) |
| 19 | Nanoleaf Shapes Hexagons (5-panel starter kit) | smart-lighting | $99.99 USD (list $119.99) |
| 20 | Nanoleaf Sense+ Smart Wireless Switch | smart-switch | $19.99 USD (list $29.99) |

Files: `supabase/seed/products/smart-home/<brand-slug>/<product-slug>.json`
(20 files). Images: `supabase/seed/product-images/<product-slug>.<ext>`
(20 files, all manufacturer-CDN photos, visually verified, all under 1 MB).
Validation 2026-12-10: all 20 JSONs parse; slugs unique; every spec key
exists in `reference.json` for its product type; every enum value matches
the definition's allowed list exactly; brand blocks identical within each
brand; every product has ≥1 source and a manufacturer list price.

## Products skipped / substituted — and why

- **IKEA VALLHORN wireless motion sensor — discontinued.** The US product
  URL (article 905.043.41) returns 404, and IKEA Austria's help page states
  "The IKEA VALLHORN motion sensor is no longer part of the range. The
  MYGGSPRAY wireless motion sensor is currently available as an
  alternative." MYGGSPRAY was substituted.
- **Ring Chime Pro (2nd Gen) — superseded.** `/products/chime-pro`
  302-redirects to `/products/chime-pro-gen2`, which 302-redirects to
  `/products/chime-plus`. Chime Plus is Ring's newest chime ("Ring's most
  advanced Chime accessory", "first Chime to support select Ring
  sensors"). Chime Plus was substituted.
- **Shelly Motion 2 — discontinued.** Shelly Europe's product page states
  "Discontinued. This product is no longer available" and "Shelly Motion 2
  is a discontinued product and is no longer produced and sold by Shelly
  Group." Shelly BLU Motion was substituted.
- **Shelly Plus 1PM — out of stock.** us.shelly.com lists both the single
  ($27.49) and 4-pack ($104.49) as "Out of stock". The current-generation
  Shelly 1PM Gen3 was substituted.
- **Tapo P110 (original, non-Matter) — not used.** The P110 is still sold,
  but the P110M is the current Matter-certified version of the same plug
  and is the flagship pick. Note: on the US Tapo Store the P110M 4-pack
  ($35.99) is on backorder and the 2-pack ($21.99) is sold out; no
  single-unit US list price was published, so the 4-pack price is recorded.
- **Philips Hue White and Color Ambiance A19 75W (older model) — no longer
  available.** The older bulb (046677563264) showed "Item no longer
  available" ($64.99), so the newer Chromasync 75W bulb (046677591168,
  $59.99) was used instead.

## Image licensing — terms unclear for ALL 10 brands

Every product has `commercial_use_allowed: null` (unknown) with a
`licence_evidence_url` recorded. No brand's terms clearly permit use of its
product photos on a product comparison platform:

- **Signify / Philips Hue** — terms page checked
  (`philips-hue.com/en-ca/support/legal/product-terms`); the US terms URL
  (`/en-us/terms-of-use`) returned 404.
- **Aqara** — terms grant download only for "personal, non-commercial
  transitory viewing" and forbid commercial use / public display.
- **IKEA** — terms restrict reproduction to private use; permission
  required otherwise.
- **Google** — terms checked (`policies.google.com/terms`).
- **Ring** — Terms of Service (effective Nov 6, 2025) grant only personal
  and non-commercial use.
- **Eve Systems** — terms checked (`evehome.com/en-us/terms-use-privacy-statement`).
- **Lutron** — terms unconfirmed: the legal page
  (`lutron.com/en-US/Pages/ResidentialSystemslegal.aspx`) could not be
  fetched on 2026-12-10 (no extractable text); the URL is recorded as the
  evidence link anyway.
- **Shelly** — terms checked (Shelly USA General Terms & Conditions).
- **TP-Link / Tapo** — terms restrict use to personal, non-commercial use
  and require contacting TP-Link before using copyrighted content for
  commercial reasons.
- **Nanoleaf** — terms prohibit reproducing, duplicating or copying any
  portion of the service without express written permission.

All 20 images are the manufacturers' own product photos from their CDNs
(no retailer, social, search or AI images). **Eve:** the Eve Store page
footer states "The images and videos used on this page were generated
using artificial intelligence (AI)", so store listing images were NOT used;
the Eve primary images are 2022 manufacturer device renders from the
product pages instead.

## Spec definitions that could not be filled — and why

- **matter_support**
  - Philips Hue bulb: omitted — ambiguous; the bulb works with Matter only
    via the Hue Bridge, and no official page states Matter support for the
    bulb itself.
  - Ring (both products): omitted — Ring devices do not support Matter.
  - Lutron (both products): omitted — Lutron states no Matter support for
    Caséta.
  - Nanoleaf Shapes Hexagons: omitted — Nanoleaf's own documentation
    describes Shapes as Wi-Fi panels that act as Thread border routers,
    not as Matter devices. (Third-party reviews claim Matter over Thread
    on recent controllers with firmware 8.5.2+, but no Nanoleaf page
    confirms it, so it is not claimed.)
- **ip_rating — value not in the enum**
  - Eve Motion: omitted — Eve states IPX3, which is not in the enum
    (None/IP20/IP44/IP54/IP65/IP67).
  - Ring Battery Doorbell 2K Plus: omitted — Ring states IP55, which is
    not in the enum. (This was caught by the final validation pass on
    2026-12-10 and the spec was removed from the JSON rather than forced
    to a wrong value.)
- **ip_rating / operating_temperature_range — not stated**
  - Not stated on the official page, so omitted: Hue Bridge (both),
    Aqara Door and Window Sensor P2 (ip_rating), IKEA DIRIGERA (both),
    Google Nest Learning Thermostat (both), Lutron Diva dimmer and
    Caséta Hub (ip_rating; indoor only), Shelly 1PM Gen3 and BLU Motion
    (ip_rating), Tapo P110M and H100 (ip_rating; indoor only),
    Nanoleaf Shapes Hexagons (both), Nanoleaf Sense+ (ip_rating; indoor
    only), Ring Chime Plus (ip_rating; indoor only).
- **voice_assistants — not stated**
  - Shelly BLU Motion: omitted — no voice-assistant support is stated for
    this device on Shelly's page.
  - Nanoleaf Sense+: Google Assistant is not listed for this switch (only
    Apple Home, Amazon Alexa and SmartThings via Matter Early Access), so
    it is not claimed.
- **protocols**
  - Tapo H100: recorded as Wi-Fi + Sub-1G (Tapo's sub-GHz protocol).
  - Nanoleaf Sense+: recorded as Thread + Litewave (Nanoleaf's proprietary
    protocol, per the product FAQ). Bluetooth is not stated on the
    Nanoleaf product page, so it is not claimed.
  - Nanoleaf Shapes: recorded as Wi-Fi + Thread (Thread Border Router).
    Bluetooth is not stated on the Nanoleaf product page, so it is not
    claimed.
- **power_source**
  - Aqara Hub M3: recorded as USB (USB-C 5V 2A primary); the display notes
    PoE as an alternative input, sourced to an Aqara community forum
    comparison post rather than an official spec page.
- **operating_temperature_range — sourcing caveats**
  - Google Nest Doorbell (battery): IP54 and the −4°F to 104°F range come
    from Google's published Nest Doorbell Technical Specifications Copy
    Guide; the live specs page's fetched text omits the environmental
    section. Noted in the JSON.
  - Nanoleaf Sense+: 0–45 °C from the product page spec table.
  - Nanoleaf Shapes: operating temperature is not stated on the product
    page, so it is omitted. (The 0–40 °C figure found in search results
    belongs to Nanoleaf Blocks, a different product line, and was not
    used.)

## Price and sourcing caveats

- **Lutron:** prices are the list prices from Lutron's Minimum Advertised
  Price schedule (effective May 27, 2025, US section); the MAP (street)
  prices are lower and are noted in each JSON.
- **Shelly 1PM Gen3:** the EU store price (€14.90 incl. VAT) is recorded;
  no current USD list price was verifiable from a fetched Shelly page
  (US store sale $13.75 reported Nov 2026 via Slickdeals; MSRP $27.49 per
  a distributor — neither verifiable from Shelly).
- **Eve Motion / Eve Energy:** the Eve Store page did not render prices in
  fetched text; prices are the Eve US store list prices as crawled
  2026-12-10 (Eve Motion $54.95; Eve Energy $43.95; a 20% HOLIDAY20 code
  was also advertised).
- **Google Nest Learning Thermostat:** $229.99 is a holiday deal ($50 off
  the $279.99 list, ending 2026-01-06).
- **Tapo P110M:** the downloaded product photo shows the EU Schuko
  variant (16 A / 3680 W); the US variant is rated 15 A / 1800 W. Noted
  in the JSON.
- **Tapo H100:** Matter support and voice platforms are not listed on the
  H100's own spec page; they are sourced to the H100-based T31 kit spec
  page (Matter-Certified, Alexa, Google Assistant) and Tapo's own Matter
  guide ("Tapo hubs, including the H100 ... support Matter bridging").
  The UK Tapo Store lists the H100 as sold out; the US store price
  ($17.99, list $22.99) is recorded.
- **Nanoleaf Shapes:** the product page states the white range as
  1200K–6500K in the main copy and 2200K–6500K in a feature tile; the
  1200K figure is used in the JSON notes. The 5-panel kit is the
  $99.99 entry point; larger kits (7/9/13/16 panels) run to $209.99+.
- **IKEA DIRIGERA:** some US reviewers report the in-app Alexa/Google
  integrations were removed and voice control now runs via Matter; noted
  in the JSON.
- **Philips Hue Bridge:** an older search snippet showed $59.95; the live
  page price $79.99 was used.
- **Google Nest Doorbell:** an older search snippet showed $179.99; the
  live page price $199.99 was used.
- **Shelly BLU Motion:** an older search snippet showed $13.00 on sale;
  the live price $25.99 was used.

## Skipped / failed sources (do not retry unchanged)

- Philips Hue US terms page (`philips-hue.com/en-us/terms-of-use`): 404.
- Lutron legal page
  (`lutron.com/en-US/Pages/ResidentialSystemslegal.aspx`): fetch returned
  no extractable text on 2026-12-10.
- Slickdeals redirect link to the Shelly 1PM Gen3 US store page: HTTP 404.
- Tapo T31 kit specs URL as first attempted
  (`tapo.com/en/product/tapo-t31-kit/v1/specs`): 404; the correct URL
  (`tapo.com/en/product/tapo-t31-kit-smart-sensor/v1/1-pack/specs`) was
  found via search and used instead.
