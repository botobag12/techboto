/**
 * NAS Batch 1B data: ASUSTOR (25) + TerraMaster (20) + UGREEN (11) = 56 products.
 *
 * Researched from official manufacturer sources only, accessed 2026-12-24.
 * Approved in the Batch 1 approval pack of 2026-12-24 (156 products total).
 * Existing seed products AS6704T v2, AS6806T, F4-424 Pro, F6-424,
 * DXP4800 Plus and DXP8800 Plus are included once, corrected (variant
 * labelling, capacity basis, regional availability conflicts, and media
 * licence metadata with commercial_use_allowed: false throughout; no brand
 * grants an express commercial image or logo licence).
 *
 * Rules honoured: no invented specs, prices, ratings, testing or
 * compatibility; missing evidence is stated as Unknown; variant CPU/RAM
 * configurations are recorded as variants, never as a single false claim;
 * exact prices never appear here (backend-only) - pricePosition is a
 * class-based relative tier; availabilityBackend is backend-only evidence
 * (values: in-stock, sold-out, discontinued, generally-available, listed,
 * unknown) with regional conflicts preserved. Sold out is not
 * discontinuation. Brand logos are null: no official logo file with clear
 * provenance was sourced, and no substitute is used.
 *
 * Media filenames are served from /images/products/nas-batch1-b/<filename>;
 * original_url, licence, licence_evidence_url and permission_reference
 * record provenance for editorial/nominative identification, removable on
 * brand objection. media is null where an exact official image could not
 * be downloaded and verified; no AI or sibling-model substitution.
 */

export const NAS_BATCH1_B_BRANDS = [
  {
    "slug": "asustor",
    "name": "ASUSTOR",
    "description": "Taiwanese manufacturer of network-attached storage devices, a subsidiary of ASUS.",
    "country_of_origin": "TW",
    "website_url": "https://www.asustor.com",
    "logo": null
  },
  {
    "slug": "terramaster",
    "name": "TerraMaster",
    "description": "Chinese manufacturer of network-attached storage and direct-attached storage devices.",
    "country_of_origin": "CN",
    "website_url": "https://www.terra-master.com",
    "logo": null
  },
  {
    "slug": "ugreen",
    "name": "UGREEN",
    "description": "Chinese manufacturer of consumer electronics, charging accessories and network-attached storage devices.",
    "country_of_origin": "CN",
    "website_url": "https://www.ugreen.com",
    "logo": null
  }
];

export const NAS_BATCH1_B_PRODUCTS = [
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 2 Lite (AS1102TL)",
    "model": "AS1102TL",
    "slug": "asustor-as1102tl",
    "typeSlug": "nas-device",
    "tagline": "Entry 2-bay NAS for basic home backup and file sharing.",
    "description": "The AS1102TL is ASUSTOR's entry 2-bay Drivestor Lite with a Realtek quad-core processor, 1GB of fixed memory and a single Gigabit Ethernet port.",
    "verdict": {
      "headline": "Our pick only for the simplest backup jobs",
      "recommendation": "We would choose the AS1102TL only for basic file storage and backup on a Gigabit network. Its fixed 1GB memory and single 1GbE port leave no headroom for apps or faster transfers, so most buyers should step up to a 2.5GbE Drivestor model.",
      "bestFor": "First-time NAS buyers who need mirrored backup of documents and photos on a standard Gigabit home network.",
      "notFor": "Anyone planning media transcoding, containers, virtual machines or multi-gigabit transfers."
    },
    "strengths": [
      "Btrfs and iSCSI snapshot support at an entry level",
      "ASUSTOR claims support for up to 12 camera channels on the product page",
      "Simple 2-bay mirrored storage for home backup"
    ],
    "considerations": [
      "1GB memory is not upgradeable",
      "Single Gigabit Ethernet port caps transfer speed",
      "ARM platform: Docker/VM support unconfirmed (Unknown)"
    ],
    "setup": [
      "Fit compatible drives and connect the AS1102TL to your network using a single Gigabit Ethernet port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0 or RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS1102TL?",
        "answer": "It connects over a single Gigabit Ethernet port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS1102TL?",
        "answer": "Supported options are Single, JBOD, RAID 0 or RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the AS1102TL transcode video for Plex?",
        "answer": "Hardware transcoding for this ARM model was not confirmed from official sources, so treat it as Unknown. For reliable media serving we recommend an Intel-based model instead."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1619B quad-core 1.7GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "1GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x Gigabit Ethernet",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 Gen 1 and USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR AS1102TL product page",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/?p_id=85",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Product page claiming up to 12 camera channels and snapshot features."
      }
    ],
    "media": {
      "filename": "asustor-as1102tl.jpg",
      "alt_text": "ASUSTOR Drivestor 2 Lite (AS1102TL) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS1102TL/AS1102T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 4 (AS1104T)",
    "model": "AS1104T",
    "slug": "asustor-as1104t",
    "typeSlug": "nas-device",
    "tagline": "Entry 4-bay NAS with 2.5GbE for growing home storage.",
    "description": "The AS1104T is a 4-bay Drivestor with a Realtek RTD1296 processor, 1GB of memory and a single 2.5GbE port, giving home users RAID 5/6 capacity at an entry level.",
    "verdict": {
      "headline": "Cheap 4-bay capacity, limited compute",
      "recommendation": "We recommend the AS1104T where capacity per pound matters more than apps: four bays and 2.5GbE are the draw, but 1GB of fixed memory rules out heavier workloads.",
      "bestFor": "Home users who want 4-bay RAID 5/6 storage and faster-than-Gigabit transfers on a budget.",
      "notFor": "Users who need containers, virtual machines, transcoding or memory upgrades."
    },
    "strengths": [
      "Four bays allow RAID 5/6 with one or two drives of redundancy",
      "2.5GbE networking at entry level",
      "ADM app ecosystem for backup and file services"
    ],
    "considerations": [
      "1GB memory is not upgradeable",
      "Older Realtek RTD1296 processor",
      "No M.2 slots for cache or flash storage"
    ],
    "setup": [
      "Fit compatible drives and connect the AS1104T to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS1104T?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS1104T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the AS1104T memory upgradeable?",
        "answer": "No. The 1GB DDR4 memory is fixed, which is the main reason we position this model for storage and backup rather than apps."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1296 quad-core 1.4GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "1GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 Gen 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR AS1104T product page",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/?p_id=71",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official product page for the Drivestor 4."
      }
    ],
    "media": {
      "filename": "asustor-as1104t.jpg",
      "alt_text": "ASUSTOR Drivestor 4 (AS1104T) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS1104T/banner_model.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 2 Gen2 (AS1202T)",
    "model": "AS1202T",
    "slug": "asustor-as1202t",
    "typeSlug": "nas-device",
    "tagline": "2-bay entry NAS with 2.5GbE and three USB 5Gbps ports.",
    "description": "The AS1202T is a 2-bay Drivestor Gen2 with a Realtek RTD1619B processor, 1GB of fixed memory and a single 2.5GbE port.",
    "verdict": {
      "headline": "Sensible entry storage, still not an app server",
      "recommendation": "We would choose the AS1202T for straightforward 2-bay home storage with 2.5GbE speed. The fixed 1GB memory keeps it out of container and transcoding territory.",
      "bestFor": "Home backup and media file storage needing 2 bays and 2.5GbE transfers.",
      "notFor": "Anyone needing upgradeable memory, M.2 cache, HDMI output or confirmed Docker/VM support."
    },
    "strengths": [
      "2.5GbE networking",
      "Three USB 5Gbps ports for external drives and peripherals",
      "Btrfs snapshot support in ADM"
    ],
    "considerations": [
      "1GB memory is not upgradeable",
      "No M.2 slots",
      "No display output"
    ],
    "setup": [
      "Fit compatible drives and connect the AS1202T to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS1202T?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS1202T?",
        "answer": "Supported options are Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I add an NVMe cache to the AS1202T?",
        "answer": "No. This model has no M.2 slots, so all storage is in the SATA bays and any cache must come from system memory."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1619B quad-core 1.7GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "1GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA III",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "165 x 102 x 218mm",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "11.2W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as1202t.jpg",
      "alt_text": "ASUSTOR Drivestor 2 Gen2 (AS1202T) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS1202T/banner_model.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 4 Gen2 (AS1204T)",
    "model": "AS1204T",
    "slug": "asustor-as1204t",
    "typeSlug": "nas-device",
    "tagline": "4-bay entry NAS with 2.5GbE and three USB 5Gbps ports.",
    "description": "The AS1204T is a 4-bay Drivestor Gen2 with a Realtek RTD1619B processor, 1GB of fixed memory and a single 2.5GbE port.",
    "verdict": {
      "headline": "Sensible entry storage, still not an app server",
      "recommendation": "We would choose the AS1204T for straightforward 4-bay home storage with 2.5GbE speed. The fixed 1GB memory keeps it out of container and transcoding territory.",
      "bestFor": "Home backup and media file storage needing 4 bays and 2.5GbE transfers.",
      "notFor": "Anyone needing upgradeable memory, M.2 cache, HDMI output or confirmed Docker/VM support."
    },
    "strengths": [
      "2.5GbE networking",
      "Three USB 5Gbps ports for external drives and peripherals",
      "Btrfs snapshot support in ADM"
    ],
    "considerations": [
      "1GB memory is not upgradeable",
      "No M.2 slots",
      "No display output"
    ],
    "setup": [
      "Fit compatible drives and connect the AS1204T to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare)); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS1204T?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS1204T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare). Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I add an NVMe cache to the AS1204T?",
        "answer": "No. This model has no M.2 slots, so all storage is in the SATA bays and any cache must come from system memory."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1619B quad-core 1.7GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "1GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA III",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "165 x 164 x 218mm",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "21.4W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as1204t.jpg",
      "alt_text": "ASUSTOR Drivestor 4 Gen2 (AS1204T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS1204T/AS1204T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 2 Pro Gen2 (AS3302T v2)",
    "model": "AS3302T v2",
    "slug": "asustor-as3302t-v2",
    "typeSlug": "nas-device",
    "tagline": "2-bay ARM NAS with 2GB memory and claimed 4K hardware transcoding.",
    "description": "The AS3302T v2 steps up to 2GB of fixed memory and ASUSTOR claims 4K H.265 hardware transcoding, while keeping a single 2.5GbE port and no M.2 slots.",
    "verdict": {
      "headline": "The ARM model we would pick for home media files",
      "recommendation": "We recommend the AS3302T v2 over the 1GB Drivestor models if you want an ARM NAS for home media, because of the extra memory and ASUSTOR's 4K H.265 transcoding claim. App support on ARM still needs checking per application.",
      "bestFor": "Home media libraries and backup where an Intel NAS is more than you need.",
      "notFor": "Users who need confirmed Docker/VM support, M.2 cache or memory upgrades."
    },
    "strengths": [
      "2GB memory, double the entry Drivestor models",
      "ASUSTOR claims 4K H.265 hardware transcoding",
      "Btrfs snapshots in ADM"
    ],
    "considerations": [
      "Memory is not upgradeable",
      "No M.2 slots",
      "Transcoding depends on the media app and codec; verify before relying on it"
    ],
    "setup": [
      "Fit compatible drives and connect the AS3302T v2 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS3302T v2?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS3302T v2?",
        "answer": "Supported options are Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS3302T v2 support Docker?",
        "answer": "Docker and VM support on this ARM model was not confirmed from official sources, so it is Unknown. Check the ADM App Central listing for your exact apps before buying."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1619B quad-core 1.7GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "2GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "4K H.265 claimed by ASUSTOR (app and codec dependent)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "13.1W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as3302t-v2.jpg",
      "alt_text": "ASUSTOR Drivestor 2 Pro Gen2 (AS3302T v2) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS3302Tv2/AS3302T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Drivestor 4 Pro Gen2 (AS3304T v2)",
    "model": "AS3304T v2",
    "slug": "asustor-as3304t-v2",
    "typeSlug": "nas-device",
    "tagline": "4-bay ARM NAS with 2GB memory and claimed 4K hardware transcoding.",
    "description": "The AS3304T v2 steps up to 2GB of fixed memory and ASUSTOR claims 4K H.265 hardware transcoding, while keeping a single 2.5GbE port and no M.2 slots.",
    "verdict": {
      "headline": "The ARM model we would pick for home media files",
      "recommendation": "We recommend the AS3304T v2 over the 1GB Drivestor models if you want an ARM NAS for home media, because of the extra memory and ASUSTOR's 4K H.265 transcoding claim. App support on ARM still needs checking per application.",
      "bestFor": "Home media libraries and backup where an Intel NAS is more than you need.",
      "notFor": "Users who need confirmed Docker/VM support, M.2 cache or memory upgrades."
    },
    "strengths": [
      "2GB memory, double the entry Drivestor models",
      "ASUSTOR claims 4K H.265 hardware transcoding",
      "Btrfs snapshots in ADM"
    ],
    "considerations": [
      "Memory is not upgradeable",
      "No M.2 slots",
      "Transcoding depends on the media app and codec; verify before relying on it"
    ],
    "setup": [
      "Fit compatible drives and connect the AS3304T v2 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare)); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "ARM processor: Docker and virtual-machine support was not confirmed from official sources for this model, so treat container/VM use as Unknown.",
      "No M.2 slots, so there is no NVMe cache or flash pool option on this model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS3304T v2?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS3304T v2?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare). Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS3304T v2 support Docker?",
        "answer": "Docker and VM support on this ARM model was not confirmed from official sources, so it is Unknown. Check the ADM App Central listing for your exact apps before buying."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Realtek RTD1619B quad-core 1.7GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "2GB DDR4 (not upgradeable)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10 (plus hot spare)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "4K H.265 claimed by ASUSTOR (app and codec dependent)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "25.1W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as3304t-v2.jpg",
      "alt_text": "ASUSTOR Drivestor 4 Pro Gen2 (AS3304T v2) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS3304Tv2/AS3304T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Nimbustor 2 (AS5202T)",
    "model": "AS5202T",
    "slug": "asustor-as5202t",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with dual 2.5GbE and HDMI 2.0a.",
    "description": "The AS5202T is a 2-bay Nimbustor with an Intel Celeron J4005 or J4025 processor depending on revision, 2GB of memory upgradeable to 8GB, dual 2.5GbE and HDMI 2.0a output.",
    "verdict": {
      "headline": "Older Intel 2-bay that still earns its place",
      "recommendation": "We would choose the AS5202T where HDMI output and dual 2.5GbE matter in a 2-bay Intel NAS. Check which Celeron revision a listing carries, because ASUSTOR shipped both J4005 and J4025 versions.",
      "bestFor": "Home media and backup with direct HDMI playback and Intel app compatibility.",
      "notFor": "Buyers who need M.2 slots or more than 8GB of memory; newer Nimbustor Gen2 models cover that."
    },
    "strengths": [
      "Dual 2.5GbE ports",
      "HDMI 2.0a for direct display output",
      "Memory upgradeable to 8GB"
    ],
    "considerations": [
      "CPU revision varies (J4005 or J4025) - confirm with the seller",
      "No M.2 slots",
      "Only 2GB fitted as standard"
    ],
    "setup": [
      "Fit compatible drives and connect the AS5202T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0 or RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "No M.2 slots on this model; the M.2 note above does not apply."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS5202T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS5202T?",
        "answer": "Supported options are Single, JBOD, RAID 0 or RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Which processor does the AS5202T have?",
        "answer": "It depends on revision: ASUSTOR lists Intel Celeron J4005 and J4025 versions. Confirm the revision with the seller if the exact CPU matters to you."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron J4005 or J4025 dual-core 2.0GHz (revision varies)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "2GB DDR4-2400, upgradeable to 8GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0a",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR AS5202T hardware specification",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/spec?p_id=61",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page; CPU revision varies by production run."
      }
    ],
    "media": {
      "filename": "asustor-as5202t.jpg",
      "alt_text": "ASUSTOR Nimbustor 2 (AS5202T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS5202T/AS5202T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Nimbustor 4 (AS5304T)",
    "model": "AS5304T",
    "slug": "asustor-as5304t",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with dual 2.5GbE and HDMI 2.0a.",
    "description": "The AS5304T is a 4-bay Nimbustor with an Intel Celeron J4105 or J4125 quad-core processor depending on revision, 4GB of memory upgradeable to 8GB, dual 2.5GbE and HDMI 2.0a.",
    "verdict": {
      "headline": "Solid 4-bay Intel NAS, mind the CPU revision",
      "recommendation": "We recommend the AS5304T for 4-bay home and small-office storage with HDMI output, provided you confirm whether a listing is the J4105 or J4125 revision.",
      "bestFor": "4-bay RAID 5/6 storage with Intel app compatibility and direct display output.",
      "notFor": "Users who need M.2 cache/pool slots or more than 8GB of memory."
    },
    "strengths": [
      "Quad-core Intel processor",
      "Dual 2.5GbE and HDMI 2.0a",
      "4GB fitted, upgradeable to 8GB"
    ],
    "considerations": [
      "CPU revision varies (J4105 or J4125)",
      "No M.2 slots",
      "Memory capped at 8GB"
    ],
    "setup": [
      "Fit compatible drives and connect the AS5304T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "No M.2 slots on this model; the M.2 note above does not apply."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS5304T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS5304T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Which processor does the AS5304T have?",
        "answer": "ASUSTOR lists J4105 and J4125 revisions. Both are quad-core Celerons; confirm the revision with the seller before ordering."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron J4105 or J4125 quad-core (revision varies)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2400, upgradeable to 8GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0a",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR AS5304T hardware specification",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/spec?p_id=62",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page; CPU revision varies by production run."
      }
    ],
    "media": {
      "filename": "asustor-as5304t.jpg",
      "alt_text": "ASUSTOR Nimbustor 4 (AS5304T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS5304T/AS5304T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Nimbustor 2 Gen2 (AS5402T)",
    "model": "AS5402T",
    "slug": "asustor-as5402t",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with four M.2 NVMe slots and dual 2.5GbE.",
    "description": "The AS5402T pairs an Intel Celeron N5105 with 4GB of memory upgradeable to 16GB, 2 SATA bays, four M.2 NVMe slots, dual 2.5GbE and HDMI output.",
    "verdict": {
      "headline": "Our pick for a hybrid SATA plus NVMe home NAS",
      "recommendation": "We recommend the AS5402T if you want SATA capacity plus four M.2 slots for cache or a flash pool in one 2-bay unit. Dual 2.5GbE is the ceiling, so 10GbE networks should look at Lockerstor models.",
      "bestFor": "Home labs and media libraries that benefit from NVMe cache or an all-flash pool alongside HDDs.",
      "notFor": "Users who need 5GbE or 10GbE networking as standard."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Memory upgradeable to 16GB",
      "Dual 2.5GbE and HDMI output"
    ],
    "considerations": [
      "No 5GbE/10GbE option fitted as standard",
      "4GB fitted memory is modest for virtual machines"
    ],
    "setup": [
      "Fit compatible drives and connect the AS5402T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS5402T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS5402T?",
        "answer": "Supported options are Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the AS5402T run an all-flash pool?",
        "answer": "The four M.2 slots can be configured for cache or storage in ADM; exact pool rules depend on ADM version, so check ASUSTOR's M.2 guidance before buying SSDs."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2 (10Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "22.9W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as5402t.jpg",
      "alt_text": "ASUSTOR Nimbustor 2 Gen2 (AS5402T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS5402T/AS5402T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Nimbustor 4 Gen2 (AS5404T)",
    "model": "AS5404T",
    "slug": "asustor-as5404t",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with four M.2 NVMe slots and dual 2.5GbE.",
    "description": "The AS5404T pairs an Intel Celeron N5105 with 4GB of memory upgradeable to 16GB, 4 SATA bays, four M.2 NVMe slots, dual 2.5GbE and HDMI output.",
    "verdict": {
      "headline": "Our pick for a hybrid SATA plus NVMe home NAS",
      "recommendation": "We recommend the AS5404T if you want SATA capacity plus four M.2 slots for cache or a flash pool in one 4-bay unit. Dual 2.5GbE is the ceiling, so 10GbE networks should look at Lockerstor models.",
      "bestFor": "Home labs and media libraries that benefit from NVMe cache or an all-flash pool alongside HDDs.",
      "notFor": "Users who need 5GbE or 10GbE networking as standard."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Memory upgradeable to 16GB",
      "Dual 2.5GbE and HDMI output"
    ],
    "considerations": [
      "No 5GbE/10GbE option fitted as standard",
      "4GB fitted memory is modest for virtual machines"
    ],
    "setup": [
      "Fit compatible drives and connect the AS5404T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS5404T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS5404T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the AS5404T run an all-flash pool?",
        "answer": "The four M.2 slots can be configured for cache or storage in ADM; exact pool rules depend on ADM version, so check ASUSTOR's M.2 guidance before buying SSDs."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2 (10Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "38.3W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as5404t.jpg",
      "alt_text": "ASUSTOR Nimbustor 4 Gen2 (AS5404T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS5404T/AS5404T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 2 Gen2 (AS6702T)",
    "model": "AS6702T",
    "slug": "asustor-as6702t",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with four M.2 slots and dual 2.5GbE.",
    "description": "The AS6702T is a 2-bay Lockerstor Gen2 with an Intel Celeron N5105, four M.2 NVMe slots, dual 2.5GbE and HDMI output. The Gen2+ v2 sibling remains current alongside it with faster 5GbE networking.",
    "verdict": {
      "headline": "Still current, but check the Gen2+ sibling first",
      "recommendation": "We would choose the AS6702T only if its price clearly undercuts the Gen2+ v2 version, which adds dual 5GbE. As a 2-bay hybrid SATA/NVMe NAS it remains capable, and ASUSTOR still lists it as Generally Available.",
      "bestFor": "2-bay hybrid storage with NVMe cache or pool on a 2.5GbE network.",
      "notFor": "Buyers with 5GbE or 10GbE networks who can stretch to the Gen2+ model."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Memory upgradeable to 16GB",
      "10GbE PCIe card not supported on the 2-bay model"
    ],
    "considerations": [
      "Dual 2.5GbE only as standard",
      "Gen2+ v2 sibling offers dual 5GbE in the same chassis class"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6702T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6702T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6702T?",
        "answer": "Supported options are Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the AS6702T discontinued?",
        "answer": "No. ASUSTOR's product status page lists it as Generally Available alongside the Gen2+ v2 model; the difference is networking speed, not support status."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "10GbE PCIe card not supported on the 2-bay model",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "21W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6702t.jpg",
      "alt_text": "ASUSTOR Lockerstor 2 Gen2 (AS6702T) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS67/t12_AS6702T.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 4 Gen2 (AS6704T)",
    "model": "AS6704T",
    "slug": "asustor-as6704t",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with four M.2 slots and dual 2.5GbE.",
    "description": "The AS6704T is a 4-bay Lockerstor Gen2 with an Intel Celeron N5105, four M.2 NVMe slots, dual 2.5GbE and HDMI output. The Gen2+ v2 sibling remains current alongside it with faster 5GbE networking.",
    "verdict": {
      "headline": "Still current, but check the Gen2+ sibling first",
      "recommendation": "We would choose the AS6704T only if its price clearly undercuts the Gen2+ v2 version, which adds dual 5GbE. As a 4-bay hybrid SATA/NVMe NAS it remains capable, and ASUSTOR still lists it as Generally Available.",
      "bestFor": "4-bay hybrid storage with NVMe cache or pool on a 2.5GbE network.",
      "notFor": "Buyers with 5GbE or 10GbE networks who can stretch to the Gen2+ model."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Memory upgradeable to 16GB",
      "Optional PCIe 10GbE card supported"
    ],
    "considerations": [
      "Dual 2.5GbE only as standard",
      "Gen2+ v2 sibling offers dual 5GbE in the same chassis class"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6704T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6704T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6704T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the AS6704T discontinued?",
        "answer": "No. ASUSTOR's product status page lists it as Generally Available alongside the Gen2+ v2 model; the difference is networking speed, not support status."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "Optional PCIe 10GbE card supported",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "35W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6704t.jpg",
      "alt_text": "ASUSTOR Lockerstor 4 Gen2 (AS6704T) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS67/t12_AS6704T.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 6 Gen2 (AS6706T)",
    "model": "AS6706T",
    "slug": "asustor-as6706t",
    "typeSlug": "nas-device",
    "tagline": "6-bay Intel NAS with four M.2 slots and dual 2.5GbE.",
    "description": "The AS6706T is a 6-bay Lockerstor Gen2 with an Intel Celeron N5105, four M.2 NVMe slots, dual 2.5GbE and HDMI output. The Gen2+ v2 sibling remains current alongside it with faster 5GbE networking.",
    "verdict": {
      "headline": "Still current, but check the Gen2+ sibling first",
      "recommendation": "We would choose the AS6706T only if its price clearly undercuts the Gen2+ v2 version, which adds dual 5GbE. As a 6-bay hybrid SATA/NVMe NAS it remains capable, and ASUSTOR still lists it as Generally Available.",
      "bestFor": "6-bay hybrid storage with NVMe cache or pool on a 2.5GbE network.",
      "notFor": "Buyers with 5GbE or 10GbE networks who can stretch to the Gen2+ model."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Memory upgradeable to 16GB",
      "Optional PCIe 10GbE card supported"
    ],
    "considerations": [
      "Dual 2.5GbE only as standard",
      "Gen2+ v2 sibling offers dual 5GbE in the same chassis class"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6706T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6706T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6706T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the AS6706T discontinued?",
        "answer": "No. ASUSTOR's product status page lists it as Generally Available alongside the Gen2+ v2 model; the difference is networking speed, not support status."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "Optional PCIe 10GbE card supported",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "48.5W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6706t.jpg",
      "alt_text": "ASUSTOR Lockerstor 6 Gen2 (AS6706T) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/AS67/t12_AS6706T.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 2 Gen2+ (AS6702T v2)",
    "model": "AS6702T v2",
    "slug": "asustor-as6702t-v2",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with dual 5GbE and four PCIe 3.0 M.2 slots.",
    "description": "The AS6702T v2 is the Gen2+ refresh of the Lockerstor 2: Intel Celeron N5105, four PCIe 3.0 M.2 NVMe slots and dual 5GbE networking. The earlier Gen2 model remains current with dual 2.5GbE, so check the exact model code before ordering.",
    "verdict": {
      "headline": "Our pick in the Lockerstor line for most buyers",
      "recommendation": "We recommend the AS6702T v2 over the Gen2 version because dual 5GbE removes the network bottleneck for NVMe-backed workloads. Note the PCIe condition before planning a 10GbE card and four M.2 drives at the same time.",
      "bestFor": "2-bay hybrid SATA/NVMe storage on 5GbE home or office networks.",
      "notFor": "Users who need dual 10GbE as standard; Lockerstor Gen3 covers that."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Four PCIe 3.0 M.2 NVMe slots",
      "Memory upgradeable to 16GB"
    ],
    "considerations": [
      "10GbE PCIe card not supported on the 2-bay v2 model",
      "N5105 processor is modest for many simultaneous virtual machines"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6702T v2 to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "PCIe 10GbE expansion condition: 10GbE PCIe card not supported on the 2-bay v2 model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6702T v2?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6702T v2?",
        "answer": "Supported options are Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "How does the AS6702T v2 differ from the Gen2 model?",
        "answer": "Networking is the headline change: dual 5GbE instead of dual 2.5GbE, with PCIe 3.0 M.2 slots. Both generations remain Generally Available, so compare prices on the exact model code."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280 (PCIe 3.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps), 1 x USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "10GbE PCIe card not supported on the 2-bay v2 model",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR ADM 5.1 datasheet (Gen2+ specifications)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/Datasheet_ADM5_1_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet covering Lockerstor Gen2+ hardware."
      }
    ],
    "media": {
      "filename": "asustor-as6702t-v2.jpg",
      "alt_text": "ASUSTOR Lockerstor 2 Gen2+ (AS6702T v2) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6702Tv2/AS6702Tv2_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 4 Gen2+ (AS6704T v2)",
    "model": "AS6704T v2",
    "slug": "asustor-as6704t-v2",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with dual 5GbE and four PCIe 3.0 M.2 slots.",
    "description": "The AS6704T v2 is the Gen2+ refresh of the Lockerstor 4: Intel Celeron N5105, four PCIe 3.0 M.2 NVMe slots and dual 5GbE networking. The earlier Gen2 model remains current with dual 2.5GbE, so check the exact model code before ordering.",
    "verdict": {
      "headline": "Our pick in the Lockerstor line for most buyers",
      "recommendation": "We recommend the AS6704T v2 over the Gen2 version because dual 5GbE removes the network bottleneck for NVMe-backed workloads. Note the PCIe condition before planning a 10GbE card and four M.2 drives at the same time.",
      "bestFor": "4-bay hybrid SATA/NVMe storage on 5GbE home or office networks.",
      "notFor": "Users who need dual 10GbE as standard; Lockerstor Gen3 covers that."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Four PCIe 3.0 M.2 NVMe slots",
      "Memory upgradeable to 16GB"
    ],
    "considerations": [
      "Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard",
      "N5105 processor is modest for many simultaneous virtual machines"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6704T v2 to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "PCIe 10GbE expansion condition: Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6704T v2?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6704T v2?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "How does the AS6704T v2 differ from the Gen2 model?",
        "answer": "Networking is the headline change: dual 5GbE instead of dual 2.5GbE, with PCIe 3.0 M.2 slots. Both generations remain Generally Available, so compare prices on the exact model code."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280 (PCIe 3.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps), 1 x USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR ADM 5.1 datasheet (Gen2+ specifications)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/Datasheet_ADM5_1_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet covering Lockerstor Gen2+ hardware."
      },
      {
        "title": "ASUSTOR AS6704T v2 product page",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/?p_id=95",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official Lockerstor 4 Gen2+ product page."
      }
    ],
    "media": {
      "filename": "asustor-as6704t-v2.jpg",
      "alt_text": "ASUSTOR Lockerstor 4 Gen2+ (AS6704T v2) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6704Tv2/AS6704Tv2_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 6 Gen2+ (AS6706T v2)",
    "model": "AS6706T v2",
    "slug": "asustor-as6706t-v2",
    "typeSlug": "nas-device",
    "tagline": "6-bay Intel NAS with dual 5GbE and four PCIe 3.0 M.2 slots.",
    "description": "The AS6706T v2 is the Gen2+ refresh of the Lockerstor 6: Intel Celeron N5105, four PCIe 3.0 M.2 NVMe slots and dual 5GbE networking. The earlier Gen2 model remains current with dual 2.5GbE, so check the exact model code before ordering.",
    "verdict": {
      "headline": "Our pick in the Lockerstor line for most buyers",
      "recommendation": "We recommend the AS6706T v2 over the Gen2 version because dual 5GbE removes the network bottleneck for NVMe-backed workloads. Note the PCIe condition before planning a 10GbE card and four M.2 drives at the same time.",
      "bestFor": "6-bay hybrid SATA/NVMe storage on 5GbE home or office networks.",
      "notFor": "Users who need dual 10GbE as standard; Lockerstor Gen3 covers that."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Four PCIe 3.0 M.2 NVMe slots",
      "Memory upgradeable to 16GB"
    ],
    "considerations": [
      "Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard",
      "N5105 processor is modest for many simultaneous virtual machines"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6706T v2 to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "PCIe 10GbE expansion condition: Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6706T v2?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6706T v2?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "How does the AS6706T v2 differ from the Gen2 model?",
        "answer": "Networking is the headline change: dual 5GbE instead of dual 2.5GbE, with PCIe 3.0 M.2 slots. Both generations remain Generally Available, so compare prices on the exact model code."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280 (PCIe 3.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2 (10Gbps), 1 x USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie",
        "label": "PCIe expansion",
        "value": "Optional PCIe 10GbE card supported; fitting it can require removing the M.2 daughterboard",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR ADM 5.1 datasheet (Gen2+ specifications)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/Datasheet_ADM5_1_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet covering Lockerstor Gen2+ hardware."
      }
    ],
    "media": {
      "filename": "asustor-as6706t-v2.jpg",
      "alt_text": "ASUSTOR Lockerstor 6 Gen2+ (AS6706T v2) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6706Tv2/AS6706Tv2_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Flashstor 6 (FS6706T)",
    "model": "FS6706T",
    "slug": "asustor-fs6706t",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with six M.2 NVMe slots and dual 2.5GbE.",
    "description": "The FS6706T is an all-flash Flashstor with six M.2 NVMe slots, an Intel Celeron N5105, 4GB of memory upgradeable to 16GB, dual 2.5GbE, HDMI and S/PDIF audio output. There are no SATA bays.",
    "verdict": {
      "headline": "Quiet all-flash storage for smaller libraries",
      "recommendation": "We would choose the FS6706T for a silent, compact all-flash NAS where dual 2.5GbE is fast enough. If your network is 10GbE, the Flashstor 12 Pro is the better match.",
      "bestFor": "Silent home-office storage, photo libraries and app hosting on NVMe only.",
      "notFor": "Anyone needing SATA HDD capacity or 10GbE networking."
    },
    "strengths": [
      "Six M.2 NVMe slots, no spinning drives",
      "HDMI and S/PDIF outputs",
      "Low 18.2W operating power claim"
    ],
    "considerations": [
      "No SATA bays",
      "Dual 2.5GbE caps NVMe throughput",
      "4GB fitted memory"
    ],
    "setup": [
      "Fit compatible drives and connect the FS6706T to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the FS6706T?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the FS6706T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I fit SATA drives in the FS6706T?",
        "answer": "No. It is M.2 NVMe only; there are no SATA bays. Budget for NVMe SSDs and check ASUSTOR's M.2 compatibility guidance."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "6 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2, 2 x USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI and S/PDIF",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "18.2W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-fs6706t.jpg",
      "alt_text": "ASUSTOR Flashstor 6 (FS6706T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/FS6706T/FS6706T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Flashstor 12 Pro (FS6712X)",
    "model": "FS6712X",
    "slug": "asustor-fs6712x",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with twelve M.2 NVMe slots and 10GbE.",
    "description": "The FS6712X packs twelve M.2 NVMe slots and a single 10GbE port around an Intel Celeron N5105 with 4GB of memory upgradeable to 16GB, plus HDMI and S/PDIF outputs.",
    "verdict": {
      "headline": "Our pick for a 10GbE all-flash NAS at this class",
      "recommendation": "We recommend the FS6712X where you want twelve NVMe slots and 10GbE without moving to the Ryzen-based Flashstor Gen2. Upgrade the memory if you plan virtual machines.",
      "bestFor": "Creators and home labs wanting silent all-flash storage over 10GbE.",
      "notFor": "Users needing SATA capacity, ECC memory or dual 10GbE."
    },
    "strengths": [
      "Twelve M.2 NVMe slots",
      "Single 10GbE port",
      "HDMI and S/PDIF outputs"
    ],
    "considerations": [
      "4GB fitted memory is low for this class",
      "Single network port, no redundancy or aggregation partner"
    ],
    "setup": [
      "Fit compatible drives and connect the FS6712X to your network using a single 10GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the FS6712X?",
        "answer": "It connects over a single 10GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the FS6712X?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the FS6712X support ECC memory?",
        "answer": "ECC support was not confirmed from official sources for this model, so treat it as Unknown. The Flashstor Gen2 models are the ECC route in this range."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5105 quad-core 2.0-2.9GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4-2933, upgradeable to 16GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "12 x M.2 NVMe 2280",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Gen 2, 2 x USB 2.0",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI and S/PDIF",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "26W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-fs6712x.jpg",
      "alt_text": "ASUSTOR Flashstor 12 Pro (FS6712X) front product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/FS67/t693.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Flashstor 6 Gen2 (FS6806X)",
    "model": "FS6806X",
    "slug": "asustor-fs6806x",
    "typeSlug": "nas-device",
    "tagline": "Ryzen all-flash NAS with six PCIe 4.0 M.2 slots and 10GbE.",
    "description": "The FS6806X uses an AMD Ryzen V3C14 quad-core processor with 8GB of DDR5-4800 memory upgradeable to 64GB, six PCIe 4.0 M.2 slots, a single 10GbE port and dual USB4 Type-C. There is no HDMI output.",
    "verdict": {
      "headline": "Fast all-flash NAS, with an ECC question to check",
      "recommendation": "We recommend the FS6806X for high-throughput all-flash work, but confirm the installed memory: ASUSTOR states ECC is supported while the ECC status of the fitted 8GB was not confirmed in official sources we checked.",
      "bestFor": "10GbE all-flash storage for editing, databases and virtualisation.",
      "notFor": "Users who need HDMI output or guaranteed ECC memory out of the box."
    },
    "strengths": [
      "AMD Ryzen V3C14 quad-core processor",
      "Six PCIe 4.0 M.2 slots",
      "Memory upgradeable to 64GB DDR5"
    ],
    "considerations": [
      "No HDMI output",
      "Installed-RAM ECC status unconfirmed (Unknown)",
      "Single 10GbE port"
    ],
    "setup": [
      "Fit compatible drives and connect the FS6806X to your network using a single 10GbE port.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "USB4 ports are not a general PC/Mac host-to-host networking path on this AMD platform; use Ethernet for NAS access."
    ],
    "faqs": [
      {
        "question": "What network do I need for the FS6806X?",
        "answer": "It connects over a single 10GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the FS6806X?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the FS6806X come with ECC memory fitted?",
        "answer": "Unknown. ASUSTOR states ECC memory is supported and the ceiling is 64GB, but the ECC status of the pre-installed 8GB was not confirmed from official sources."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5-4800, upgradeable to 64GB; ECC supported, fitted-module ECC status unconfirmed",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "6 x M.2 NVMe (PCIe 4.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "17.9W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR FS6806X product page",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com//product?p_id=90",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official Flashstor 6 Gen2 product page."
      }
    ],
    "media": {
      "filename": "asustor-fs6806x.jpg",
      "alt_text": "ASUSTOR Flashstor 6 Gen2 (FS6806X) three-quarter product photo from the manufacturer",
      "source_name": "ASUSTOR official product page",
      "original_url": "https://www.asustor.com/images/feature/content_img/FS68/banner_model.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Flashstor 12 Gen2 (FS6812X)",
    "model": "FS6812X",
    "slug": "asustor-fs6812x",
    "typeSlug": "nas-device",
    "tagline": "Ryzen all-flash NAS with twelve M.2 slots, ECC memory and dual 10GbE.",
    "description": "The FS6812X combines an AMD Ryzen V3C14 with 16GB of ECC DDR5-4800 upgradeable to 64GB, twelve M.2 slots across PCIe 4.0 and 3.0, and dual 10GbE. There is no HDMI output.",
    "verdict": {
      "headline": "Our flagship pick for all-flash ASUSTOR storage",
      "recommendation": "We recommend the FS6812X where ECC memory, dual 10GbE and twelve NVMe slots matter. It is overkill for simple file storage; the FS6712X covers lighter all-flash needs.",
      "bestFor": "Professional all-flash storage, virtualisation and multi-user 10GbE workflows.",
      "notFor": "Home users who need HDMI output or SATA capacity."
    },
    "strengths": [
      "16GB ECC DDR5 fitted, upgradeable to 64GB",
      "Dual 10GbE ports",
      "Twelve M.2 NVMe slots"
    ],
    "considerations": [
      "No HDMI output",
      "Premium class pricing",
      "NVMe-only capacity costs more per terabyte than HDDs"
    ],
    "setup": [
      "Fit compatible drives and connect the FS6812X to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "USB4 ports are not a general PC/Mac host-to-host networking path on this AMD platform; use Ethernet for NAS access."
    ],
    "faqs": [
      {
        "question": "What network do I need for the FS6812X?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the FS6812X?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the FS6812X connect directly to a PC over USB4?",
        "answer": "Do not plan on USB4 host-to-host networking: on this AMD platform it is not a general PC/Mac network path. Use the dual 10GbE ports for fast direct or switched connections."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB ECC DDR5-4800, upgradeable to 64GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "12 x M.2 NVMe (PCIe 4.0 and PCIe 3.0 slots)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "33.2W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-fs6812x.jpg",
      "alt_text": "ASUSTOR Flashstor 12 Gen2 (FS6812X) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/FS6812X/FS6812X_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 4 Gen3 (AS6804T)",
    "model": "AS6804T",
    "slug": "asustor-as6804t",
    "typeSlug": "nas-device",
    "tagline": "4-bay Ryzen NAS with ECC memory, dual 5GbE and dual 10GbE.",
    "description": "The AS6804T is a 4-bay Lockerstor Gen3 with an AMD Ryzen V3C14, 16GB of ECC DDR5-4800 upgradeable to 64GB, four PCIe 4.0 M.2 slots, dual 5GbE plus dual 10GbE and dual USB4. There is no HDMI output, and hardware transcoding is Unknown.",
    "verdict": {
      "headline": "Our pick for serious SMB and creator storage",
      "recommendation": "We recommend the AS6804T where ECC memory and dual 10GbE justify the premium class. Plan around two conditions: an optional 10GbE NIC can require removing the M.2 daughterboard, and USB4 is not a general PC/Mac host networking path.",
      "bestFor": "4-bay business or creator storage with ECC memory and 10GbE networking.",
      "notFor": "Users who need HDMI output or confirmed hardware transcoding for media apps."
    },
    "strengths": [
      "16GB ECC DDR5 fitted, upgradeable to 64GB",
      "Dual 5GbE plus dual 10GbE networking",
      "Four PCIe 4.0 M.2 slots"
    ],
    "considerations": [
      "No HDMI output; hardware transcoding Unknown",
      "Optional 10GbE NIC fitting can require removing the M.2 daughterboard",
      "USB4 is not general PC/Mac host-to-host networking"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6804T to your network using dual 5GbE and dual 10GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "Optional 10GbE NIC installation can require removal of the M.2 daughterboard, so plan M.2 and NIC use together before buying.",
      "USB4 is not general PC/Mac host-to-host networking on this AMD V3000 platform; use Ethernet for NAS access.",
      "Hardware transcoding is Unknown for this model; do not assume media-app hardware acceleration."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6804T?",
        "answer": "It connects over dual 5GbE and dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6804T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS6804T support hardware transcoding?",
        "answer": "Unknown. ASUSTOR does not confirm a hardware transcoding path for this Ryzen model and there is no HDMI output, so plan media serving around direct play or a separate player."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB ECC DDR5-4800, upgradeable to 64GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe (PCIe 4.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE and 2 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "Unknown - not confirmed from official sources; no HDMI output",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "34W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6804t.jpg",
      "alt_text": "ASUSTOR Lockerstor 4 Gen3 (AS6804T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6804T/AS6804T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 6 Gen3 (AS6806T)",
    "model": "AS6806T",
    "slug": "asustor-as6806t",
    "typeSlug": "nas-device",
    "tagline": "6-bay Ryzen NAS with ECC memory, dual 5GbE and dual 10GbE.",
    "description": "The AS6806T is a 6-bay Lockerstor Gen3 with an AMD Ryzen V3C14, 16GB of ECC DDR5-4800 upgradeable to 64GB, four PCIe 4.0 M.2 slots, dual 5GbE plus dual 10GbE and dual USB4. There is no HDMI output, and hardware transcoding is Unknown.",
    "verdict": {
      "headline": "Our pick for serious SMB and creator storage",
      "recommendation": "We recommend the AS6806T where ECC memory and dual 10GbE justify the premium class. Plan around two conditions: an optional 10GbE NIC can require removing the M.2 daughterboard, and USB4 is not a general PC/Mac host networking path.",
      "bestFor": "6-bay business or creator storage with ECC memory and 10GbE networking.",
      "notFor": "Users who need HDMI output or confirmed hardware transcoding for media apps."
    },
    "strengths": [
      "16GB ECC DDR5 fitted, upgradeable to 64GB",
      "Dual 5GbE plus dual 10GbE networking",
      "Four PCIe 4.0 M.2 slots"
    ],
    "considerations": [
      "No HDMI output; hardware transcoding Unknown",
      "Optional 10GbE NIC fitting can require removing the M.2 daughterboard",
      "USB4 is not general PC/Mac host-to-host networking"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6806T to your network using dual 5GbE and dual 10GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "Optional 10GbE NIC installation can require removal of the M.2 daughterboard, so plan M.2 and NIC use together before buying.",
      "USB4 is not general PC/Mac host-to-host networking on this AMD V3000 platform; use Ethernet for NAS access.",
      "Hardware transcoding is Unknown for this model; do not assume media-app hardware acceleration."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6806T?",
        "answer": "It connects over dual 5GbE and dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6806T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS6806T support hardware transcoding?",
        "answer": "Unknown. ASUSTOR does not confirm a hardware transcoding path for this Ryzen model and there is no HDMI output, so plan media serving around direct play or a separate player."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB ECC DDR5-4800, upgradeable to 64GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe (PCIe 4.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE and 2 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "Unknown - not confirmed from official sources; no HDMI output",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "45W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      },
      {
        "title": "ASUSTOR AS6806T product page",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/product/?p_id=87",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official Lockerstor 6 Gen3 product page."
      }
    ],
    "media": {
      "filename": "asustor-as6806t.jpg",
      "alt_text": "ASUSTOR Lockerstor 6 Gen3 (AS6806T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6806T/AS6806T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 8 Gen3 (AS6808T)",
    "model": "AS6808T",
    "slug": "asustor-as6808t",
    "typeSlug": "nas-device",
    "tagline": "8-bay Ryzen NAS with ECC memory, dual 5GbE and dual 10GbE.",
    "description": "The AS6808T is a 8-bay Lockerstor Gen3 with an AMD Ryzen V3C14, 16GB of ECC DDR5-4800 upgradeable to 64GB, four PCIe 4.0 M.2 slots, dual 5GbE plus dual 10GbE and dual USB4. There is no HDMI output, and hardware transcoding is Unknown.",
    "verdict": {
      "headline": "Our pick for serious SMB and creator storage",
      "recommendation": "We recommend the AS6808T where ECC memory and dual 10GbE justify the premium class. Plan around two conditions: an optional 10GbE NIC can require removing the M.2 daughterboard, and USB4 is not a general PC/Mac host networking path.",
      "bestFor": "8-bay business or creator storage with ECC memory and 10GbE networking.",
      "notFor": "Users who need HDMI output or confirmed hardware transcoding for media apps."
    },
    "strengths": [
      "16GB ECC DDR5 fitted, upgradeable to 64GB",
      "Dual 5GbE plus dual 10GbE networking",
      "Four PCIe 4.0 M.2 slots"
    ],
    "considerations": [
      "No HDMI output; hardware transcoding Unknown",
      "Optional 10GbE NIC fitting can require removing the M.2 daughterboard",
      "USB4 is not general PC/Mac host-to-host networking"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6808T to your network using dual 5GbE and dual 10GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "Optional 10GbE NIC installation can require removal of the M.2 daughterboard, so plan M.2 and NIC use together before buying.",
      "USB4 is not general PC/Mac host-to-host networking on this AMD V3000 platform; use Ethernet for NAS access.",
      "Hardware transcoding is Unknown for this model; do not assume media-app hardware acceleration."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6808T?",
        "answer": "It connects over dual 5GbE and dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6808T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS6808T support hardware transcoding?",
        "answer": "Unknown. ASUSTOR does not confirm a hardware transcoding path for this Ryzen model and there is no HDMI output, so plan media serving around direct play or a separate player."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB ECC DDR5-4800, upgradeable to 64GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "8 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe (PCIe 4.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE and 2 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "Unknown - not confirmed from official sources; no HDMI output",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "58.5W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6808t.jpg",
      "alt_text": "ASUSTOR Lockerstor 8 Gen3 (AS6808T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6808T/AS6808T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Lockerstor 10 Gen3 (AS6810T)",
    "model": "AS6810T",
    "slug": "asustor-as6810t",
    "typeSlug": "nas-device",
    "tagline": "10-bay Ryzen NAS with ECC memory, dual 5GbE and dual 10GbE.",
    "description": "The AS6810T is a 10-bay Lockerstor Gen3 with an AMD Ryzen V3C14, 16GB of ECC DDR5-4800 upgradeable to 64GB, four PCIe 4.0 M.2 slots, dual 5GbE plus dual 10GbE and dual USB4. There is no HDMI output, and hardware transcoding is Unknown.",
    "verdict": {
      "headline": "Our pick for serious SMB and creator storage",
      "recommendation": "We recommend the AS6810T where ECC memory and dual 10GbE justify the premium class. Plan around two conditions: an optional 10GbE NIC can require removing the M.2 daughterboard, and USB4 is not a general PC/Mac host networking path.",
      "bestFor": "10-bay business or creator storage with ECC memory and 10GbE networking.",
      "notFor": "Users who need HDMI output or confirmed hardware transcoding for media apps."
    },
    "strengths": [
      "16GB ECC DDR5 fitted, upgradeable to 64GB",
      "Dual 5GbE plus dual 10GbE networking",
      "Four PCIe 4.0 M.2 slots"
    ],
    "considerations": [
      "No HDMI output; hardware transcoding Unknown",
      "Optional 10GbE NIC fitting can require removing the M.2 daughterboard",
      "USB4 is not general PC/Mac host-to-host networking"
    ],
    "setup": [
      "Fit compatible drives and connect the AS6810T to your network using dual 5GbE and dual 10GbE ports.",
      "Power on and complete first-time setup in ADM, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs ASUSTOR ADM; internal volumes use ext4 or Btrfs depending on the array you create.",
      "Use drives from ASUSTOR's compatibility list; unlisted drives are not guaranteed to work.",
      "Surveillance camera licence counts for this model were not confirmed from official sources, so camera compatibility is Unknown until checked in ADM.",
      "M.2 NVMe slots can be used for cache or a storage pool depending on ADM configuration; check the current ADM rules before buying SSDs.",
      "Optional 10GbE NIC installation can require removal of the M.2 daughterboard, so plan M.2 and NIC use together before buying.",
      "USB4 is not general PC/Mac host-to-host networking on this AMD V3000 platform; use Ethernet for NAS access.",
      "Hardware transcoding is Unknown for this model; do not assume media-app hardware acceleration."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS6810T?",
        "answer": "It connects over dual 5GbE and dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS6810T?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the AS6810T support hardware transcoding?",
        "answer": "Unknown. ASUSTOR does not confirm a hardware transcoding path for this Ryzen model and there is no HDMI output, so plan media serving around direct play or a separate player."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen V3C14 quad-core 2.3-3.8GHz",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB ECC DDR5-4800, upgradeable to 64GB",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "10 x 2.5/3.5-inch SATA",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe (PCIe 4.0)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE and 2 x 10GbE",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 Gen 2, 2 x USB4 Type-C",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "None",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years (per ASUSTOR product status page)",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "Unknown - not confirmed from official sources; no HDMI output",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power consumption",
        "value": "68W in operation",
        "sourceTitle": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "sourceUrl": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR 2026 All Product Comparison (datasheet)",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/materials/datasheet/2026_All_Product_Comparison_Global_ENG.pdf",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official comparison datasheet used for hardware specifications."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as6810t.jpg",
      "alt_text": "ASUSTOR Lockerstor 10 Gen3 (AS6810T) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS6810T/AS6810T_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "asustor",
    "name": "ASUSTOR Xpanstor 4 (AS5004U)",
    "model": "AS5004U",
    "slug": "asustor-as5004u",
    "typeSlug": "storage-expansion-unit",
    "tagline": "4-bay USB expansion enclosure for compatible ASUSTOR NAS units.",
    "description": "The AS5004U Xpanstor 4 is a 4-bay expansion enclosure that connects to a host NAS over USB 3.2 Gen 2 Type-C at 10Gbps, with its own Single, JBOD and RAID 0/1/5/6/10 modes and MyArchive support. It is not a standalone NAS.",
    "verdict": {
      "headline": "Capacity expansion, with one hard limit",
      "recommendation": "We recommend the AS5004U only as expansion for a compatible ASUSTOR NAS. The key condition: drives in the expansion unit cannot join the host NAS internal RAID array, so plan it as a separate volume.",
      "bestFor": "ASUSTOR owners who need four extra bays as a separate storage pool or archive.",
      "notFor": "Anyone expecting a standalone NAS or a single RAID array spanning host and expansion drives."
    },
    "strengths": [
      "Four hot-swap 2.5/3.5-inch bays",
      "USB 3.2 Gen 2 Type-C 10Gbps host link, backward compatible with Gen 1",
      "Sleeps with the host NAS"
    ],
    "considerations": [
      "Not a standalone NAS; requires a compatible host",
      "Expansion drives cannot join the host internal RAID array"
    ],
    "setup": [
      "Confirm your ASUSTOR host NAS supports the Xpanstor 4 before ordering.",
      "Fit drives from ASUSTOR's compatibility list into the four hot-swap bays.",
      "Connect the USB 3.2 Gen 2 Type-C cable to the host NAS.",
      "Create a separate volume on the expansion unit in ADM; it cannot join the host internal RAID array.",
      "Set up backup for the expansion volume; RAID alone is not a backup."
    ],
    "compatibilityNotes": [
      "Requires a compatible ASUSTOR host NAS; it has no network port or standalone operating system.",
      "Expansion drives cannot join the host NAS internal RAID array; the unit forms its own volume.",
      "Use drives from ASUSTOR's compatibility list for both host and expansion unit."
    ],
    "faqs": [
      {
        "question": "What network do I need for the AS5004U?",
        "answer": "It connects over a USB-C host link (no Ethernet port). Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the AS5004U?",
        "answer": "Supported options are Single, JBOD, RAID 0, 1, 5, 6 or 10 within the expansion unit. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the AS5004U work without a NAS?",
        "answer": "No. It is an expansion enclosure that connects to a compatible ASUSTOR NAS over USB-C; it cannot serve files on its own."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA, hot-swap",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "host_interface",
        "label": "Host interface",
        "value": "USB 3.2 Gen 2 Type-C (10Gbps), backward compatible with USB 3.2 Gen 1",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "features",
        "label": "Features",
        "value": "MyArchive support; sleeps with host NAS",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "flash",
        "label": "Flash memory",
        "value": "32MB",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "ASUSTOR Xpanstor 4 launch news",
        "sourceUrl": "https://www.asustor.com/news/news_detail?id=31103",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR Xpanstor 4 launch news",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/news/news_detail?id=31103",
        "source_type": "press_release",
        "accessed_at": "2026-12-24",
        "notes": "Official launch announcement for the AS5004U expansion unit."
      },
      {
        "title": "ASUSTOR product support status",
        "publisher": "ASUSTOR",
        "url": "https://www.asustor.com/en/product/status",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Lists this model as Generally Available with software/technical support; regional retail stock is not shown."
      }
    ],
    "media": {
      "filename": "asustor-as5004u.jpg",
      "alt_text": "ASUSTOR Xpanstor 4 (AS5004U) product photo",
      "source_name": "ASUSTOR official website",
      "original_url": "https://www.asustor.com//images/product_img/AS5004U/AS5004U_F.png",
      "licence": "ASUSTOR Terms of Use - all site content protected by copyright",
      "licence_evidence_url": "https://www.asustor.com/terms_of_use",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F2-213",
    "model": "F2-213",
    "slug": "terramaster-f2-213",
    "typeSlug": "nas-device",
    "tagline": "2-bay ARM NAS with 4GB memory, 2.5GbE and TOS 7.",
    "description": "The F2-213 is a 2-bay TerraMaster NAS with a Rockchip RK3576 octa-core processor, 4GB of LPDDR5 memory, a single 2.5GbE port, HDMI and a microSD slot, running TOS 7. There are no M.2 slots.",
    "verdict": {
      "headline": "Entry TOS 7 storage without NVMe options",
      "recommendation": "We would choose the F2-213 for basic 2-bay home storage on TOS 7. The fixed 4GB memory and lack of M.2 slots mean app-heavy or cache-accelerated use belongs on the Intel models.",
      "bestFor": "Home backup and file storage needing 2 bays and 2.5GbE speed.",
      "notFor": "Users who need M.2 cache, memory upgrades or confirmed heavy Docker/VM workloads."
    },
    "strengths": [
      "TOS 7 as standard on the official product page",
      "2.5GbE networking and HDMI output",
      "TRAID flexible array support"
    ],
    "considerations": [
      "4GB memory is fixed",
      "No M.2 slots",
      "ARM platform: check app availability per application"
    ],
    "setup": [
      "Fit compatible drives and connect the F2-213 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "No M.2 slots on this model, so Hyper Cache and flash pools are not available."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F2-213?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F2-213?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I upgrade the memory in the F2-213?",
        "answer": "No. The 4GB LPDDR5 memory is fixed, which is why we position this model for storage and backup rather than virtualisation."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Rockchip RK3576 octa-core (4x Cortex-A72 + 4x Cortex-A53)",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB LPDDR5 (fixed)",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB-A 5Gbps, 1 x USB-C 5Gbps, microSD slot",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "64TB raw (32TB per drive basis)",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "21.9 dB(A) claimed",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F2-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-213",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F2-213 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f2-213",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f2-213.jpg",
      "alt_text": "TerraMaster F2-213 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F2-21301.jpg?v=1796628099",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-213",
    "model": "F4-213",
    "slug": "terramaster-f4-213",
    "typeSlug": "nas-device",
    "tagline": "4-bay ARM NAS with 4GB memory, 2.5GbE and TOS 7.",
    "description": "The F4-213 is a 4-bay TerraMaster NAS with a Rockchip RK3576 octa-core processor, 4GB of LPDDR5 memory, a single 2.5GbE port, HDMI and a microSD slot, running TOS 7. There are no M.2 slots.",
    "verdict": {
      "headline": "Entry TOS 7 storage without NVMe options",
      "recommendation": "We would choose the F4-213 for basic 4-bay home storage on TOS 7. The fixed 4GB memory and lack of M.2 slots mean app-heavy or cache-accelerated use belongs on the Intel models.",
      "bestFor": "Home backup and file storage needing 4 bays and 2.5GbE speed.",
      "notFor": "Users who need M.2 cache, memory upgrades or confirmed heavy Docker/VM workloads."
    },
    "strengths": [
      "TOS 7 as standard on the official product page",
      "2.5GbE networking and HDMI output",
      "TRAID flexible array support"
    ],
    "considerations": [
      "4GB memory is fixed",
      "No M.2 slots",
      "ARM platform: check app availability per application"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-213 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "No M.2 slots on this model, so Hyper Cache and flash pools are not available."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-213?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-213?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I upgrade the memory in the F4-213?",
        "answer": "No. The 4GB LPDDR5 memory is fixed, which is why we position this model for storage and backup rather than virtualisation."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Rockchip RK3576 octa-core (4x Cortex-A72 + 4x Cortex-A53)",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB LPDDR5 (fixed)",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB-A 5Gbps, 1 x USB-C 5Gbps, microSD slot",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "128TB raw (32TB per drive basis)",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "21.9 dB(A) claimed",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F4-213 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-213",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-213 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-213",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-213.jpg",
      "alt_text": "TerraMaster F4-213 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4-213_01_c3f4306c-1ed3-44dc-aff7-df8f0e299083.jpg?v=1796616187",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F2-425",
    "model": "F2-425",
    "slug": "terramaster-f2-425",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with 4GB memory and 2.5GbE.",
    "description": "The F2-425 is a 2-bay Intel Celeron N5095 NAS with 4GB of DDR4 memory and a single 2.5GbE port. There are no M.2 slots.",
    "verdict": {
      "headline": "Intel entry model, but memory is the limit",
      "recommendation": "We would choose the F2-425 where Intel app compatibility matters at an entry price. With 4GB of memory and no M.2 slots, the Plus models are the better long-term buy for most homes.",
      "bestFor": "2-bay home storage with Intel hardware transcoding support in TOS.",
      "notFor": "Users who need NVMe cache or more memory for containers and VMs."
    },
    "strengths": [
      "Intel Celeron N5095 quad-core processor",
      "Hardware transcoding engine in TOS specification",
      "TRAID flexible arrays"
    ],
    "considerations": [
      "Only 4GB memory",
      "No M.2 slots",
      "Single 2.5GbE port"
    ],
    "setup": [
      "Fit compatible drives and connect the F2-425 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "No M.2 slots on this model, so Hyper Cache and flash pools are not available."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F2-425?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F2-425?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the F2-425 have M.2 slots?",
        "answer": "No. If you want NVMe cache or a flash pool, choose a Plus or 424-series model instead."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5095 quad-core",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "60TB raw (30TB per drive basis)",
        "sourceTitle": "TerraMaster F2-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F2-425 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f2-425",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f2-425.jpg",
      "alt_text": "TerraMaster F2-425 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F2-425.jpg?v=1761269324",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-425",
    "model": "F4-425",
    "slug": "terramaster-f4-425",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with 4GB memory and 2.5GbE.",
    "description": "The F4-425 is a 4-bay Intel Celeron N5095 NAS with 4GB of DDR4 memory and a single 2.5GbE port. There are no M.2 slots.",
    "verdict": {
      "headline": "Intel entry model, but memory is the limit",
      "recommendation": "We would choose the F4-425 where Intel app compatibility matters at an entry price. With 4GB of memory and no M.2 slots, the Plus models are the better long-term buy for most homes.",
      "bestFor": "4-bay home storage with Intel hardware transcoding support in TOS.",
      "notFor": "Users who need NVMe cache or more memory for containers and VMs."
    },
    "strengths": [
      "Intel Celeron N5095 quad-core processor",
      "Hardware transcoding engine in TOS specification",
      "TRAID flexible arrays"
    ],
    "considerations": [
      "Only 4GB memory",
      "No M.2 slots",
      "Single 2.5GbE port"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-425 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "No M.2 slots on this model, so Hyper Cache and flash pools are not available."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-425?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-425?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the F4-425 have M.2 slots?",
        "answer": "No. If you want NVMe cache or a flash pool, choose a Plus or 424-series model instead."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Celeron N5095 quad-core",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB DDR4",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "120TB raw (30TB per drive basis)",
        "sourceTitle": "TerraMaster F4-425 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-425 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-425",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-425.jpg",
      "alt_text": "TerraMaster F4-425 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4-425_0fda051f-7f48-4e2a-930d-7bebb522f34a.jpg?v=1761269049",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F2-425 Plus",
    "model": "F2-425 Plus",
    "slug": "terramaster-f2-425-plus",
    "typeSlug": "nas-device",
    "tagline": "2-bay NAS with dual 5GbE and three M.2 slots; CPU variant matters.",
    "description": "The F2-425 Plus is sold in Intel N150 and N95 variants with different memory configurations, dual 5GbE networking and three M.2 NVMe slots alongside 2 SATA bays. Confirm the variant before ordering.",
    "verdict": {
      "headline": "Our pick in the 425 line - if you get the N150 variant",
      "recommendation": "We recommend the F2-425 Plus in its N150 variant for dual 5GbE and three M.2 slots at a home/SMB class. The N95 variant is a different specification, so never buy on the model name alone.",
      "bestFor": "2-bay home or small-office storage with 5GbE networking and NVMe cache or pool.",
      "notFor": "Buyers who cannot confirm which CPU/memory variant a listing contains."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Three M.2 NVMe slots",
      "TRAID flexible expansion"
    ],
    "considerations": [
      "CPU and memory vary by variant (N150 vs N95)",
      "M.2 slots are PCIe 3.0 x1, so per-drive NVMe speed is limited"
    ],
    "setup": [
      "Fit compatible drives and connect the F2-425 Plus to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F2-425 Plus?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F2-425 Plus?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Which F2-425 Plus variant should I buy?",
        "answer": "The N150 variant: it carries the stronger processor and, on the 4-bay, 16GB of DDR5. Confirm the variant name on the listing, because the N95 version is a lower specification."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N150 or Intel N95 quad-core (variant dependent)",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "N150 variant: 8GB DDR5; N95 variant: 8GB (memory type listings conflict - confirm with seller)",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "3 x M.2 NVMe (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "84TB raw including M.2 (official claim)",
        "sourceTitle": "TerraMaster F2-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-425-plus",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F2-425 Plus official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f2-425-plus",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official store page listing N150 and N95 variants and stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f2-425-plus.jpg",
      "alt_text": "TerraMaster F2-425 Plus product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F2-425_Plus_87af730c-8aca-4c60-b8bb-adabb6692e02.jpg?v=1761269278",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-425 Plus",
    "model": "F4-425 Plus",
    "slug": "terramaster-f4-425-plus",
    "typeSlug": "nas-device",
    "tagline": "4-bay NAS with dual 5GbE and three M.2 slots; CPU variant matters.",
    "description": "The F4-425 Plus is sold in Intel N150 and N95 variants with different memory configurations, dual 5GbE networking and three M.2 NVMe slots alongside 4 SATA bays. Confirm the variant before ordering.",
    "verdict": {
      "headline": "Our pick in the 425 line - if you get the N150 variant",
      "recommendation": "We recommend the F4-425 Plus in its N150 variant for dual 5GbE and three M.2 slots at a home/SMB class. The N95 variant is a different specification, so never buy on the model name alone.",
      "bestFor": "4-bay home or small-office storage with 5GbE networking and NVMe cache or pool.",
      "notFor": "Buyers who cannot confirm which CPU/memory variant a listing contains."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Three M.2 NVMe slots",
      "TRAID flexible expansion"
    ],
    "considerations": [
      "CPU and memory vary by variant (N150 vs N95)",
      "M.2 slots are PCIe 3.0 x1, so per-drive NVMe speed is limited"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-425 Plus to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-425 Plus?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-425 Plus?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Which F4-425 Plus variant should I buy?",
        "answer": "The N150 variant: it carries the stronger processor and, on the 4-bay, 16GB of DDR5. Confirm the variant name on the listing, because the N95 version is a lower specification."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N150 or Intel N95 quad-core (variant dependent)",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "N150 variant: 16GB DDR5; N95 variant: 8GB DDR4",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "3 x M.2 NVMe (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "144TB raw including M.2 (official claim)",
        "sourceTitle": "TerraMaster F4-425 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-plus",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-425 Plus official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-425-plus",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official store page listing N150 and N95 variants and stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-425-plus.jpg",
      "alt_text": "TerraMaster F4-425 Plus product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4-425_Plus_713cff33-1145-4287-94c0-63bc6e2386eb.jpg?v=1761268905",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-425 Pro",
    "model": "F4-425 Pro",
    "slug": "terramaster-f4-425-pro",
    "typeSlug": "nas-device",
    "tagline": "4-bay NAS with dual 5GbE, three M.2 slots and TOS 7; two CPU variants.",
    "description": "The F4-425 Pro is sold as an Intel Core i3-N305 variant with 8GB of memory and an Intel N350 variant with 16GB, both non-ECC SODIMM upgradeable to 32GB, with dual 5GbE, three M.2 slots and TOS 7.",
    "verdict": {
      "headline": "Strong 4-bay SMB NAS; variant decides the value",
      "recommendation": "We recommend the F4-425 Pro for small-business file services and containers, choosing the variant deliberately: N305 with 8GB or N350 with 16GB. Dual 5GbE and three M.2 slots are the shared strengths.",
      "bestFor": "Small-office storage, backup and light virtualisation on 5GbE networks.",
      "notFor": "Users who need ECC memory or dual 10GbE as standard."
    },
    "strengths": [
      "Dual 5GbE networking",
      "Three M.2 NVMe slots",
      "TOS 7 and a low 20.9 dB(A) noise claim"
    ],
    "considerations": [
      "CPU and memory vary by variant (N305/8GB vs N350/16GB)",
      "Non-ECC memory",
      "M.2 slots are PCIe 3.0 x1"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-425 Pro to your network using dual 5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-425 Pro?",
        "answer": "It connects over dual 5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-425 Pro?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "What is the difference between the F4-425 Pro variants?",
        "answer": "The N305 variant ships with 8GB of memory and the N350 variant with 16GB; both are non-ECC and upgradeable to 32GB. Confirm the variant before ordering."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-N305 or Intel N350 (variant dependent)",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB (N305 variant) or 16GB (N350 variant) non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "3 x M.2 NVMe (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 5GbE",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "120TB SATA raw basis; 152TB including M.2 claimed",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "20.9 dB(A) claimed",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F4-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-425-pro",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-425 Pro official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-425-pro",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official store page listing N305 and N350 variants."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-425-pro.jpg",
      "alt_text": "TerraMaster F4-425 Pro product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4-425-Pro-02.jpg?v=1783565456",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F6-425 Pro",
    "model": "F6-425 Pro",
    "slug": "terramaster-f6-425-pro",
    "typeSlug": "nas-device",
    "tagline": "6-bay creator NAS with dual 10GbE, Thunderbolt 4 and TOS 7.",
    "description": "The F6-425 Pro pairs an Intel Core i3-1315U 6-core processor with 8GB of DDR5 memory upgradeable to 64GB, six SATA bays, three M.2 slots, dual 10GbE and Thunderbolt 4 bridge connectivity under TOS 7.",
    "verdict": {
      "headline": "Our pick for creator teams on TerraMaster",
      "recommendation": "We recommend the F6-425 Pro for 4K editing workflows that need dual 10GbE plus a Thunderbolt 4 direct connection. TerraMaster states the Thunderbolt bridge supports roughly 10-20Gbps point-to-point without a switch.",
      "bestFor": "Video editing teams and creators needing fast shared storage and direct-connect access.",
      "notFor": "Users who need ECC memory or rackmount form factor."
    },
    "strengths": [
      "Dual 10GbE plus Thunderbolt 4 bridge",
      "Intel Core i3-1315U 6-core processor",
      "Three M.2 slots and TRAID/TRAID+"
    ],
    "considerations": [
      "8GB fitted memory is modest for this class",
      "Non-ECC memory platform"
    ],
    "setup": [
      "Fit compatible drives and connect the F6-425 Pro to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "Thunderbolt 4 bridge is a direct point-to-point link to one computer, not a substitute for switched Ethernet for a team."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F6-425 Pro?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F6-425 Pro?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I connect the F6-425 Pro directly to my computer?",
        "answer": "Yes, TerraMaster states the Thunderbolt 4 bridge supports a direct PC/Mac connection at roughly 10-20Gbps without a network switch, alongside the dual 10GbE ports."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-1315U 6-core",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 64GB",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "3 x M.2 NVMe",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "Thunderbolt 4 and USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "180TB raw (official claim)",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "thunderbolt",
        "label": "Thunderbolt",
        "value": "Thunderbolt 4 bridge for direct PC/Mac connection, approximately 10-20Gbps claimed",
        "sourceTitle": "TerraMaster F6-425 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-425-pro",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F6-425 Pro official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f6-425-pro",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f6-425-pro.jpg",
      "alt_text": "TerraMaster F6-425 Pro product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F6-425Pro01_52817087-dc6b-40df-b02f-a7dec79e09d1.jpg?v=1781577479",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4 SSD",
    "model": "F4 SSD",
    "slug": "terramaster-f4-ssd",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with four M.2 slots and 5GbE for quiet home use.",
    "description": "The F4 SSD is an all-flash NAS with four M.2 NVMe slots, an Intel N95 processor, 8GB of DDR5 memory upgradeable to 32GB and a single 5GbE port. There are no SATA bays.",
    "verdict": {
      "headline": "Our pick for a quiet all-flash home NAS",
      "recommendation": "We recommend the F4 SSD for silent home storage and photo backup where 5GbE is enough. Capacity is NVMe-only, so cost per terabyte is the trade-off against HDD models.",
      "bestFor": "Quiet living-space storage, photo libraries and media serving on NVMe.",
      "notFor": "Anyone needing SATA HDD capacity or 10GbE networking."
    },
    "strengths": [
      "Four M.2 NVMe slots, no spinning drives",
      "5GbE networking",
      "19.0 dB(A) standby noise claim"
    ],
    "considerations": [
      "No SATA bays",
      "Single network port",
      "M.2 slots split between PCIe 3.0 x2 and x1"
    ],
    "setup": [
      "Fit compatible drives and connect the F4 SSD to your network using a single 5GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4 SSD?",
        "answer": "It connects over a single 5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4 SSD?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I fit SATA drives in the F4 SSD?",
        "answer": "No. It takes four M.2 NVMe SSDs only. Package contents list the host unit and cables, not drives, so budget for SSDs separately."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N95 quad-core, up to 3.4GHz",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe 2280 (2 x PCIe 3.0 x2, 2 x PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 5GbE",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 10Gbps (2 x Type-A, 1 x Type-C)",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "32TB (8TB x 4 basis)",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "19.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "138 x 60 x 140mm",
        "sourceTitle": "TerraMaster F4 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-ssd",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4 SSD official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-ssd",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster F4 SSD specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/f4-ssd-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-ssd.jpg",
      "alt_text": "TerraMaster F4 SSD product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4_SSD.jpg?v=1766115998",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F8 SSD",
    "model": "F8 SSD",
    "slug": "terramaster-f8-ssd",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with eight M.2 slots and 10GbE.",
    "description": "The F8 SSD is an 8-slot all-flash NAS with a single 10GbE port, HDMI 2.0b and three USB 3.2 10Gbps ports in a compact chassis. There are no SATA bays.",
    "verdict": {
      "headline": "Silent 10GbE all-flash storage",
      "recommendation": "We recommend the F8 SSD for quiet, fast all-flash storage over 10GbE. Step up to the Plus if you need more processor and memory headroom.",
      "bestFor": "Creators and small teams needing silent NVMe storage over 10GbE.",
      "notFor": "Users needing SATA capacity, ECC memory or dual network ports."
    },
    "strengths": [
      "Eight M.2 NVMe slots",
      "Single 10GbE port",
      "19.0 dB(A) standby noise claim"
    ],
    "considerations": [
      "No SATA bays",
      "M.2 slots are PCIe 3.0 x1 each",
      "Single network port"
    ],
    "setup": [
      "Fit compatible drives and connect the F8 SSD to your network using a single 10GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F8 SSD?",
        "answer": "It connects over a single 10GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F8 SSD?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Are drives included with the F8 SSD?",
        "answer": "No. The official package contents list the host unit, power adapter and cables; M.2 SSDs are bought separately."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N95 quad-core, up to 3.4GHz",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "8 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 10Gbps",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0b",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "64TB (8TB x 8 basis)",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "19.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "177 x 60 x 140mm",
        "sourceTitle": "TerraMaster F8 SSD official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F8 SSD official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f8-ssd",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f8-ssd.jpg",
      "alt_text": "TerraMaster F8 SSD product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F8_SSD.jpg?v=1761269682",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F8 SSD Plus",
    "model": "F8 SSD Plus",
    "slug": "terramaster-f8-ssd-plus",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with eight M.2 slots and 10GbE.",
    "description": "The F8 SSD Plus is an 8-slot all-flash NAS with a single 10GbE port, HDMI 2.0b and three USB 3.2 10Gbps ports in a compact chassis. There are no SATA bays.",
    "verdict": {
      "headline": "Our pick for compact 10GbE all-flash performance",
      "recommendation": "We recommend the F8 SSD Plus for quiet, fast all-flash storage over 10GbE. The Plus doubles memory to 16GB and moves to an 8-core-class i3-N305, which is where we would spend for virtualisation.",
      "bestFor": "Creators and small teams needing silent NVMe storage over 10GbE.",
      "notFor": "Users needing SATA capacity, ECC memory or dual network ports."
    },
    "strengths": [
      "Eight M.2 NVMe slots",
      "Single 10GbE port",
      "19.0 dB(A) standby noise claim"
    ],
    "considerations": [
      "No SATA bays",
      "M.2 slots are PCIe 3.0 x1 each",
      "Single network port"
    ],
    "setup": [
      "Fit compatible drives and connect the F8 SSD Plus to your network using a single 10GbE port.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F8 SSD Plus?",
        "answer": "It connects over a single 10GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F8 SSD Plus?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Are drives included with the F8 SSD Plus?",
        "answer": "No. The official package contents list the host unit, power adapter and cables; M.2 SSDs are bought separately."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-N305, up to 3.8GHz",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "8 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "3 x USB 3.2 10Gbps",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0b",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "64TB (8TB x 8 basis)",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "19.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "177 x 60 x 140mm",
        "sourceTitle": "TerraMaster F8 SSD Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/f8-ssd-plus",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F8 SSD Plus official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f8-ssd-plus",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f8-ssd-plus.jpg",
      "alt_text": "TerraMaster F8 SSD Plus product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F8_SSD_Plus.jpg?v=1761269646",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F2-424",
    "model": "F2-424",
    "slug": "terramaster-f2-424",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with 8GB DDR5, dual 2.5GbE and dual M.2 cache slots.",
    "description": "The F2-424 pairs an Intel N95 with 8GB of DDR5 memory upgradeable to 32GB, 2 SATA bays, two M.2 NVMe cache slots, dual 2.5GbE and HDMI 2.0b.",
    "verdict": {
      "headline": "Balanced home NAS; check stock before planning around it",
      "recommendation": "We recommend the F2-424 as a balanced 2-bay home NAS: 8GB of DDR5, dual 2.5GbE and M.2 cache slots. Note the official store showed it out of stock when checked; sold out is not the same as discontinued.",
      "bestFor": "2-bay home storage, backup and media serving with NVMe cache.",
      "notFor": "Users who need 5GbE or 10GbE networking as standard."
    },
    "strengths": [
      "8GB DDR5 fitted, upgradeable to 32GB",
      "Dual 2.5GbE with link aggregation",
      "Two M.2 NVMe cache slots"
    ],
    "considerations": [
      "M.2 slots are PCIe 3.0 x1",
      "No 5GbE/10GbE option fitted"
    ],
    "setup": [
      "Fit compatible drives and connect the F2-424 to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F2-424?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F2-424?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "What do the M.2 slots do on the F2-424?",
        "answer": "TerraMaster positions them for SSD caching (Hyper Cache). Whether a given TOS version also allows an M.2 storage pool should be confirmed in TOS before buying SSDs for that purpose."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N95 quad-core, up to 3.4GHz",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 10Gbps",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0b",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, RAID 1",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "44TB (22TB x 2 basis)",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "19.0 dB(A) standby",
        "sourceTitle": "TerraMaster F2-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f2-424",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F2-424 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f2-424",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster F2-424 specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/f2-424-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f2-424.jpg",
      "alt_text": "TerraMaster F2-424 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F2-424.jpg?v=1761269226",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-424",
    "model": "F4-424",
    "slug": "terramaster-f4-424",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with 8GB DDR5, dual 2.5GbE and dual M.2 cache slots.",
    "description": "The F4-424 pairs an Intel N95 with 8GB of DDR5 memory upgradeable to 32GB, 4 SATA bays, two M.2 NVMe cache slots, dual 2.5GbE and HDMI 2.0b.",
    "verdict": {
      "headline": "Balanced 4-bay home NAS we recommend widely",
      "recommendation": "We recommend the F4-424 as a balanced 4-bay home NAS: 8GB of DDR5, dual 2.5GbE and M.2 cache slots. It is the 424-series model we would start with for most homes.",
      "bestFor": "4-bay home storage, backup and media serving with NVMe cache.",
      "notFor": "Users who need 5GbE or 10GbE networking as standard."
    },
    "strengths": [
      "8GB DDR5 fitted, upgradeable to 32GB",
      "Dual 2.5GbE with link aggregation",
      "Two M.2 NVMe cache slots"
    ],
    "considerations": [
      "M.2 slots are PCIe 3.0 x1",
      "No 5GbE/10GbE option fitted"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-424 to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-424?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-424?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "What do the M.2 slots do on the F4-424?",
        "answer": "TerraMaster positions them for SSD caching (Hyper Cache). Whether a given TOS version also allows an M.2 storage pool should be confirmed in TOS before buying SSDs for that purpose."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N95 quad-core, up to 3.4GHz",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 10Gbps",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0b",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "88TB (22TB x 4 basis)",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "21.0 dB(A) standby",
        "sourceTitle": "TerraMaster F4-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-nas",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-424 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-424-nas",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster F4-424 specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/f4-424-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-424.jpg",
      "alt_text": "TerraMaster F4-424 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F4-424_b760d6cc-76bf-4bd1-9110-9f872972ee50.jpg?v=1767951003",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-424 Pro",
    "model": "F4-424 Pro",
    "slug": "terramaster-f4-424-pro",
    "typeSlug": "nas-device",
    "tagline": "4-bay NAS with Intel Core i3-N305 and 16GB or 32GB memory variants.",
    "description": "The F4-424 Pro uses an Intel Core i3-N305 8-core processor with dual 2.5GbE and two M.2 cache slots. It is sold in 16GB and 32GB DDR5 variants; the 32GB version is described as non-upgradeable in launch material and the official specification lists 32GB maximum.",
    "verdict": {
      "headline": "Fast processor, slow network: buy it for compute",
      "recommendation": "We recommend the F4-424 Pro where processor and memory matter more than network speed, and we would label the variant clearly: 16GB or 32GB. Dual 2.5GbE caps transfers well below what the CPU can do, so 10GbE buyers should choose the Max.",
      "bestFor": "Small-office apps, containers and backup on 2.5GbE networks.",
      "notFor": "Users who need 5GbE or 10GbE networking or ECC memory."
    },
    "strengths": [
      "Intel Core i3-N305 8-core processor",
      "Up to 32GB DDR5 variant available",
      "Two M.2 NVMe cache slots"
    ],
    "considerations": [
      "Memory variant must be confirmed (16GB vs 32GB)",
      "Dual 2.5GbE only",
      "32GB variant described as non-upgradeable"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-424 Pro to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-424 Pro?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-424 Pro?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Which F4-424 Pro memory variant should I buy?",
        "answer": "Choose deliberately: listings exist with 16GB and 32GB of DDR5, and the 32GB version is described as non-upgradeable with a 32GB maximum. Confirm the variant on the listing."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-N305 8-core, up to 3.8GHz",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB or 32GB DDR5 non-ECC SODIMM variant; maximum supported 32GB",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 10Gbps",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0b",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "88TB (22TB x 4 basis)",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "21.0 dB(A) standby",
        "sourceTitle": "TerraMaster F4-424 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-pro",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-424 Pro official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-424-pro",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official store page listing 16GB and 32GB variants; relative price class only, exact prices backend-only."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-424-pro.jpg",
      "alt_text": "TerraMaster F4-424 Pro three-quarter product photo from the manufacturer",
      "source_name": "TerraMaster official store product page",
      "original_url": "https://www.terra-master.com/cdn/shop/files/F4-424Pro10.jpg?v=1765966984&width=1100",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F4-424 Max",
    "model": "F4-424 Max",
    "slug": "terramaster-f4-424-max",
    "typeSlug": "nas-device",
    "tagline": "4-bay NAS with Intel Core i5, dual 10GbE and PCIe 4.0 M.2 slots.",
    "description": "The F4-424 Max pairs an Intel Core i5-1235U 10-core processor with 8GB of DDR5 memory upgradeable to 64GB, 4 SATA bays, two PCIe 4.0 x4 M.2 slots and dual 10GbE under TOS 7.",
    "verdict": {
      "headline": "Our pick for 10GbE TerraMaster storage",
      "recommendation": "We recommend the F4-424 Max where dual 10GbE and a desktop-class i5 justify the premium class. The official store showed it sold out when checked; that is stock, not discontinuation. Capacity figures use a 22TB-per-drive basis.",
      "bestFor": "4-bay creator or SMB storage with 10GbE networking and virtualisation headroom.",
      "notFor": "Users who need ECC memory or Thunderbolt direct connection."
    },
    "strengths": [
      "Intel Core i5-1235U 10-core processor",
      "Dual 10GbE networking",
      "Two PCIe 4.0 x4 M.2 slots"
    ],
    "considerations": [
      "8GB fitted memory is low for the class",
      "Non-ECC memory",
      "Official-store stock was sold out when checked"
    ],
    "setup": [
      "Fit compatible drives and connect the F4-424 Max to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F4-424 Max?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F4-424 Max?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the F4-424 Max discontinued?",
        "answer": "No evidence of that: the official store listed it sold out when checked, which is a stock status, not a discontinuation notice."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i5-1235U 10-core, up to 4.4GHz",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM (2 slots), upgradeable to 64GB",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 4.0 x4)",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Type-A 10Gbps, 1 x USB 3.2 Type-C 10Gbps",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "88TB (22TB x 4 basis)",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "21.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F4-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f4-424-max",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F4-424 Max official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f4-424-max",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f4-424-max.jpg",
      "alt_text": "TerraMaster F4-424 Max three-quarter product photo from the manufacturer",
      "source_name": "TerraMaster official store product page",
      "original_url": "https://www.terra-master.com/cdn/shop/files/F4-424Max9.jpg?v=1761269405&width=1100",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F6-424 Max",
    "model": "F6-424 Max",
    "slug": "terramaster-f6-424-max",
    "typeSlug": "nas-device",
    "tagline": "6-bay NAS with Intel Core i5, dual 10GbE and PCIe 4.0 M.2 slots.",
    "description": "The F6-424 Max pairs an Intel Core i5-1235U 10-core processor with 8GB of DDR5 memory upgradeable to 64GB, 6 SATA bays, two PCIe 4.0 x4 M.2 slots and dual 10GbE under TOS 7.",
    "verdict": {
      "headline": "Our pick for 10GbE TerraMaster storage",
      "recommendation": "We recommend the F6-424 Max where dual 10GbE and a desktop-class i5 justify the premium class. The official store showed it sold out when checked; that is stock, not discontinuation. Capacity figures use a 22TB-per-drive basis.",
      "bestFor": "6-bay creator or SMB storage with 10GbE networking and virtualisation headroom.",
      "notFor": "Users who need ECC memory or Thunderbolt direct connection."
    },
    "strengths": [
      "Intel Core i5-1235U 10-core processor",
      "Dual 10GbE networking",
      "Two PCIe 4.0 x4 M.2 slots"
    ],
    "considerations": [
      "8GB fitted memory is low for the class",
      "Non-ECC memory",
      "Official-store stock was sold out when checked"
    ],
    "setup": [
      "Fit compatible drives and connect the F6-424 Max to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F6-424 Max?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F6-424 Max?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the F6-424 Max discontinued?",
        "answer": "No evidence of that: the official store listed it sold out when checked, which is a stock status, not a discontinuation notice."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i5-1235U 10-core, up to 4.4GHz",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM (2 slots), upgradeable to 64GB",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 4.0 x4)",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "2 x USB 3.2 Type-A 10Gbps, 1 x USB 3.2 Type-C 10Gbps",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 2.0",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "132TB (22TB x 6 basis)",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "22.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "TOS 7",
        "sourceTitle": "TerraMaster F6-424 Max official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424-max",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F6-424 Max official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f6-424-max",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f6-424-max.jpg",
      "alt_text": "TerraMaster F6-424 Max three-quarter product photo from the manufacturer",
      "source_name": "TerraMaster official store product page",
      "original_url": "https://www.terra-master.com/cdn/shop/files/F6-424Max9.jpg?v=1761269564&width=1100",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster F6-424",
    "model": "F6-424",
    "slug": "terramaster-f6-424",
    "typeSlug": "nas-device",
    "tagline": "6-bay Intel NAS with 8GB DDR5, dual 2.5GbE and dual M.2 cache slots.",
    "description": "The F6-424 is a 6-bay Intel N95 NAS with 8GB of DDR5 memory upgradeable to 32GB, two M.2 NVMe cache slots and dual 2.5GbE. Capacity is quoted on a 22TB-per-drive basis.",
    "verdict": {
      "headline": "Six bays on a budget, network is the ceiling",
      "recommendation": "We recommend the F6-424 where six bays of capacity matter more than network speed. Dual 2.5GbE is the ceiling, and the official store showed it sold out when checked, which is stock rather than discontinuation.",
      "bestFor": "High-capacity home or small-office storage on 2.5GbE networks.",
      "notFor": "Users who need 5GbE or 10GbE transfers from six drives."
    },
    "strengths": [
      "Six SATA bays",
      "8GB DDR5 fitted, upgradeable to 32GB",
      "Two M.2 NVMe cache slots"
    ],
    "considerations": [
      "Dual 2.5GbE only",
      "M.2 slots are PCIe 3.0 x1",
      "Official-store stock was sold out when checked"
    ],
    "setup": [
      "Fit compatible drives and connect the F6-424 to your network using dual 2.5GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs.",
      "TRAID+ support for this model should be rechecked against the current TOS version before relying on it."
    ],
    "faqs": [
      {
        "question": "What network do I need for the F6-424?",
        "answer": "It connects over dual 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the F6-424?",
        "answer": "Supported options are TRAID, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the F6-424 discontinued?",
        "answer": "No evidence of that: the official store listed it sold out when checked. Sold-out stock is not a discontinuation notice."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N95 quad-core, up to 3.4GHz",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5 non-ECC SODIMM, upgradeable to 32GB",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 2.5/3.5-inch SATA",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe 2280 (PCIe 3.0 x1)",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "132TB (22TB x 6 basis)",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "noise",
        "label": "Noise level",
        "value": "22.0 dB(A) standby with M.2 SSDs",
        "sourceTitle": "TerraMaster F6-424 official store page",
        "sourceUrl": "https://www.terra-master.com/products/f6-424",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster F6-424 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/f6-424",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster F6-424 specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/f6-424-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page; TRAID+ support should be rechecked in current TOS."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-f6-424.jpg",
      "alt_text": "TerraMaster F6-424 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/F6-424.jpg?v=1761269601",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster T9-500 Pro",
    "model": "T9-500 Pro",
    "slug": "terramaster-t9-500-pro",
    "typeSlug": "nas-device",
    "tagline": "9-bay tower NAS with Intel Core i7 and dual 10GbE.",
    "description": "The T9-500 Pro is a 9-bay tower NAS with an Intel Core i7-1255U 10-core processor, 16GB of DDR5 memory, dual 10GbE and two M.2 slots for business storage.",
    "verdict": {
      "headline": "Tower capacity for businesses that outgrow 6 bays",
      "recommendation": "We recommend the T9-500 Pro where nine bays and dual 10GbE are needed in a tower rather than a rack. The official store showed it out of stock when checked.",
      "bestFor": "Business file storage and backup needing nine bays without rackmount hardware.",
      "notFor": "Home users who do not need nine bays or business-class pricing."
    },
    "strengths": [
      "Nine drive bays",
      "Intel Core i7-1255U 10-core processor",
      "Dual 10GbE networking"
    ],
    "considerations": [
      "Premium business class",
      "Official-store stock was out of stock when checked"
    ],
    "setup": [
      "Fit compatible drives and connect the T9-500 Pro to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the T9-500 Pro?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the T9-500 Pro?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the T9-500 Pro a rackmount unit?",
        "answer": "No, it is a 9-bay tower. If you need rackmount, look at the U4-500 and U8-500 Plus instead."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i7-1255U 10-core",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB DDR5",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "9 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster T9-500 Pro official store page",
        "sourceUrl": "https://www.terra-master.com/products/t9-500-pro",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster T9-500 Pro official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/t9-500-pro",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster T9-500 Pro specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/t9-500-pro-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-t9-500-pro.jpg",
      "alt_text": "TerraMaster T9-500 Pro product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/T9-500_Pro_a61d3913-1078-474f-b99d-5dd95bdac8e1.jpg?v=1761874783",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster U4-500",
    "model": "U4-500",
    "slug": "terramaster-u4-500",
    "typeSlug": "nas-device",
    "tagline": "4-bay 1U rackmount NAS with dual 10GbE and PCIe 4.0 M.2 slots.",
    "description": "The U4-500 is a 4-bay 1U rackmount NAS with an Intel Core i3-1215U 6-core processor, 8GB of DDR5 memory upgradeable to 64GB, dual 10GbE and two PCIe 4.0 x4 M.2 slots.",
    "verdict": {
      "headline": "Entry rackmount NAS with proper 10GbE",
      "recommendation": "We recommend the U4-500 as an entry 1U rackmount NAS where dual 10GbE matters. The official enterprise collection showed it out of stock when checked.",
      "bestFor": "Small rack deployments needing 4 bays and 10GbE networking.",
      "notFor": "Users without a rack, or needing more than 4 bays."
    },
    "strengths": [
      "1U rackmount form factor",
      "Dual 10GbE networking",
      "Memory upgradeable to 64GB"
    ],
    "considerations": [
      "8GB fitted memory",
      "Official-store stock was out of stock when checked"
    ],
    "setup": [
      "Fit compatible drives and connect the U4-500 to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the U4-500?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the U4-500?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the U4-500 fit a standard rack?",
        "answer": "It is a 1U rackmount unit. Confirm rack depth and rail requirements in the official specification before ordering."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-1215U 6-core",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 64GB",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe (PCIe 4.0 x4)",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "96TB (24TB per drive basis)",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "form_factor",
        "label": "Form factor",
        "value": "1U rackmount",
        "sourceTitle": "TerraMaster U4-500 official store page",
        "sourceUrl": "https://www.terra-master.com/products/u4-500",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster U4-500 official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/u4-500",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "TerraMaster U4-500 specification",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/pages/u4-500-specification",
        "source_type": "manufacturer_spec_sheet",
        "accessed_at": "2026-12-24",
        "notes": "Official specification page."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-u4-500.jpg",
      "alt_text": "TerraMaster U4-500 product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/U4-500_643e4e70-b5f2-4a69-99c4-39f23d782080.jpg?v=1761875017",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "terramaster",
    "name": "TerraMaster U8-500 Plus",
    "model": "U8-500 Plus",
    "slug": "terramaster-u8-500-plus",
    "typeSlug": "nas-device",
    "tagline": "8-bay rackmount NAS with Intel Core i7 and dual 10GbE.",
    "description": "The U8-500 Plus is an 8-bay rackmount NAS with an Intel Core i7-1255U processor, 16GB of DDR5 memory, dual 10GbE and two M.2 slots for business storage.",
    "verdict": {
      "headline": "Our pick for 8-bay rackmount TerraMaster storage",
      "recommendation": "We recommend the U8-500 Plus where eight rackmount bays and dual 10GbE are required. It sits in the flagship class, so home users should look at the desktop models.",
      "bestFor": "Business rack storage and backup with 10GbE networking.",
      "notFor": "Home users and anyone without rack space."
    },
    "strengths": [
      "Eight rackmount bays",
      "Intel Core i7-1255U processor",
      "Dual 10GbE networking"
    ],
    "considerations": [
      "Flagship business class",
      "Rackmount only"
    ],
    "setup": [
      "Fit compatible drives and connect the U8-500 Plus to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in TOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Runs TerraMaster TOS; internal file systems are Btrfs and ext4.",
      "Use drives and memory from TerraMaster's compatibility list; unlisted parts are not guaranteed.",
      "Surveillance camera licence counts were not confirmed from official sources, so camera compatibility is Unknown until checked in TOS.",
      "M.2 slots can serve as Hyper Cache or a storage pool depending on model and TOS version; confirm the role you need before buying SSDs."
    ],
    "faqs": [
      {
        "question": "What network do I need for the U8-500 Plus?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the U8-500 Plus?",
        "answer": "Supported options are TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the U8-500 Plus suitable for home use?",
        "answer": "It can run anywhere with rack space, but it is priced and sized for business use. Most homes are better served by a desktop model."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i7-1255U 10-core",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "16GB DDR5",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "8 x 3.5-inch SATA",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB ports",
        "value": "USB 3.2 ports (see official specification)",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "TRAID, TRAID+, Single, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2 years",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "form_factor",
        "label": "Form factor",
        "value": "Rackmount",
        "sourceTitle": "TerraMaster U8-500 Plus official store page",
        "sourceUrl": "https://www.terra-master.com/products/u8-500-plus",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TerraMaster U8-500 Plus official store page",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/products/u8-500-plus",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official product page: specifications, package contents and official-store stock status."
      },
      {
        "title": "2026 TerraMaster NAS Buying Guide",
        "publisher": "TerraMaster",
        "url": "https://www.terra-master.com/blogs/page/nas-buying-guide-2026",
        "source_type": "manufacturer_website",
        "accessed_at": "2026-12-24",
        "notes": "Official lineup positioning used for the relative price class only; exact prices stay backend-only."
      }
    ],
    "media": {
      "filename": "terramaster-u8-500-plus.jpg",
      "alt_text": "TerraMaster U8-500 Plus product photo",
      "source_name": "TerraMaster official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0557/3256/8098/files/U8-500_Plus.jpg?v=1761875085",
      "licence": "TerraMaster Terms and Conditions - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://www.terra-master.com/pages/clause",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DH2300",
    "model": "DH2300",
    "slug": "ugreen-dh2300",
    "typeSlug": "nas-device",
    "tagline": "Entry 2-bay home NAS with fixed 4GB memory and Gigabit Ethernet.",
    "description": "The DH2300 is a 2-bay entry NAS with a Rockchip 8-core processor (Cortex-A72 plus Cortex-A53), 4GB of fixed LPDDR4X memory, a single Gigabit Ethernet port and HDMI 4K60 output running UGOS. It does not support Docker, Plex, Jellyfin, Emby or virtual machines.",
    "verdict": {
      "headline": "Simple backup only - know the app limits",
      "recommendation": "We would choose the DH2300 only for basic file backup and photo storage. UGREEN is explicit that Docker, Plex, Jellyfin, Emby and VMs are not supported, so media-server buyers should start at the DXP range.",
      "bestFor": "First-time NAS buyers needing simple mirrored backup and phone photo storage.",
      "notFor": "Anyone wanting Plex, Docker, virtual machines or faster-than-Gigabit transfers."
    },
    "strengths": [
      "HDMI 4K60 output",
      "Simple UGOS home interface",
      "2-bay mirrored storage"
    ],
    "considerations": [
      "No Docker, Plex, Jellyfin, Emby or VM support",
      "4GB memory is fixed",
      "Single Gigabit Ethernet port",
      "No M.2 slots"
    ],
    "setup": [
      "Fit compatible drives and connect the DH2300 to your network using a single Gigabit Ethernet port.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0 or RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DH2300?",
        "answer": "It connects over a single Gigabit Ethernet port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DH2300?",
        "answer": "Supported options are Basic, JBOD, RAID 0 or RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the DH2300 run Plex or Docker?",
        "answer": "No. UGREEN states Docker, Plex, Jellyfin, Emby and virtual machines are not supported on this model. Choose a DXP model for those workloads."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Rockchip 8-core (4x Cortex-A72 + 4x Cortex-A53); RK3576 named on an official UGREEN page",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "4GB LPDDR4X (fixed)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x Gigabit Ethernet",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI 4K60",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, RAID 1",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "app_support",
        "label": "App support",
        "value": "Docker, Plex, Jellyfin, Emby and virtual machines not supported",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      }
    ],
    "media": {
      "filename": "ugreen-dh2300.jpg",
      "alt_text": "UGREEN NASync DH2300 product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DH2300-remove.png?v=1760681550",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "budget"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DH4300 Plus",
    "model": "DH4300 Plus",
    "slug": "ugreen-dh4300-plus",
    "typeSlug": "nas-device",
    "tagline": "4-bay ARM home NAS with 8GB fixed memory and 2.5GbE.",
    "description": "The DH4300 Plus is a 4-bay NAS with a Rockchip 8-core processor (Cortex-A76 plus Cortex-A55), 8GB of fixed LPDDR4X memory and a single 2.5GbE port running UGOS. Docker is supported with ARM images; virtual machines are not.",
    "verdict": {
      "headline": "Our pick for simple 4-bay home storage",
      "recommendation": "We recommend the DH4300 Plus for 4-bay home storage and backup where ARM Docker containers are enough. If you need virtual machines or Intel transcoding, move to the DXP range.",
      "bestFor": "Home storage, backup and light ARM Docker use across four bays.",
      "notFor": "Users who need virtual machines, M.2 cache or x86 containers."
    },
    "strengths": [
      "Four bays with RAID 5/6/10 support",
      "8GB memory fitted",
      "Docker support (ARM images)"
    ],
    "considerations": [
      "Memory is fixed at 8GB",
      "No M.2 slots",
      "No virtual-machine support",
      "Single 2.5GbE port"
    ],
    "setup": [
      "Fit compatible drives and connect the DH4300 Plus to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DH4300 Plus?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DH4300 Plus?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can the DH4300 Plus run virtual machines?",
        "answer": "No. Docker is supported with ARM container images, but virtual machines are not. Choose a DXP model for VMs."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Rockchip 8-core (4x Cortex-A76 + 4x Cortex-A55)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB LPDDR4X (fixed)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "None",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "app_support",
        "label": "App support",
        "value": "Docker supported with ARM images; virtual machines not supported",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      }
    ],
    "media": {
      "filename": "ugreen-dh4300-plus.jpg",
      "alt_text": "UGREEN NASync DH4300 Plus product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DH4300Plus_1.png?v=1757577888",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP2800",
    "model": "DXP2800",
    "slug": "ugreen-dxp2800",
    "typeSlug": "nas-device",
    "tagline": "2-bay Intel NAS with dual M.2 slots; UK discontinued, US still listed.",
    "description": "The DXP2800 is a 2-bay Intel N100 NAS with 8GB of DDR5 memory upgradeable to 16GB, two M.2 slots and a single 2.5GbE port running UGOS Pro. UGREEN's UK store lists it as discontinued and sold out while the US store still lists it, so regional status conflicts.",
    "verdict": {
      "headline": "Good hardware, check your region first",
      "recommendation": "We would choose the DXP2800 where it is still sold, but UK buyers should note UGREEN UK lists it as discontinued. The DXP2800 GT is the current 2-bay alternative.",
      "bestFor": "2-bay home storage with Intel app compatibility and M.2 cache or pool.",
      "notFor": "UK buyers expecting ongoing local availability, and users needing 10GbE."
    },
    "strengths": [
      "Intel N100 processor",
      "Two M.2 slots for cache or pool",
      "Memory upgradeable to 16GB"
    ],
    "considerations": [
      "UK store lists it discontinued and sold out; US listing remains",
      "Single 2.5GbE port"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP2800 to your network using a single 2.5GbE port.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0 or RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP2800?",
        "answer": "It connects over a single 2.5GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP2800?",
        "answer": "Supported options are Basic, JBOD, RAID 0 or RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the DXP2800 discontinued?",
        "answer": "In the UK, yes: UGREEN's UK store labels it discontinued and sold out. The US store still lists it, so status is regional - check your local store."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel N100 quad-core",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 16GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, RAID 1",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp2800.jpg",
      "alt_text": "UGREEN NASync DXP2800 product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP2800.807_23e29dcf-64b3-4cc2-8cce-0f14675506f2.png?v=1742210090",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP2800 GT",
    "model": "DXP2800 GT",
    "slug": "ugreen-dxp2800-gt",
    "typeSlug": "nas-device",
    "tagline": "2-bay AMD NAS with 10GbE, U.2 bay option and optional ECC memory.",
    "description": "The DXP2800 GT uses an AMD Ryzen Embedded R2514 quad-core processor with 8GB of DDR4 memory upgradeable to 64GB with optional ECC, two SATA bays that can take U.2 SSDs in bays 1-2, two M.2 slots and a single 10GbE port. There is no Intel Quick Sync.",
    "verdict": {
      "headline": "Our pick for a fast 2-bay NAS",
      "recommendation": "We recommend the DXP2800 GT where 10GbE in a 2-bay unit matters. The trade-off is media transcoding: the AMD processor has no Quick Sync, so plan on direct play or software transcoding limits.",
      "bestFor": "Fast 2-bay storage for creators and home labs on 10GbE networks.",
      "notFor": "Users who rely on Plex hardware transcoding."
    },
    "strengths": [
      "Single 10GbE port",
      "Memory upgradeable to 64GB with optional ECC",
      "U.2 SSDs can replace SATA drives in bays 1-2"
    ],
    "considerations": [
      "No Intel Quick Sync hardware transcoding",
      "ECC is optional, not fitted as standard"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP2800 GT to your network using a single 10GbE port.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0 or RAID 1); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "No Intel Quick Sync: Plex-style hardware transcoding is not available on this AMD model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP2800 GT?",
        "answer": "It connects over a single 10GbE port. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP2800 GT?",
        "answer": "Supported options are Basic, JBOD, RAID 0 or RAID 1. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the DXP2800 GT support Plex hardware transcoding?",
        "answer": "No Quick Sync path exists on this AMD model, so hardware transcoding should not be assumed. It suits direct-play media and fast file access."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen Embedded R2514 quad-core, 8 threads",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR4, upgradeable to 64GB; ECC optional",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x SATA bays; U.2 SSDs supported in bays 1-2",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, RAID 1",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "No Intel Quick Sync (AMD platform)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp2800-gt.jpg",
      "alt_text": "UGREEN NASync DXP2800 GT product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP2800_GT_16051_66f5f369-8243-4c36-890c-50c2e01e8cd8.webp?v=1780885166",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP4800 Plus",
    "model": "DXP4800 Plus",
    "slug": "ugreen-dxp4800-plus",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel NAS with 10GbE plus 2.5GbE; regional stock has changed.",
    "description": "The DXP4800 Plus pairs an Intel Pentium Gold 8505 5-core processor with 8GB of DDR5 memory upgradeable to 64GB, four SATA bays, two M.2 slots and 10GbE plus 2.5GbE networking. UK stock was sold out and the US compare table no longer prices it, while EU listings remain, so regional status conflicts.",
    "verdict": {
      "headline": "Strong 4-bay hardware; availability is the question",
      "recommendation": "We recommend the DXP4800 Plus on hardware, but check regional availability first: the UK store showed sold out and US pricing had disappeared from the compare table when checked. The DXP4800 Pro and GT are the current alternatives.",
      "bestFor": "4-bay home and SMB storage with 10GbE and Intel transcoding path.",
      "notFor": "Buyers who need guaranteed current UK/US stock."
    },
    "strengths": [
      "10GbE plus 2.5GbE networking",
      "Memory upgradeable to 64GB",
      "Two M.2 slots for cache or pool"
    ],
    "considerations": [
      "Regional availability conflict: UK sold out, US unpriced in compare table",
      "Quick Sync transcoding is app and Plex Pass dependent"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP4800 Plus to your network using 10GbE plus 2.5GbE ports.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP4800 Plus?",
        "answer": "It connects over 10GbE plus 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP4800 Plus?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the DXP4800 Plus still available?",
        "answer": "It depends on region: the UK store showed sold out and the US compare table no longer priced it when checked, while EU listings remained. Confirm local stock before planning around it."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Pentium Gold 8505 5-core",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 64GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE and 1 x 2.5GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp4800-plus.jpg",
      "alt_text": "UGREEN NASync DXP4800 Plus product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP4800_Plus.799.png?v=1742210257",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP4800 Pro",
    "model": "DXP4800 Pro",
    "slug": "ugreen-dxp4800-pro",
    "typeSlug": "nas-device",
    "tagline": "4-bay Intel Core i3 NAS with 10GbE plus 2.5GbE and 96GB memory ceiling.",
    "description": "The DXP4800 Pro uses an Intel Core i3-1315U with 8GB of DDR5 memory upgradeable to 96GB, four SATA bays, two M.2 slots and 10GbE plus 2.5GbE networking under UGOS Pro.",
    "verdict": {
      "headline": "Our pick for a 4-bay UGREEN NAS",
      "recommendation": "We recommend the DXP4800 Pro as the current 4-bay UGREEN to buy: Core i3 performance, dual networking with 10GbE, and a 96GB memory ceiling for virtualisation.",
      "bestFor": "Home labs, creators and SMBs needing 4 bays with 10GbE and VM headroom.",
      "notFor": "Users who need ECC memory; the GT model is the ECC-capable route."
    },
    "strengths": [
      "Intel Core i3-1315U processor",
      "Memory upgradeable to 96GB",
      "10GbE plus 2.5GbE networking"
    ],
    "considerations": [
      "8GB fitted memory is modest for VMs",
      "Non-ECC memory platform"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP4800 Pro to your network using 10GbE plus 2.5GbE ports.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP4800 Pro?",
        "answer": "It connects over 10GbE plus 2.5GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP4800 Pro?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the DXP4800 Pro support ECC memory?",
        "answer": "ECC support is a GT-model feature in this range; treat the Pro as non-ECC unless UGREEN confirms otherwise for your listing."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i3-1315U",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 96GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE and 1 x 2.5GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp4800-pro.jpg",
      "alt_text": "UGREEN NASync DXP4800 Pro product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/4800pro.png?v=1773885477",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP4800 GT",
    "model": "DXP4800 GT",
    "slug": "ugreen-dxp4800-gt",
    "typeSlug": "nas-device",
    "tagline": "4-bay AMD NAS with dual 10GbE, U.2 bay option and ECC capability.",
    "description": "The DXP4800 GT uses an AMD Ryzen Embedded R2514 with 8GB of memory upgradeable to 64GB with ECC capability, four SATA bays with U.2 support in bays 1-2, two M.2 slots and dual 10GbE. There is no Intel Quick Sync.",
    "verdict": {
      "headline": "Dual 10GbE and ECC, without Quick Sync",
      "recommendation": "We recommend the DXP4800 GT where dual 10GbE and ECC capability matter more than media transcoding. Plex hardware transcoding buyers should choose the Pro instead.",
      "bestFor": "Fast 4-bay storage for labs and SMBs on dual 10GbE networks.",
      "notFor": "Users who rely on Plex hardware transcoding."
    },
    "strengths": [
      "Dual 10GbE networking",
      "ECC-capable memory up to 64GB",
      "U.2 SSDs supported in bays 1-2"
    ],
    "considerations": [
      "No Intel Quick Sync hardware transcoding",
      "ECC memory is an upgrade, not fitted as standard"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP4800 GT to your network using dual 10GbE ports.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "No Intel Quick Sync: Plex-style hardware transcoding is not available on this AMD model."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP4800 GT?",
        "answer": "It connects over dual 10GbE ports. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP4800 GT?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the DXP4800 GT support Plex hardware transcoding?",
        "answer": "No Quick Sync path exists on this AMD model. Choose the DXP4800 Pro if hardware transcoding is a requirement."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "AMD Ryzen Embedded R2514 quad-core, 8 threads",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR4, upgradeable to 64GB; ECC capable",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 x SATA bays; U.2 SSDs supported in bays 1-2",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transcoding",
        "label": "Hardware transcoding",
        "value": "No Intel Quick Sync (AMD platform)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp4800-gt.jpg",
      "alt_text": "UGREEN NASync DXP4800 GT product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP4800_GT_16058.webp?v=1780541033",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "upper mid-range"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP480T Plus",
    "model": "DXP480T Plus",
    "slug": "ugreen-dxp480t-plus",
    "typeSlug": "nas-device",
    "tagline": "All-flash NAS with four M.2 slots, 10GbE and dual Thunderbolt 4.",
    "description": "The DXP480T Plus is an all-flash NAS with four M.2 NVMe slots and no SATA bays, an Intel Core i5-1235U, 8GB of memory upgradeable to 64GB, a single 10GbE port and dual Thunderbolt 4.",
    "verdict": {
      "headline": "Compact all-flash power for editors",
      "recommendation": "We recommend the DXP480T Plus for silent, fast all-flash storage with Thunderbolt direct connection. UK stock was sold out when checked while the US store listed it, so confirm regional availability.",
      "bestFor": "Video editors and creators needing compact NVMe storage with Thunderbolt and 10GbE.",
      "notFor": "Anyone needing SATA HDD capacity."
    },
    "strengths": [
      "Four M.2 NVMe slots",
      "Dual Thunderbolt 4 plus 10GbE",
      "Intel Core i5-1235U processor"
    ],
    "considerations": [
      "No SATA bays",
      "UK store showed sold out when checked",
      "Single Ethernet port"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP480T Plus to your network using a single 10GbE port plus dual Thunderbolt 4.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Thunderbolt 4 is a direct connection to one computer; team access still needs Ethernet."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP480T Plus?",
        "answer": "It connects over a single 10GbE port plus dual Thunderbolt 4. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP480T Plus?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10 across the M.2 slots. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Can I fit SATA drives in the DXP480T Plus?",
        "answer": "No. It is M.2 NVMe only, with four slots and no SATA bays."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i5-1235U",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 64GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "None (all-flash)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "4 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "thunderbolt",
        "label": "Thunderbolt",
        "value": "2 x Thunderbolt 4",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "32TB raw (official claim)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp480t-plus.jpg",
      "alt_text": "UGREEN NASync DXP480T Plus product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP480T.810.png?v=1742209622",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP6800 Ultra",
    "model": "DXP6800 Ultra",
    "slug": "ugreen-dxp6800-ultra",
    "typeSlug": "nas-device",
    "tagline": "6-bay Intel NAS with dual 10GbE, dual Thunderbolt 4 and 96GB ceiling.",
    "description": "The DXP6800 Ultra pairs an Intel Core 5 120U with 8GB of memory upgradeable to 96GB, six SATA bays, two M.2 slots, dual 10GbE and dual Thunderbolt 4 under UGOS Pro.",
    "verdict": {
      "headline": "Our pick for 6-bay UGREEN storage",
      "recommendation": "We recommend the DXP6800 Ultra where six bays, dual 10GbE and Thunderbolt direct connection are all needed. Budget for a memory upgrade if virtual machines are planned.",
      "bestFor": "Creators and SMBs needing 6 bays with 10GbE and Thunderbolt workflows.",
      "notFor": "Users who need ECC memory or 8 bays."
    },
    "strengths": [
      "Dual 10GbE plus dual Thunderbolt 4",
      "Memory upgradeable to 96GB",
      "Six SATA bays plus two M.2 slots"
    ],
    "considerations": [
      "8GB fitted memory is low for the class",
      "Non-ECC memory platform"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP6800 Ultra to your network using dual 10GbE ports plus dual Thunderbolt 4.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Thunderbolt 4 is a direct connection to one computer; team access still needs Ethernet.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP6800 Ultra?",
        "answer": "It connects over dual 10GbE ports plus dual Thunderbolt 4. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP6800 Ultra?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Does the DXP6800 Ultra support ECC memory?",
        "answer": "ECC is a GT-model feature in this range; treat the Ultra as non-ECC unless UGREEN confirms otherwise."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core 5 120U",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 96GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "thunderbolt",
        "label": "Thunderbolt",
        "value": "2 x Thunderbolt 4",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "208TB raw (official claim)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp6800-ultra.jpg",
      "alt_text": "UGREEN NASync DXP6800 Ultra product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/dxp6800-ultra.png?v=1787887149",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP8800 Plus",
    "model": "DXP8800 Plus",
    "slug": "ugreen-dxp8800-plus",
    "typeSlug": "nas-device",
    "tagline": "8-bay Intel NAS with dual 10GbE and dual Thunderbolt 4; stock changed by region.",
    "description": "The DXP8800 Plus pairs an Intel Core i5-1235U with 8GB of memory upgradeable to 64GB, eight SATA bays, two M.2 slots, dual 10GbE and dual Thunderbolt 4. UK stock was sold out and the US compare table no longer priced it when checked, so regional status conflicts.",
    "verdict": {
      "headline": "Capable 8-bay hardware; check availability first",
      "recommendation": "We recommend the DXP8800 Plus on hardware, but regional availability had changed when checked: UK sold out and US pricing absent from the compare table. The DXP8800 Ultra is the current 8-bay alternative.",
      "bestFor": "8-bay creator or SMB storage with dual 10GbE and Thunderbolt.",
      "notFor": "Buyers who need guaranteed current UK/US stock."
    },
    "strengths": [
      "Eight SATA bays plus two M.2 slots",
      "Dual 10GbE plus dual Thunderbolt 4",
      "Memory upgradeable to 64GB"
    ],
    "considerations": [
      "Regional availability conflict: UK sold out, US unpriced in compare table",
      "8GB fitted memory is low for the class"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP8800 Plus to your network using dual 10GbE ports plus dual Thunderbolt 4.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Thunderbolt 4 is a direct connection to one computer; team access still needs Ethernet.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP8800 Plus?",
        "answer": "It connects over dual 10GbE ports plus dual Thunderbolt 4. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP8800 Plus?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the DXP8800 Plus still available?",
        "answer": "Regional status had changed when checked: UK sold out and no US price in the compare table. Confirm local stock, or choose the DXP8800 Ultra."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core i5-1235U",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 64GB",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "8 x 3.5-inch SATA",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "thunderbolt",
        "label": "Thunderbolt",
        "value": "2 x Thunderbolt 4",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_raw_capacity",
        "label": "Maximum raw capacity",
        "value": "272TB raw (official claim)",
        "sourceTitle": "UGREEN UK NAS compare collection",
        "sourceUrl": "https://ai-uk.ugreen.com/collections/compare",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      },
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      }
    ],
    "media": {
      "filename": "ugreen-dxp8800-plus.jpg",
      "alt_text": "UGREEN NASync DXP8800 Plus product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0893/1518/0911/files/DXP8800_Plus.780.png?v=1742209585",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "ugreen",
    "name": "UGREEN NASync DXP8800 Ultra",
    "model": "DXP8800 Ultra",
    "slug": "ugreen-dxp8800-ultra",
    "typeSlug": "nas-device",
    "tagline": "8-bay Intel Core 7 NAS with dual 10GbE and dual Thunderbolt 4.",
    "description": "The DXP8800 Ultra pairs an Intel Core 7 150U with 8GB of memory upgradeable to 96GB, eight SATA bays, two M.2 slots, dual 10GbE and dual Thunderbolt 4. UK availability was not confirmed; the US store lists it.",
    "verdict": {
      "headline": "Our flagship pick in the UGREEN range",
      "recommendation": "We recommend the DXP8800 Ultra as the current 8-bay UGREEN flagship where dual 10GbE, Thunderbolt and a 96GB memory ceiling matter. UK availability is Unknown, so UK buyers should confirm before planning.",
      "bestFor": "8-bay creator and SMB storage with maximum UGREEN performance.",
      "notFor": "UK buyers who need confirmed local stock, and users needing ECC memory."
    },
    "strengths": [
      "Intel Core 7 150U processor",
      "Dual 10GbE plus dual Thunderbolt 4",
      "Memory upgradeable to 96GB"
    ],
    "considerations": [
      "UK availability unconfirmed (Unknown)",
      "8GB fitted memory is low for the class"
    ],
    "setup": [
      "Fit compatible drives and connect the DXP8800 Ultra to your network using dual 10GbE ports plus dual Thunderbolt 4.",
      "Power on and complete first-time setup in UGOS, creating your admin account and enabling updates.",
      "Create your storage pool and volume, choosing redundancy deliberately (Basic, JBOD, RAID 0, 1, 5, 6 or 10); RAID is not a backup.",
      "Create user accounts and shared folders, then set up an external or cloud backup job before moving your only copy of any data."
    ],
    "compatibilityNotes": [
      "Third-party drives must be checked against UGREEN's compatibility list; unlisted drives are not guaranteed.",
      "M.2 SSDs can be used as cache or as a storage pool, not both at the same time.",
      "Surveillance camera limits were not confirmed from official sources, so camera compatibility is Unknown until checked in UGOS.",
      "Sold diskless: drives are bought separately. There is no UGREEN expansion chassis in this range.",
      "Thunderbolt 4 is a direct connection to one computer; team access still needs Ethernet.",
      "Intel Quick Sync transcoding depends on the media app and, for Plex, a Plex Pass; confirm your exact setup."
    ],
    "faqs": [
      {
        "question": "What network do I need for the DXP8800 Ultra?",
        "answer": "It connects over dual 10GbE ports plus dual Thunderbolt 4. Your switch, cabling and computer network adapter must support the same speed to see the benefit; on a slower network it will simply run at that slower speed."
      },
      {
        "question": "Which RAID should I use on the DXP8800 Ultra?",
        "answer": "Supported options are Basic, JBOD, RAID 0, 1, 5, 6 or 10. Choose a redundant option (mirroring or parity) if you want to survive a drive failure, and keep a separate backup regardless: RAID protects against drive failure, not deletion, theft or ransomware."
      },
      {
        "question": "Is the DXP8800 Ultra available in the UK?",
        "answer": "Unknown. It was absent from the UK compare collection when checked, while the US store lists it. Confirm with UGREEN UK before planning a purchase."
      }
    ],
    "specs": [
      {
        "key": "cpu",
        "label": "Processor",
        "value": "Intel Core 7 150U",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory",
        "label": "Memory",
        "value": "8GB DDR5, upgradeable to 96GB",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "8 x 3.5-inch SATA",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "m2_slots",
        "label": "M.2 slots",
        "value": "2 x M.2 NVMe",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GbE",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "display_output",
        "label": "Display output",
        "value": "HDMI",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "Supported RAID",
        "value": "Basic, JBOD, RAID 0, 1, 5, 6, 10",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "UGOS Pro",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "thunderbolt",
        "label": "Thunderbolt",
        "value": "2 x Thunderbolt 4",
        "sourceTitle": "UGREEN US NAS storage collection",
        "sourceUrl": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "UGREEN US NAS storage collection",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/nas-storage?page=3",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official US store listing and US stock status."
      },
      {
        "title": "UGREEN DXP series compare table",
        "publisher": "UGREEN",
        "url": "https://ai.ugreen.com/collections/dxp-series",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official compare table for DXP hardware details including Thunderbolt, ECC and U.2 notes."
      },
      {
        "title": "UGREEN UK NAS compare collection",
        "publisher": "UGREEN",
        "url": "https://ai-uk.ugreen.com/collections/compare",
        "source_type": "manufacturer_store",
        "accessed_at": "2026-12-24",
        "notes": "Official UK store listing, specifications summary and UK stock status."
      }
    ],
    "media": {
      "filename": "ugreen-dxp8800-ultra.jpg",
      "alt_text": "UGREEN NASync DXP8800 Ultra product photo",
      "source_name": "UGREEN official store",
      "original_url": "https://cdn.shopify.com/s/files/1/0630/9416/1602/files/dxp8800-ultra.png?v=1788565207",
      "licence": "UGREEN Terms of Service - content licensed for personal, non-commercial use only",
      "licence_evidence_url": "https://ai.ugreen.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification - manufacturer product photo used to identify the product on a comparison page, with source and licence evidence recorded; no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  }
];
