/**
 * GENERATED NAS seed data — do not edit by hand.
 *
 * Source of truth: supabase/seed/products/nas-storage/<brand>/<product>.json
 * (16 products, 8 brands, researched from manufacturer sources and
 * accessed 2026-12-10; see that folder's REPORT.md) plus the
 * nas-storage category, nas-device product type and its 12
 * specification definitions from supabase/seed/reference.json.
 *
 * This module exists so the catalogue can be bundled for a Worker:
 * it is plain data with no filesystem, network or environment access
 * at runtime. Regenerate it from the JSON above whenever the seed
 * changes, keeping the two public-safety transforms below:
 *
 * 1. Exact manufacturer prices are NOT copied here. They live only
 *    in ./backend-prices.js, which public catalogue code must never
 *    import (exact prices are backend-only; public surfaces show at
 *    most a relative price position, and the seed records none).
 * 2. Exact currency amounts mentioned inside source notes are
 *    redacted to "[exact price redacted — backend only]" so a
 *    public source list cannot leak a price the price field hid.
 *    The unredacted notes remain in the seed JSON in the repo.
 *
 * Media filenames are the seed files served locally from
 * /images/products/<filename>; original_url, licence,
 * licence_evidence_url and permission_reference are preserved
 * verbatim for provenance.
 */

export const NAS_SEED_CATEGORY = {
  "id": "56914546-8745-458f-8543-bace21f1784f",
  "name": "NAS, Storage and Home Servers",
  "slug": "nas-storage",
  "short_name": "NAS & Storage",
  "description": "NAS devices, drives, SSDs and home servers — compare bays, interfaces and RAID support.",
  "icon_key": "hard-drive",
  "sort_order": 30,
  "is_active": true
};

export const NAS_SEED_PRODUCT_TYPE = {
  "id": "026374a8-585b-48fb-8152-88f101f4afbb",
  "category_id": "56914546-8745-458f-8543-bace21f1784f",
  "name": "NAS device",
  "slug": "nas-device",
  "description": "Network-attached storage devices.",
  "sort_order": 10,
  "is_active": true
};

export const NAS_SEED_SPEC_DEFINITIONS = [
  {
    "id": "90d95b59-037d-4157-a50c-538e20f783f6",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "drive_bays",
    "label": "Drive bays",
    "area": "Storage",
    "data_type": "number",
    "unit": null,
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": true,
    "higher_is_better": true,
    "difference_threshold_pct": null,
    "display_order": 10,
    "help_text": "Number of drive bays."
  },
  {
    "id": "684d9587-649c-400e-aa7a-f43f659060b9",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "supported_drive_types",
    "label": "Supported drive types",
    "area": "Storage",
    "data_type": "list",
    "unit": null,
    "enum_values": null,
    "list_element_type": "text",
    "is_comparable": true,
    "is_key_spec": true,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 20,
    "help_text": "Drive form factors and types the device accepts."
  },
  {
    "id": "e5ea1afc-f1c9-4cff-9372-4d300a814333",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "drive_interface",
    "label": "Drive interface",
    "area": "Storage",
    "data_type": "enum",
    "unit": null,
    "enum_values": [
      "SATA",
      "NVMe",
      "SATA + NVMe",
      "SAS"
    ],
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": true,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 30,
    "help_text": "Storage interface used by the drive bays."
  },
  {
    "id": "ad29f1b7-aaa9-4743-807a-b8f9713adde3",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "max_memory_gb",
    "label": "Maximum memory",
    "area": "Hardware",
    "data_type": "number",
    "unit": "GB",
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": true,
    "difference_threshold_pct": null,
    "display_order": 40,
    "help_text": "Maximum installable system memory."
  },
  {
    "id": "213ae30a-5f19-4069-98cb-7d6f79814e99",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "cpu_model",
    "label": "Processor",
    "area": "Hardware",
    "data_type": "text",
    "unit": null,
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": false,
    "is_key_spec": false,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 50,
    "help_text": "Processor model fitted in the device."
  },
  {
    "id": "8bfaad89-8712-4cf7-a828-21f6a4f531b0",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "network_ports",
    "label": "Network ports",
    "area": "Connectivity",
    "data_type": "list",
    "unit": null,
    "enum_values": null,
    "list_element_type": "text",
    "is_comparable": true,
    "is_key_spec": true,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 60,
    "help_text": "Network ports fitted, by speed."
  },
  {
    "id": "8098c8c6-f364-47c2-8f6f-7cf1d30d490a",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "max_network_speed_gbps",
    "label": "Max network speed",
    "area": "Connectivity",
    "data_type": "number",
    "unit": "GbE",
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": true,
    "difference_threshold_pct": null,
    "display_order": 70,
    "help_text": "Fastest single network link speed."
  },
  {
    "id": "f8e8bd09-0a05-48ac-9558-10463c6e079b",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "supported_raid",
    "label": "Supported RAID",
    "area": "Storage",
    "data_type": "list",
    "unit": null,
    "enum_values": null,
    "list_element_type": "text",
    "is_comparable": true,
    "is_key_spec": true,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 80,
    "help_text": "RAID levels the device supports."
  },
  {
    "id": "bb089d89-fbc3-45a5-b658-c272d6f23351",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "max_raw_capacity_tb",
    "label": "Max raw capacity",
    "area": "Storage",
    "data_type": "number",
    "unit": "TB",
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": true,
    "difference_threshold_pct": null,
    "display_order": 90,
    "help_text": "Maximum raw storage capacity with all bays filled."
  },
  {
    "id": "5681beac-ecd6-4c42-92bf-b92dad2c395c",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "usb_ports",
    "label": "USB ports",
    "area": "Connectivity",
    "data_type": "list",
    "unit": null,
    "enum_values": null,
    "list_element_type": "text",
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": null,
    "difference_threshold_pct": null,
    "display_order": 100,
    "help_text": "USB ports fitted, by type and speed."
  },
  {
    "id": "61b4963b-d4fb-42be-bea2-9e3d90df4579",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "pcie_slots",
    "label": "PCIe expansion slots",
    "area": "Hardware",
    "data_type": "number",
    "unit": null,
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": true,
    "difference_threshold_pct": null,
    "display_order": 110,
    "help_text": "Number of PCIe expansion slots."
  },
  {
    "id": "fd829a16-8bd5-44bc-b911-c32b9a0d941f",
    "product_type_id": "026374a8-585b-48fb-8152-88f101f4afbb",
    "key": "noise_level_db",
    "label": "Noise level",
    "area": "Design",
    "data_type": "number",
    "unit": "dB",
    "enum_values": null,
    "list_element_type": null,
    "is_comparable": true,
    "is_key_spec": false,
    "higher_is_better": false,
    "difference_threshold_pct": null,
    "display_order": 120,
    "help_text": "Rated operating noise in decibels; lower is quieter."
  }
];

export const NAS_SEED_RECORDS = [
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage devices, a subsidiary of ASUS.",
      "name": "ASUSTOR",
      "slug": "asustor",
      "website_url": "https://www.asustor.com"
    },
    "media": {
      "alt_text": "ASUSTOR Lockerstor 4 Gen2+ four-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "asustor-as6704t-v2.png",
      "licence": "ASUSTOR Terms of Use — all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS67/t12_AS6704T.png",
      "source_name": "ASUSTOR product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS powered by an Intel Celeron N5105 processor with dual 5-Gigabit Ethernet, four M.2 NVMe slots and a PCIe slot for an optional 10GbE card.",
      "model": "AS6704T v2",
      "name": "Lockerstor 4 Gen2+ (AS6704T v2)",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2025-11-25",
      "slug": "asustor-as6704t-v2",
      "tagline": "Four-bay NAS with dual 5GbE and four M.2 NVMe slots."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "ASUSTOR",
        "source_type": "manufacturer_website",
        "title": "LOCKERSTOR 4 Gen2+ (AS6704T v2) product page",
        "url": "https://www.asustor.com/product/?p_id=95"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "ASUSTOR",
        "source_type": "manufacturer_spec_sheet",
        "title": "AS6704T v2 hardware specification",
        "url": "https://www.asustor.com/product/spec?p_id=95"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date and MSRP source.",
        "publisher": "ASUSTOR",
        "source_type": "press_release",
        "title": "The Lockerstor Gen2 Series Brings 10-Gigabit Performance for 5-Gigabit Prices",
        "url": "https://www.asustor.com/en/news/news_detail?id=35321"
      },
      {
        "source_type": "manufacturer_spec_sheet",
        "title": "AS6704T v2 datasheet",
        "url": "https://www.asustor.com/materials/datasheet/Datasheet_LOCKERSTOR_4_Gen2plus_AS6704T_v2_ENG.pdf",
        "publisher": "ASUSTOR",
        "accessed_at": "2026-12-10",
        "notes": ""
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 16
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": "Intel Celeron N5105"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": [
          "2 x 5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "AS6704T v2 datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/materials/datasheet/Datasheet_LOCKERSTOR_4_Gen2plus_AS6704T_v2_ENG.pdf",
        "value": [
          "Single",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "72 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 72
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": [
          "2 x USB-A 3.2 Gen 2 (10 Gbps)",
          "1 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 1
      },
      {
        "accessed_at": "2026-12-10",
        "display": "17.6 dB (HDD idle)",
        "key": "noise_level_db",
        "source_title": "AS6704T v2 hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=95",
        "value": 17.6
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage devices, a subsidiary of ASUS.",
      "name": "ASUSTOR",
      "slug": "asustor",
      "website_url": "https://www.asustor.com"
    },
    "media": {
      "alt_text": "ASUSTOR Lockerstor 6 Gen3 six-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "asustor-as6806t.png",
      "licence": "ASUSTOR Terms of Use — all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS6806T/banner_model.png",
      "source_name": "ASUSTOR product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A six-bay desktop NAS powered by an AMD Ryzen V3C14 processor with 16GB of ECC DDR5 memory, dual 10-Gigabit and dual 5-Gigabit Ethernet, four M.2 NVMe slots and two USB4 ports.",
      "model": "AS6806T",
      "name": "Lockerstor 6 Gen3 (AS6806T)",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2024-10-08",
      "slug": "asustor-as6806t",
      "tagline": "Six-bay NAS with AMD Ryzen, dual 10GbE and USB4."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "ASUSTOR",
        "source_type": "manufacturer_website",
        "title": "LOCKERSTOR 6 Gen3 (AS6806T) product page",
        "url": "https://www.asustor.com/en/product/AS6806T"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "ASUSTOR",
        "source_type": "manufacturer_spec_sheet",
        "title": "AS6806T hardware specification",
        "url": "https://www.asustor.com/product/spec?p_id=87"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date and MSRP source.",
        "publisher": "ASUSTOR",
        "source_type": "press_release",
        "title": "The Lockerstor Gen3 is Ryzen Up to the Challenge!",
        "url": "https://www.asustor.com/news/news_detail?id=33026"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 6
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": "AMD Ryzen V3C14"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": [
          "2 x 10GbE RJ-45",
          "2 x 5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": [
          "Single",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "108 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 108
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": [
          "3 x USB-A 3.2 Gen 2 (10 Gbps)",
          "2 x USB-C USB4 (40 Gbps)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 1
      },
      {
        "accessed_at": "2026-12-10",
        "display": "18.1 dB (HDD idle)",
        "key": "noise_level_db",
        "source_title": "AS6806T hardware specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.asustor.com/product/spec?p_id=87",
        "value": 18.1
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "JP",
      "description": "Japanese manufacturer of network-attached storage, external hard drives and networking products.",
      "name": "Buffalo",
      "slug": "buffalo",
      "website_url": "https://www.buffalotech.com"
    },
    "media": {
      "alt_text": "Buffalo TeraStation 5420DN four-bay desktop NAS, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "buffalo-ts5420dn.jpg",
      "licence": "Buffalo Americas legal page — no content-reuse terms stated",
      "licence_evidence_url": "https://buffaloamericas.com/about/legal",
      "original_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
      "source_name": "Buffalo TeraStation 5020 datasheet (product photo extracted from the official datasheet PDF)",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS for small businesses with NAS-grade hard drives included, an Annapurna Labs Alpine processor, 8GB of DDR4 memory and a native 10-Gigabit Ethernet port.",
      "model": "TS5420DN",
      "name": "TeraStation 5420DN",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "buffalo-ts5420dn",
      "tagline": "Four-bay business desktop NAS with native 10GbE."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Buffalo Americas",
        "source_type": "manufacturer_website",
        "title": "TeraStation 5020 Series - Desktop product page",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-desktop"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "An older revision of this datasheet hosted on 1worldsync still lists 4 GB DDR3 memory and 2x USB 3.0; the current V9 revision lists 8 GB DDR4 and 2x USB 3.2 + 2x USB 2.0, matching Buffalo's own product page and transition announcement.",
        "publisher": "Buffalo Americas",
        "source_type": "manufacturer_spec_sheet",
        "title": "TeraStation 5020 Series datasheet V9",
        "url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Confirms the TS5020 series CPU and RAM.",
        "publisher": "Buffalo Americas",
        "source_type": "press_release",
        "title": "Product Transition Announcement - TS5010 and TS6000 NAS Families to TS5020 NAS Family",
        "url": "https://buffaloamericas.com/news/product-transition-announcement-ts5010-and-ts6000-nas-families-to-ts5020-nas-family"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "3.5-inch SATA HDD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": "SATA"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 8
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": "Annapurna Labs Alpine AL524"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "1 x 10GbE RJ-45",
          "2 x 1GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "80 TB (4x 20 TB, largest sold configuration)",
        "key": "max_raw_capacity_tb",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 80
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "2 x USB-A 3.2 Gen 1 (5 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 0
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "JP",
      "description": "Japanese manufacturer of network-attached storage, external hard drives and networking products.",
      "name": "Buffalo",
      "slug": "buffalo",
      "website_url": "https://www.buffalotech.com"
    },
    "media": {
      "alt_text": "Buffalo TeraStation 5820DN eight-bay desktop NAS, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "buffalo-ts5820dn.jpg",
      "licence": "Buffalo Americas legal page — no content-reuse terms stated",
      "licence_evidence_url": "https://buffaloamericas.com/about/legal",
      "original_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
      "source_name": "Buffalo TeraStation 5020 datasheet (product photo extracted from the official datasheet PDF)",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "An eight-bay desktop NAS for small businesses with NAS-grade hard drives included, an Annapurna Labs Alpine processor, 8GB of DDR4 memory and a native 10-Gigabit Ethernet port.",
      "model": "TS5820DN",
      "name": "TeraStation 5820DN",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "buffalo-ts5820dn",
      "tagline": "Eight-bay business desktop NAS with native 10GbE."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Buffalo Americas",
        "source_type": "manufacturer_website",
        "title": "TeraStation 5020 Series - Desktop product page",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-desktop"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "An older revision of this datasheet hosted on 1worldsync still lists 4 GB DDR3 memory and 2x USB 3.0; the current V9 revision lists 8 GB DDR4 and 2x USB 3.2 + 2x USB 2.0, matching Buffalo's own product page and transition announcement.",
        "publisher": "Buffalo Americas",
        "source_type": "manufacturer_spec_sheet",
        "title": "TeraStation 5020 Series datasheet V9",
        "url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Confirms the TS5020 series CPU and RAM.",
        "publisher": "Buffalo Americas",
        "source_type": "press_release",
        "title": "Product Transition Announcement - TS5010 and TS6000 NAS Families to TS5020 NAS Family",
        "url": "https://buffaloamericas.com/news/product-transition-announcement-ts5010-and-ts6000-nas-families-to-ts5020-nas-family"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 8
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "3.5-inch SATA HDD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": "SATA"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 8
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": "Annapurna Labs Alpine AL524"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "1 x 10GbE RJ-45",
          "2 x 1GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "160 TB (8x 20 TB, largest sold configuration)",
        "key": "max_raw_capacity_tb",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 160
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": [
          "2 x USB-A 3.2 Gen 1 (5 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "TeraStation 5020 Series datasheet",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
        "value": 0
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage, networking and surveillance products.",
      "name": "QNAP",
      "slug": "qnap",
      "website_url": "https://www.qnap.com"
    },
    "media": {
      "alt_text": "QNAP TS-464 four-bay NAS, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "qnap-ts-464.png",
      "licence": "QNAP Website Terms of Use — commercial reproduction, publication or distribution of site content requires QNAP's prior licence",
      "licence_evidence_url": "https://qnap.com/en-us/legal/qnap-website-terms-of-use",
      "original_url": "https://www.qnap.com/i/_attach_file/product/photo/1000_625@2x/636_1695696560_photo_TS-464_front.png",
      "source_name": "QNAP product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS powered by an Intel Celeron quad-core processor, with dual 2.5GbE ports, two M.2 NVMe slots, 4K HDMI output and a PCIe slot for faster networking.",
      "model": "TS-464-8G",
      "name": "TS-464",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2022-09-20",
      "slug": "qnap-ts-464",
      "tagline": "Four-bay NAS with dual 2.5GbE, M.2 slots and PCIe expansion."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "QNAP",
        "source_type": "manufacturer_website",
        "title": "TS-464 product page",
        "url": "https://www.qnap.com/en-us/product/ts-464"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Current 8 GB variant in force since January 2024; legacy 4 GB variant also listed.",
        "publisher": "QNAP",
        "source_type": "manufacturer_spec_sheet",
        "title": "TS-464 hardware specifications (TS-464-8G)",
        "url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date 20 September 2022.",
        "publisher": "QNAP",
        "source_type": "press_release",
        "title": "QNAP Introduces the New TS-x64 2.5GbE NAS",
        "url": "https://www.qnap.com/en-us/news/2022/qnap-introduces-the-new-ts-x64-2-5gbe-nas-integrated-with-intel-celeron-quad-core-processors"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": 16
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": "Intel Celeron N5095"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TS-464 software specifications (RAID Type, 4-bay)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": [
          "JBOD",
          "Single",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": [
          "2 x USB-A 3.2 Gen 2 (10 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "TS-464 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-464/specs/hardware",
        "value": 1
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage, networking and surveillance products.",
      "name": "QNAP",
      "slug": "qnap",
      "website_url": "https://www.qnap.com"
    },
    "media": {
      "alt_text": "QNAP TS-664 six-bay NAS, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "qnap-ts-664.png",
      "licence": "QNAP Website Terms of Use — commercial reproduction, publication or distribution of site content requires QNAP's prior licence",
      "licence_evidence_url": "https://qnap.com/en-us/legal/qnap-website-terms-of-use",
      "original_url": "https://www.qnap.com/i/_attach_file/product/photo/1000_625@2x/637_1641438961_photo_TS-664_front.png",
      "source_name": "QNAP product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A six-bay desktop NAS powered by an Intel Celeron quad-core processor, with dual 2.5GbE ports, two M.2 NVMe slots and a PCIe slot for 10GbE or 5GbE expansion cards.",
      "model": "TS-664-8G",
      "name": "TS-664",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2022-09-20",
      "slug": "qnap-ts-664",
      "tagline": "Six-bay NAS with dual 2.5GbE, M.2 slots and PCIe expansion."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "QNAP",
        "source_type": "manufacturer_website",
        "title": "TS-664 product page",
        "url": "https://www.qnap.com/en-us/product/ts-664"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Current 8 GB variant in force since January 2024; legacy 4 GB variant also listed.",
        "publisher": "QNAP",
        "source_type": "manufacturer_spec_sheet",
        "title": "TS-664 hardware specifications (TS-664-8G)",
        "url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date 20 September 2022.",
        "publisher": "QNAP",
        "source_type": "press_release",
        "title": "QNAP Introduces the New TS-x64 2.5GbE NAS",
        "url": "https://www.qnap.com/en-us/news/2022/qnap-introduces-the-new-ts-x64-2-5gbe-nas-integrated-with-intel-celeron-quad-core-processors"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": 6
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": 16
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": "Intel Celeron N5095"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TS-664 software specifications (RAID Type, 6-bay)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": [
          "JBOD",
          "Single",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10",
          "RAID 50"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": [
          "2 x USB-A 3.2 Gen 2 (10 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "TS-664 hardware specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.qnap.com/en-us/product/ts-664/specs/hardware",
        "value": 1
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage devices and data management software.",
      "name": "Synology",
      "slug": "synology",
      "website_url": "https://www.synology.com"
    },
    "media": {
      "alt_text": "Synology DiskStation DS1525+ five-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "synology-ds1525-plus.png",
      "licence": "Synology Website Terms of Use — personal, non-commercial use only; no commercial reuse permitted without prior written permission",
      "licence_evidence_url": "https://www.synology.com/en-ph/company/legal/terms_conditions",
      "original_url": "https://www.synology.com/img/products/detail/DS1525plus/heading.png",
      "source_name": "Synology product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A five-bay desktop NAS with dual 2.5GbE ports, a PCIe slot for a 10GbE upgrade module, and two M.2 NVMe slots, aimed at small businesses and demanding home users.",
      "model": "DS1525+",
      "name": "DiskStation DS1525+",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2025-06-25",
      "slug": "synology-ds1525-plus",
      "tagline": "Five-bay NAS with 10GbE upgrade option and NVMe slots."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Synology",
        "source_type": "manufacturer_website",
        "title": "DiskStation DS1525+ product page",
        "url": "https://www.synology.com/en-us/products/DS1525+"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Synology",
        "source_type": "manufacturer_spec_sheet",
        "title": "Compare DS1525+ / DS1825+ / DS925+ hardware specifications",
        "url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date 25 June 2025; raw capacity calculated using 20 TB drives (100 TB across 5 bays, 300 TB with two DX525 expansion units). Note: the later DS1525neo+ variant quotes 120/360 TB using 24 TB drives — not used here.",
        "publisher": "Synology",
        "source_type": "press_release",
        "title": "Synology Introduces DiskStation DS1525+",
        "url": "https://www.synology.com/en-us/company/news/article/DS1525p_Global"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 32
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": "AMD Ryzen V1500B"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "DS1525+ DSM specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/DS1525+",
        "value": [
          "Synology Hybrid RAID",
          "Basic",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "100 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "Synology Expands DiskStation Lineup with DS1825+ and DS1525+",
        "source_type": "press_release",
        "source_url": "https://www.synology.com/en-us/company/news/article/DS1525p_Global",
        "value": 100
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "2 x USB-A 3.2 Gen 1",
          "2 x USB-C expansion ports"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 1
      },
      {
        "accessed_at": "2026-12-10",
        "display": "22.6 dB(A)",
        "key": "noise_level_db",
        "source_title": "DS1525+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 22.6
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "TW",
      "description": "Taiwanese manufacturer of network-attached storage devices and data management software.",
      "name": "Synology",
      "slug": "synology",
      "website_url": "https://www.synology.com"
    },
    "media": {
      "alt_text": "Synology DiskStation DS925+ four-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "synology-ds925-plus.png",
      "licence": "Synology Website Terms of Use — personal, non-commercial use only; no commercial reuse permitted without prior written permission",
      "licence_evidence_url": "https://www.synology.com/en-ph/company/legal/terms_conditions",
      "original_url": "https://www.synology.com/img/products/detail/DS925plus/heading.png",
      "source_name": "Synology product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS built around an AMD Ryzen processor, with dual 2.5GbE networking and two M.2 NVMe slots for caching or all-flash storage pools.",
      "model": "DS925+",
      "name": "DiskStation DS925+",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2025-04-23",
      "slug": "synology-ds925-plus",
      "tagline": "Four-bay NAS with dual 2.5GbE and NVMe cache slots."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Synology",
        "source_type": "manufacturer_website",
        "title": "DiskStation DS925+ product page",
        "url": "https://www.synology.com/en-us/products/DS925+"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "Synology",
        "source_type": "manufacturer_spec_sheet",
        "title": "Compare DS1525+ / DS1825+ / DS925+ hardware specifications",
        "url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch date 23 April 2025 (Taipei); US availability 4 June 2025.",
        "publisher": "Synology",
        "source_type": "press_release",
        "title": "Synology Announces DiskStation DS925+ and DX525 Expansion Unit",
        "url": "https://www.synology.com/en-us/company/news/article/DS925p_DX525"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 32
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": "AMD Ryzen V1500B"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "DS925+ DSM specifications",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/DS925+",
        "value": [
          "Synology Hybrid RAID",
          "Basic",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "96 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "DiskStation DS925+ product page",
        "source_type": "manufacturer_website",
        "source_url": "https://www.synology.com/en-us/products/DS925+",
        "value": 96
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": [
          "2 x USB-A 3.2 Gen 1",
          "1 x USB-C expansion port"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 0
      },
      {
        "accessed_at": "2026-12-10",
        "display": "20.5 dB(A)",
        "key": "noise_level_db",
        "source_title": "DS925+ hardware specifications (compare DS1525+ / DS1825+ / DS925+)",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.synology.com/en-us/products/compare/DS1525+/DS1825+/DS925+",
        "value": 20.5
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of network-attached storage and direct-attached storage devices.",
      "name": "TerraMaster",
      "slug": "terramaster",
      "website_url": "https://www.terra-master.com"
    },
    "media": {
      "alt_text": "TerraMaster F4-424 Pro four-bay NAS on a desk, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "terramaster-f4-424-pro.jpg",
      "licence": "TerraMaster Terms and Conditions — content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "original_url": "https://www.terra-master.com/cdn/shop/files/F4-424-Pro_ip_01.jpg?v=1773919952&width=2000",
      "source_name": "TerraMaster product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS built around an eight-core Intel Core i3 processor with 32GB of DDR5 memory, dual 2.5GbE ports and two M.2 NVMe slots for SSD caching.",
      "model": "F4-424 Pro",
      "name": "F4-424 Pro",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "terramaster-f4-424-pro",
      "tagline": "Four-bay NAS with an 8-core Intel processor and 32GB DDR5."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Spec values are for the 32 GB configuration; a 16 GB variant is also sold.",
        "publisher": "TerraMaster",
        "source_type": "manufacturer_website",
        "title": "F4-424 Pro product page and specification",
        "url": "https://www.terra-master.com/products/f4-424-pro"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "",
        "publisher": "TerraMaster",
        "source_type": "press_release",
        "title": "TerraMaster Launches the Most Powerful 4-bay NAS F4-424 Pro",
        "url": "https://www.prnewswire.com/news-releases/terramaster-launches-the-most-powerful-4-bay-nas-f4-424-pro-to-create-the-best-all-around-nas-302025357.html"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 32
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": "Intel Core i3-N305"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": [
          "TRAID",
          "Single",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "88 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 88
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": [
          "1 x USB-A 3.2 Gen 2 (10 Gbps)",
          "1 x USB-C 3.2 Gen 2 (10 Gbps)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 0
      },
      {
        "accessed_at": "2026-12-10",
        "display": "21.0 dB(A)",
        "key": "noise_level_db",
        "source_title": "F4-424 Pro specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f4-424-pro",
        "value": 21
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of network-attached storage and direct-attached storage devices.",
      "name": "TerraMaster",
      "slug": "terramaster",
      "website_url": "https://www.terra-master.com"
    },
    "media": {
      "alt_text": "TerraMaster F6-424 six-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "terramaster-f6-424.jpg",
      "licence": "TerraMaster Terms and Conditions — content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "original_url": "https://www.terra-master.com/cdn/shop/files/F6-424_ip_01.jpg?v=1773921101&width=2000",
      "source_name": "TerraMaster product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A six-bay desktop NAS powered by an Intel N95 processor with 8GB of DDR5 memory, dual 2.5GbE ports and two M.2 NVMe slots for SSD caching.",
      "model": "F6-424",
      "name": "F6-424",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "terramaster-f6-424",
      "tagline": "Six-bay NAS with dual 2.5GbE and M.2 NVMe slots."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Shown as sold out on TerraMaster's own US store on 2026-12-10; still listed as a current product and sold by retailers.",
        "publisher": "TerraMaster",
        "source_type": "manufacturer_website",
        "title": "F6-424 product page and specification",
        "url": "https://www.terra-master.com/products/f6-424"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 6
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 32
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": "Intel N95"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": [
          "TRAID",
          "TRAID+",
          "Single",
          "JBOD",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "132 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 132
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": [
          "1 x USB-A 3.2 Gen 2 (10 Gbps)",
          "1 x USB-C 3.2 Gen 2 (10 Gbps)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 0
      },
      {
        "accessed_at": "2026-12-10",
        "display": "22.0 dB(A)",
        "key": "noise_level_db",
        "source_title": "F6-424 specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://www.terra-master.com/products/f6-424",
        "value": 22
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "US",
      "description": "US manufacturer of TrueNAS open-source storage appliances and software, by iXsystems.",
      "name": "TrueNAS",
      "slug": "truenas",
      "website_url": "https://www.truenas.com"
    },
    "media": {
      "alt_text": "TrueNAS Mini R twelve-bay rackmount NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "truenas-mini-r.png",
      "licence": "iXsystems Terms of Use — personal, non-commercial use only; reproduction, distribution or public display prohibited",
      "licence_evidence_url": "https://www.truenas.com/terms/",
      "original_url": "https://www.truenas.com/wp-content/uploads/2023/02/Mini_R_Drives_Front_1000_comp.png",
      "source_name": "TrueNAS Mini product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A 2U short-depth rackmount NAS with twelve hot-swappable drive bays, an eight-core Intel Atom processor, 32GB of ECC memory and dual 10-Gigabit Ethernet ports, running TrueNAS with OpenZFS.",
      "model": "Mini R",
      "name": "TrueNAS Mini R",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2023-02-22",
      "slug": "truenas-mini-r",
      "tagline": "Twelve-bay rackmount ZFS NAS with dual 10GbE."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Drive bays are SATA only; the unit also has a 250 GB M.2 NVMe boot device, which is not a storage bay. The page's Open Graph metadata lists a [exact price redacted — backend only] price for the generic 'TrueNAS Mini' product, not attributed to a specific model, so no price is recorded.",
        "publisher": "TrueNAS",
        "source_type": "manufacturer_website",
        "title": "TrueNAS Mini specifications",
        "url": "https://www.truenas.com/truenas-mini/"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch announcement, published 2023-02-22. Confirms the 12 bays, C3758 CPU, 32/64 GB ECC RAM, dual 10GbE, the M.2 NVMe boot device and the 45 dB idle / 52 dB peak noise figures. States the appliance 'starts at under [exact price redacted — backend only]' — not an exact list price, so no price is recorded.",
        "publisher": "TrueNAS",
        "source_type": "press_release",
        "title": "Meet the Mini R",
        "url": "https://www.truenas.com/blog/meet-the-mini-r/"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 12
      },
      {
        "accessed_at": "2026-12-10",
        "display": "3.5-inch SATA HDD (2.5-inch via optional adapters)",
        "key": "supported_drive_types",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": "SATA"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": "Intel Atom C3758"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "2 x 10GbE RJ-45",
          "1 x 1GbE RJ-45 (IPMI)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "RAIDZ1 (RAID 5)",
          "RAIDZ2 (RAID 6)",
          "Mirror (RAID 10)",
          "RAID 0 (stripe)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "216 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 216
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "1 x USB-A 3.0 (rear)",
          "2 x USB-A 2.0 (rear)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "1 x PCIe 3.0 x4",
        "key": "pcie_slots",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 1
      },
      {
        "accessed_at": "2026-12-10",
        "display": "45 dB (idle) / 52 dB (peak)",
        "key": "noise_level_db",
        "source_title": "Meet the Mini R",
        "source_type": "press_release",
        "source_url": "https://www.truenas.com/blog/meet-the-mini-r/",
        "value": 45
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "US",
      "description": "US manufacturer of TrueNAS open-source storage appliances and software, by iXsystems.",
      "name": "TrueNAS",
      "slug": "truenas",
      "website_url": "https://www.truenas.com"
    },
    "media": {
      "alt_text": "TrueNAS Mini X+ desktop NAS with front door open showing five 3.5-inch drive bays and two 2.5-inch SSD bays",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "truenas-mini-x-plus.jpg",
      "licence": "iXsystems Terms of Use — personal, non-commercial use only; reproduction, distribution or public display prohibited",
      "licence_evidence_url": "https://www.truenas.com/terms/",
      "original_url": "https://www.truenas.com/wp-content/uploads/2021/06/Mini_X_Open-1.png",
      "source_name": "TrueNAS Mini product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A compact five-bay desktop NAS running TrueNAS with OpenZFS data protection, an eight-core Intel Atom processor, 32GB of ECC memory and dual 10-Gigabit Ethernet ports.",
      "model": "Mini X+",
      "name": "TrueNAS Mini X+",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2020-09-17",
      "slug": "truenas-mini-x-plus",
      "tagline": "Five-bay desktop ZFS NAS with dual 10GbE and ECC memory."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Drive bays are SATA only; the unit also has an internal M.2 NVMe boot device, which is not a storage bay. The page's Open Graph metadata lists a [exact price redacted — backend only] price for the generic 'TrueNAS Mini' product, not attributed to a specific model, so no price is recorded.",
        "publisher": "TrueNAS",
        "source_type": "manufacturer_website",
        "title": "TrueNAS Mini specifications",
        "url": "https://www.truenas.com/truenas-mini/"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Launch announcement, published 2020-09-17. Confirms the 5+2 bay layout, C3758 CPU, 32 GB ECC (upgradeable to 64 GB), dual 10GbE and the PCIe slot. No single noise figure is published for the Mini X+ (described only as 'whisper-quiet'), so noise_level_db is omitted.",
        "publisher": "TrueNAS",
        "source_type": "press_release",
        "title": "The TrueNAS Mini X and Mini X+ are here!",
        "url": "https://www.truenas.com/blog/truenas-mini-x-and-mini-x-plus/"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "display": "7 (5x 3.5-inch + 2x 2.5-inch)",
        "key": "drive_bays",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 7
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": "SATA"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": "Intel Atom C3758"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "2 x 10GbE RJ-45",
          "1 x 1GbE RJ-45 (IPMI)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "RAIDZ1 (RAID 5)",
          "RAIDZ2 (RAID 6)",
          "Mirror (RAID 10)",
          "RAID 0 (stripe)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "105 TB",
        "key": "max_raw_capacity_tb",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 105
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": [
          "1 x USB-A 3.0 (front)",
          "1 x USB-A 2.0 (front)",
          "2 x USB-A 2.0 (rear)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "1 x PCIe 3.0 x4",
        "key": "pcie_slots",
        "source_title": "TrueNAS Mini specifications",
        "source_type": "manufacturer_website",
        "source_url": "https://www.truenas.com/truenas-mini/",
        "value": 1
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of consumer electronics, charging accessories and network-attached storage devices.",
      "name": "UGREEN",
      "slug": "ugreen",
      "website_url": "https://www.ugreen.com"
    },
    "media": {
      "alt_text": "UGREEN NASync DXP4800 Plus four-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "ugreen-dxp4800-plus.png",
      "licence": "UGREEN Terms of Service — content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "original_url": "https://ai-eu.ugreen.com/cdn/shop/files/DXP4800_Plus.799.png?v=1739434531&width=1200",
      "source_name": "UGREEN product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A four-bay desktop NAS powered by an Intel Pentium Gold 8505 processor with 10-Gigabit and 2.5-Gigabit Ethernet, two M.2 NVMe slots and 8GB of DDR5 memory expandable to 64GB.",
      "model": "DXP4800 Plus",
      "name": "NASync DXP4800 Plus",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "ugreen-dxp4800-plus",
      "tagline": "Four-bay NAS with 10GbE, 2.5GbE and two M.2 NVMe slots."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "UGREEN's published maximum storage figure counts both the four SATA bays and the two M.2 slots, unlike other brands' SATA-only figures. UGREEN publishes only a 29-34 dB quiet-mode noise range, so no single noise value is recorded.",
        "publisher": "UGREEN",
        "source_type": "manufacturer_website",
        "title": "NASync DXP4800 Plus product page and specification",
        "url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": 4
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": "Intel Pentium Gold 8505"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": [
          "1 x 10GbE RJ-45",
          "1 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": [
          "JBOD",
          "Basic",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "144 TB (4x 32 TB SATA + 2x 8 TB M.2)",
        "key": "max_raw_capacity_tb",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": 144
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": [
          "1 x USB-C 3.2 Gen 2 (10 Gbps)",
          "1 x USB-A 3.2 Gen 2 (10 Gbps)",
          "1 x USB-A 3.2 Gen 1 (5 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "None",
        "key": "pcie_slots",
        "source_title": "NASync DXP4800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp4800-plus-nas-storage",
        "value": 0
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of consumer electronics, charging accessories and network-attached storage devices.",
      "name": "UGREEN",
      "slug": "ugreen",
      "website_url": "https://www.ugreen.com"
    },
    "media": {
      "alt_text": "UGREEN NASync DXP8800 Plus eight-bay NAS, front three-quarter view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "ugreen-dxp8800-plus.png",
      "licence": "UGREEN Terms of Service — content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "original_url": "https://ai-eu.ugreen.com/cdn/shop/files/DXP8800_Plus.780.png?v=1739434589&width=1200",
      "source_name": "UGREEN product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "An eight-bay desktop NAS powered by a 12th Gen Intel Core i5 processor with dual 10-Gigabit Ethernet, two Thunderbolt 4 ports, two M.2 NVMe slots and a PCIe expansion slot.",
      "model": "DXP8800 Plus",
      "name": "NASync DXP8800 Plus",
      "price_position": null,
      "product_type_slug": "nas-device",
      "slug": "ugreen-dxp8800-plus",
      "tagline": "Eight-bay NAS with dual 10GbE and Thunderbolt 4."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "UGREEN's published maximum storage figure counts both the eight SATA bays and the two M.2 slots, unlike other brands' SATA-only figures.",
        "publisher": "UGREEN",
        "source_type": "manufacturer_website",
        "title": "NASync DXP8800 Plus product page and specification",
        "url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "key": "drive_bays",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": 8
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": "Intel Core i5-1235U"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": [
          "2 x 10GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": [
          "JBOD",
          "Basic",
          "RAID 0",
          "RAID 1",
          "RAID 5",
          "RAID 6",
          "RAID 10"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "272 TB (8x 32 TB SATA + 2x 8 TB M.2)",
        "key": "max_raw_capacity_tb",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": 272
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": [
          "2 x USB-C Thunderbolt 4 (40 Gbps)",
          "2 x USB-A 3.2 Gen 2 (10 Gbps)",
          "2 x USB-A 2.0"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "pcie_slots",
        "source_title": "NASync DXP8800 Plus specification",
        "source_type": "manufacturer_spec_sheet",
        "source_url": "https://ai-eu.ugreen.com/products/ugreen-nasync-dxp8800-plus-nas-storage",
        "value": 1
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of ZimaCube personal-cloud NAS devices and ZimaBoard single-board computers, by IceWhale Technology.",
      "name": "ZimaCube",
      "slug": "zimacube",
      "website_url": "https://www.zimaboard.com"
    },
    "media": {
      "alt_text": "ZimaCube 2 Standard NAS in silver, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": "Official store image cropped to remove baked-in 'ZimaCube 2 NAS' / 'ZimaCube 2' text labels; the unit itself is unaltered.",
      "commercial_use_allowed": true,
      "filename": "zimacube-2-standard.jpg",
      "licence": "Zima Store Terms of Service — reproduction, duplication or copying requires express written permission",
      "licence_evidence_url": "https://shop.zimaspace.com/policies/terms-of-service",
      "original_url": "https://cdn.shopify.com/s/files/1/0549/4495/6614/files/zimacube-2-personal-cloud-nas-in-stock-1946617.png?v=1778914877",
      "source_name": "Zima Store product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A six-bay personal-cloud NAS and home server with a hybrid 6+4 storage layout, an Intel Core i3 processor, 8GB of DDR5 memory, dual 2.5GbE ports and dual Thunderbolt 4, running the open ZimaOS platform.",
      "model": "ZimaCube 2",
      "name": "ZimaCube 2",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2026-03-31",
      "slug": "zimacube-2-standard",
      "tagline": "Six-bay personal cloud NAS with dual Thunderbolt 4."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Official launch announcement, dated March 31, 2026. Confirms CPU, memory, 6+4 hybrid storage, dual Thunderbolt 4, dual PCIe slots and USB counts shared across all models. The same post says 'over 212TB' in one paragraph but '164 TB+' in its shared-spec list and on zimaboard.com; 164 TB is used as the capacity figure.",
        "publisher": "IceWhale Technology / Zima Store",
        "source_type": "press_release",
        "title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "States RAID 0/1/5 and up to 164 TB storage capacity. Note: the comparison table on this page still shows the first-generation ZimaCube specs (Intel N100, DDR4) even though the page links the ZimaCube 2 video; first-generation CPU/memory rows were NOT used — the ZimaCube 2 specs come from the launch announcement.",
        "publisher": "ZimaBoard",
        "source_type": "manufacturer_website",
        "title": "ZimaCube product page",
        "url": "https://www.zimaboard.com/zimacube/"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Live store listing verified 2026-12-10 via the store's products.json: Standard (i3-1215U/8GB/256GB) [exact price redacted — backend only], Pro (i5-1235U/16GB/256GB) [exact price redacted — backend only]. No noise figure is published, so noise_level_db is omitted.",
        "publisher": "Zima Store",
        "source_type": "manufacturer_website",
        "title": "ZimaCube 2 Personal Cloud Home NAS — Zima Store",
        "url": "https://shop.zimaspace.com/products/zimacube-2-personal-cloud-nas"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "display": "10 (6x SATA + 4x M.2 NVMe)",
        "key": "drive_bays",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": "Intel Core i3-1215U"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 2.5
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "ZimaCube product page",
        "source_type": "manufacturer_website",
        "source_url": "https://www.zimaboard.com/zimacube/",
        "value": [
          "RAID 0",
          "RAID 1",
          "RAID 5"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "164 TB+",
        "key": "max_raw_capacity_tb",
        "source_title": "ZimaCube product page",
        "source_type": "manufacturer_website",
        "source_url": "https://www.zimaboard.com/zimacube/",
        "value": 164
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "4 x USB-A 3.0",
          "1 x USB-C 3.0",
          "2 x USB-C Thunderbolt 4 (40 Gbps)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "2 (1x PCIe 4.0 x4, 1x PCIe 3.0 x2)",
        "key": "pcie_slots",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 2
      }
    ]
  },
  {
    "brand": {
      "country_of_origin": "CN",
      "description": "Chinese manufacturer of ZimaCube personal-cloud NAS devices and ZimaBoard single-board computers, by IceWhale Technology.",
      "name": "ZimaCube",
      "slug": "zimacube",
      "website_url": "https://www.zimaboard.com"
    },
    "media": {
      "alt_text": "ZimaCube 2 Pro NAS in gunmetal, front view",
      "attribution_required": false,
      "attribution_text": null,
      "caption": null,
      "commercial_use_allowed": true,
      "filename": "zimacube-2-pro.jpg",
      "licence": "Zima Store Terms of Service — reproduction, duplication or copying requires express written permission",
      "licence_evidence_url": "https://shop.zimaspace.com/policies/terms-of-service",
      "original_url": "https://www.zimaspace.com/image/products/zimacube.png",
      "source_name": "ZimaSpace product page",
      "permission_reference": "Owner decision 2026-12-10: editorial / nominative fair use — manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects."
    },
    "product": {
      "category_slug": "nas-storage",
      "description": "A six-bay personal-cloud NAS and home server with a hybrid 6+4 storage layout, an Intel Core i5 processor, 16GB of DDR5 memory, onboard 10-Gigabit Ethernet, dual 2.5GbE ports and dual Thunderbolt 4, running the open ZimaOS platform.",
      "model": "ZimaCube 2 Pro",
      "name": "ZimaCube 2 Pro",
      "price_position": null,
      "product_type_slug": "nas-device",
      "release_date": "2026-03-31",
      "slug": "zimacube-2-pro",
      "tagline": "Six-bay personal cloud NAS with 10GbE and dual Thunderbolt 4."
    },
    "sources": [
      {
        "accessed_at": "2026-12-10",
        "notes": "Official launch announcement, dated March 31, 2026. Confirms CPU, memory, 6+4 hybrid storage, onboard 10GbE (Aquantia AQC113), dual Thunderbolt 4, dual PCIe slots and USB counts shared across all models. The same post says 'over 212TB' in one paragraph but '164 TB+' in its shared-spec list and on zimaboard.com; 164 TB is used as the capacity figure.",
        "publisher": "IceWhale Technology / Zima Store",
        "source_type": "press_release",
        "title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "States RAID 0/1/5 and up to 164 TB storage capacity. Note: the comparison table on this page still shows the first-generation ZimaCube specs (Intel N100, DDR4) even though the page links the ZimaCube 2 video; first-generation CPU/memory rows were NOT used — the ZimaCube 2 specs come from the launch announcement.",
        "publisher": "ZimaBoard",
        "source_type": "manufacturer_website",
        "title": "ZimaCube product page",
        "url": "https://www.zimaboard.com/zimacube/"
      },
      {
        "accessed_at": "2026-12-10",
        "notes": "Live store listing verified 2026-12-10 via the store's products.json: Standard (i3-1215U/8GB/256GB) [exact price redacted — backend only], Pro (i5-1235U/16GB/256GB) [exact price redacted — backend only]. No noise figure is published, so noise_level_db is omitted.",
        "publisher": "Zima Store",
        "source_type": "manufacturer_website",
        "title": "ZimaCube 2 Personal Cloud Home NAS — Zima Store",
        "url": "https://shop.zimaspace.com/products/zimacube-2-personal-cloud-nas"
      }
    ],
    "specs": [
      {
        "accessed_at": "2026-12-10",
        "display": "10 (6x SATA + 4x M.2 NVMe)",
        "key": "drive_bays",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_drive_types",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "3.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "M.2 2280 NVMe SSD"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "drive_interface",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": "SATA + NVMe"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_memory_gb",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 64
      },
      {
        "accessed_at": "2026-12-10",
        "key": "cpu_model",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": "Intel Core i5-1235U"
      },
      {
        "accessed_at": "2026-12-10",
        "key": "network_ports",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "1 x 10GbE RJ-45",
          "2 x 2.5GbE RJ-45"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "key": "max_network_speed_gbps",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 10
      },
      {
        "accessed_at": "2026-12-10",
        "key": "supported_raid",
        "source_title": "ZimaCube product page",
        "source_type": "manufacturer_website",
        "source_url": "https://www.zimaboard.com/zimacube/",
        "value": [
          "RAID 0",
          "RAID 1",
          "RAID 5"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "164 TB+",
        "key": "max_raw_capacity_tb",
        "source_title": "ZimaCube product page",
        "source_type": "manufacturer_website",
        "source_url": "https://www.zimaboard.com/zimacube/",
        "value": 164
      },
      {
        "accessed_at": "2026-12-10",
        "key": "usb_ports",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": [
          "4 x USB-A 3.0",
          "1 x USB-C 3.0",
          "2 x USB-C Thunderbolt 4 (40 Gbps)"
        ]
      },
      {
        "accessed_at": "2026-12-10",
        "display": "2 (1x PCIe 4.0 x4, 1x PCIe 3.0 x2)",
        "key": "pcie_slots",
        "source_title": "ZimaCube 2: Open NAS for AI & Self-Hosting",
        "source_type": "press_release",
        "source_url": "https://shop.zimaspace.com/en-ca/blogs/zima-campaign-hub/zimacube-2-open-nas-ai-self-hosting",
        "value": 2
      }
    ]
  }
];

