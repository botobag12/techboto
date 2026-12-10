# TechBoto — first-pass company list (2026-12-10)

Real manufacturers only, official websites. Each company contributes 2
currently-selling flagship products.

## Constraint that shapes this list

Only **13 of the 37 product types have specification definitions** in the
live database (verified 2026-12-10 against `reference.json`):

- photography: `mirrorless-camera` only
- computer-accessories: `usb-c-hub`, `thunderbolt-dock`
- nas-storage: `nas-device` only
- assistive-technology: `assistive-communication-device`, `specialist-input-device`
- smart-home: all 7 types

A product whose type has no definitions cannot carry any spec values, so
this first pass only seeds products of the types above. That is why some
obvious brands are absent (e.g. Tamron/Samyang make lenses only —
`camera-lens` has no definitions yet; Western Digital/Seagate/Samsung make
drives — the drive types have no definitions yet). Adding definitions for
those types is a future migration + owner decision, not part of this pass.

## Photography — 9 companies, 18 products (all mirrorless cameras)

| Brand | Country | Official site |
| --- | --- | --- |
| Canon | JP | https://www.canon.com |
| Nikon | JP | https://www.nikon.com |
| Sony | JP | https://www.sony.com |
| Fujifilm | JP | https://www.fujifilm.com |
| Panasonic | JP | https://www.panasonic.com |
| OM System | JP | https://om-system.com |
| Leica | DE | https://leica-camera.com |
| Sigma | JP | https://www.sigma-global.com |
| Hasselblad | SE | https://www.hasselblad.com |

## Computer accessories & connectivity — 10 companies, 20 products (1 USB-C hub + 1 Thunderbolt dock each)

| Brand | Country | Official site |
| --- | --- | --- |
| Anker | CN | https://www.anker.com |
| Belkin | US | https://www.belkin.com |
| CalDigit | US | https://www.caldigit.com |
| UGREEN | CN | https://www.ugreen.com |
| Satechi | US | https://satechi.net |
| Plugable | US | https://plugable.com |
| OWC | US | https://www.owc.com |
| StarTech | CA | https://www.startech.com |
| Logitech | CH | https://www.logitech.com |
| Kensington | US | https://www.kensington.com |

## NAS, storage & home servers — 8 companies, 16 products (all NAS devices)

| Brand | Country | Official site |
| --- | --- | --- |
| Synology | TW | https://www.synology.com |
| QNAP | TW | https://www.qnap.com |
| TerraMaster | CN | https://www.terra-master.com |
| Asustor | TW | https://www.asustor.com |
| UGREEN | CN | https://www.ugreen.com |
| Buffalo | JP | https://www.buffalotech.com |
| iXsystems (TrueNAS) | US | https://www.truenas.com |
| ZimaCube (IceWhale) | CN | https://www.zimaboard.com |

Note: UGREEN appears in two categories (hubs/docks and NAS) — one brand row,
products in both categories. That is legitimate.

## Assistive technology — 8 companies, 16 products

Fewer than 10 obvious majors exist in this market; 8 is the real number,
not padded.

| Brand | Country | Official site |
| --- | --- | --- |
| Tobii Dynavox | SE | https://www.tobiidynavox.com |
| PRC-Saltillo | US | https://www.prc-saltillo.com |
| AbleNet | US | https://www.ablenetinc.com |
| Microsoft | US | https://www.microsoft.com |
| Logitech | CH | https://www.logitech.com |
| OrCam | IL | https://www.orcam.com |
| HumanWare | CA | https://www.humanware.com |
| Freedom Scientific | US | https://www.freedomscientific.com |

Note: Logitech appears in two categories (computer accessories and
assistive) — one brand row. Microsoft's products here are the Adaptive
Accessories / Surface Adaptive Kit range.

## Smart home — 10 companies, 20 products

| Brand | Country | Official site |
| --- | --- | --- |
| Philips Hue (Signify) | NL | https://www.philips-hue.com |
| Aqara | CN | https://www.aqara.com |
| IKEA | SE | https://www.ikea.com |
| Google Nest | US | https://store.google.com |
| Ring (Amazon) | US | https://ring.com |
| Eve Systems | DE | https://www.evehome.com |
| Lutron | US | https://www.lutron.com |
| Shelly | BG | https://www.shelly.com |
| TP-Link (Tapo / Kasa) | CN | https://www.tapo.com |
| Nanoleaf | CA | https://nanoleaf.me |

## Totals

- **45 companies, ~90 products** (9 + 10 + 8 + 8 + 10 companies;
  18 + 20 + 16 + 16 + 20 products).
- Brands table is currently empty (0 rows) — the seed creates all brands.
