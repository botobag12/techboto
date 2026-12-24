/**
 * NAS Batch 2A data (12 products, 5 brands), approved by Rahat
 * 2026-12-24. Official manufacturer sources only, accessed 2026-12-24.
 * No invented specs, prices, ratings or testing: unverified fields are
 * omitted, exact prices are absent (relative class-based pricePosition
 * only), and regional availability is backend-only. Media uses exact
 * official manufacturer images under the recorded editorial/nominative
 * decision with commercial_use_allowed: false; media stays null where
 * no exact official image could be proven. Country of origin is null
 * where it was not verified from official sources in this batch.
 */

export const NAS_BATCH2_A_BRANDS = [
  {
    "slug": "zima",
    "name": "Zima",
    "country_of_origin": null,
    "website_url": "https://www.zimaspace.com",
    "logo": null,
    "description": "Zima (IceWhale) builds home-server hardware and ZimaOS software: the ZimaCube 2 multi-bay NAS, the fanless ZimaBoard 2 single-board server and the entry ZimaBoard SE. The range suits homelab users who want x86 flexibility, Docker apps and virtual machines with open operating-system choices, and who accept managing their own drives, RAID and backups."
  },
  {
    "slug": "aoostar",
    "name": "AOOSTAR",
    "country_of_origin": null,
    "website_url": "https://aoostar.com",
    "logo": null,
    "description": "AOOSTAR builds mini PCs and home-server NAS hardware, represented here by the 11-bay WTR MAX with six SATA bays, five NVMe slots and dual 10GbE plus dual 2.5GbE networking. It is enthusiast hardware: software RAID only, bring your own NAS operating system, and specification details such as the RAM ceiling must be verified against AOOSTAR's own pages and Q&A before buying."
  },
  {
    "slug": "beelink",
    "name": "Beelink",
    "country_of_origin": null,
    "website_url": "https://www.bee-link.com",
    "logo": null,
    "description": "Beelink is a mini PC manufacturer whose ME series applies that expertise to home storage: the all-flash ME mini cube and the modular ME Pro hybrid NAS. Models ship with Windows rather than a NAS operating system, CPU-board options change the specification, and regional availability can be pre-order based, so the exact configuration must be checked before ordering."
  },
  {
    "slug": "minisforum",
    "name": "MINISFORUM",
    "country_of_origin": null,
    "website_url": "https://store.minisforum.com",
    "logo": null,
    "description": "MINISFORUM builds mini PCs and the N5 AI NAS family: N5 Air, N5 Pro with ECC support, the flagship N5 MAX and the fanless all-flash AI NAS S5-304. The range emphasises high-performance AMD and Intel processors, multi-gigabit networking and MinisCloud OS with Windows and Linux options, aimed at self-hosters and small teams rather than sealed-appliance buyers."
  },
  {
    "slug": "gmktec",
    "name": "GMKtec",
    "country_of_origin": null,
    "website_url": "https://www.gmktec.com",
    "logo": null,
    "description": "GMKtec is a mini PC brand represented here by the NucBox G9 four-NVMe NAS mini PC and the dual-LAN NucBox G11 Plus. Neither includes a vendor NAS operating system or vendor RAID, and we say so plainly: they are flexible homelab hardware for users who install and manage their own storage software."
  }
];

export const NAS_BATCH2_A_PRODUCTS = [
  {
    "brandSlug": "zima",
    "name": "ZimaCube 2",
    "model": "ZimaCube 2",
    "slug": "zima-zimacube-2",
    "typeSlug": "home-server",
    "tagline": "6 SATA bays plus 4 NVMe slots, dual 2.5GbE (Pro adds 10GbE), Thunderbolt 4 and PCIe expansion.",
    "description": "The ZimaCube 2 is Zima's flagship home-server NAS: six 3.5-inch SATA bays and four M.2 NVMe slots in one cube, with an Intel Core i3-1215U in the standard model and an i5-1235U in the Pro. Dual 2.5GbE networking is standard and the Pro adds 10GbE, while two Thunderbolt 4 ports and PCIe slots (4.0 x16 plus 3.0 x8) give expansion most NAS boxes cannot match. It runs ZimaOS with Docker apps and virtual machines, so it is as much a homelab server as a file store. We would choose it when you want one box for storage, media and self-hosted services and are comfortable managing your own RAID and backups.",
    "verdict": {
      "headline": "The most expandable home-server NAS in this catalogue, if you will use the expansion.",
      "recommendation": "We recommend the Pro if your network can use 10GbE or your containers and VMs are CPU-heavy; otherwise the standard model covers file, media and light app duties. Plan drive redundancy and an off-box backup from day one.",
      "bestFor": "Homelab users consolidating NAS, Docker apps, VMs and media into one expandable cube.",
      "notFor": "Anyone wanting a sealed, set-and-forget appliance with vendor-managed drive compatibility lists."
    },
    "strengths": [
      "6 SATA bays plus 4 NVMe slots: HDD capacity and flash speed together",
      "Dual 2.5GbE as standard, 10GbE on the Pro",
      "2 x Thunderbolt 4 and PCIe 4.0 x16 + 3.0 x8 expansion",
      "ZimaOS with Docker apps and VM hosting; alternative OS installs are supported by the platform"
    ],
    "considerations": [
      "You manage RAID, drive choice and backups yourself; no vendor compatibility guarantee",
      "Standard model RAM starts at 8GB, so budget for memory if VMs are planned",
      "Cube form factor and fans suit a desk or shelf, not a silent living-room corner"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 3.5-inch SATA + 4 x M.2 NVMe",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel Core i3-1215U (Standard) / Core i5-1235U (Pro)",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "8GB DDR5 standard, up to 64GB (Pro ships with more)",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 2.5GbE; Pro adds 10GbE",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "host_connection",
        "label": "Expansion ports",
        "value": "2 x Thunderbolt 4",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie_slots",
        "label": "PCIe",
        "value": "PCIe 4.0 x16 + PCIe 3.0 x8",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "ZimaOS (Docker apps and VMs)",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "Software RAID under your chosen OS; no hardware RAID controller",
        "sourceTitle": "Zima hardware comparison and specifications",
        "sourceUrl": "https://www.zimaspace.com/docs/hardware/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Zima hardware comparison and specifications",
        "publisher": "zima",
        "url": "https://www.zimaspace.com/docs/hardware/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "premium",
    "setup": [
      "Connect the ZimaCube 2 to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The ZimaCube 2 is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the ZimaCube 2 include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the ZimaCube 2 run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the ZimaCube 2 a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": {
      "filename": "zima-zimacube-2.jpg",
      "alt_text": "Zima ZimaCube 2 product image from the manufacturer",
      "source_name": "Zima Store product page",
      "original_url": "https://cdn.shopify.com/s/files/1/0549/4495/6614/files/zimacube-2-personal-cloud-nas-in-stock-1946617.png?v=1778914877",
      "licence": "Zima Store Terms of Service — reproduction, duplication or copying requires express written permission",
      "licence_evidence_url": "https://shop.zimaspace.com/policies/terms-of-service",
      "permission_reference": "Owner decision: editorial / nominative identification use of manufacturer product photo on a comparison page, with source and licence evidence recorded; remove immediately if the brand objects. No endorsement implied.",
      "commercial_use_allowed": false,
      "attribution_required": false
    }
  },
  {
    "brandSlug": "zima",
    "name": "ZimaBoard 2",
    "model": "ZimaBoard 2",
    "slug": "zima-zimaboard-2",
    "typeSlug": "home-server",
    "tagline": "Fanless Intel N150 single-board server: 2 SATA ports, dual 2.5GbE, PCIe expansion, 8GB or 16GB LPDDR5.",
    "description": "The ZimaBoard 2 is a fanless x86 single-board server built around the quad-core Intel N150, with 8GB or 16GB of soldered LPDDR5, 32GB or 64GB eMMC, two SATA 3.0 ports with power, dual 2.5GbE and a PCIe 3.0 slot. It ships with ZimaOS Plus and officially lists CasaOS, Linux, OpenMediaVault, Unraid, TrueNAS, Proxmox, pfSense and more as compatible systems, which makes it a flexible mini NAS, firewall or homelab node. Storage is bring-your-own and external to the board, so cabling and drive mounting are part of the project. We would pick the 16GB version for containers and VMs and treat the 8GB as a light services box.",
    "verdict": {
      "headline": "A silent, flexible homelab board; storage mounting is your job.",
      "recommendation": "We recommend the 16GB/64GB version for Docker stacks and light VMs. Add a proper drive enclosure or mount and a separate backup; two SATA ports mirror well but do not protect against deletion or theft.",
      "bestFor": "Silent home servers, firewalls, media and self-hosted services with two mirrored drives.",
      "notFor": "Anyone wanting hot-swap bays, many drives or a finished appliance out of the box."
    },
    "strengths": [
      "Fanless Intel N150, about 6W at idle on Zima's figures",
      "Dual 2.5GbE suits NAS, router and firewall roles",
      "Wide official OS compatibility, from ZimaOS to Proxmox and TrueNAS",
      "PCIe 3.0 expansion for storage or networking cards"
    ],
    "considerations": [
      "RAM is soldered: choose 8GB or 16GB at purchase",
      "Drives connect by cable; no enclosed hot-swap bays",
      "Only two SATA ports, so capacity growth means USB or PCIe expansion"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive connections",
        "value": "2 x SATA 3.0 6Gb/s ports with power",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel N150, 4 cores, up to 3.6GHz",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "8GB or 16GB LPDDR5-4800 (soldered)",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 2.5GbE",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "2 x USB 3.1",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie_slots",
        "label": "PCIe",
        "value": "1 x PCIe 3.0",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "ZimaOS Plus pre-installed; Linux, Proxmox, TrueNAS, Unraid, pfSense and others listed",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "140 x 83 x 31mm; 407g",
        "sourceTitle": "ZimaBoard 2 official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ZimaBoard 2 official product page",
        "publisher": "zima",
        "url": "https://shop.zimaspace.com/products/zimaboard-2-hyper-performance-single-board-server-ks-add-on",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "mid-range",
    "setup": [
      "Connect the ZimaBoard 2 to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The ZimaBoard 2 is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the ZimaBoard 2 include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the ZimaBoard 2 run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the ZimaBoard 2 a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "zima",
    "name": "ZimaBoard SE",
    "model": "ZimaBoard SE",
    "slug": "zima-zimaboard-se",
    "typeSlug": "home-server",
    "tagline": "Entry fanless board server: Intel Atom x7-E3950, 2 SATA, 1GbE, 8GB or 16GB DDR3L, 64GB eMMC.",
    "description": "The ZimaBoard SE carries the earlier ZimaBlade platform into the ZimaBoard family with a more complete starter kit: a quad-core Intel Atom x7-E3950, 8GB or 16GB of DDR3L pre-installed, 64GB eMMC, two SATA 6Gb/s ports with power, single Gigabit Ethernet, USB 3.0, USB-C and a PCIe 2.0 x4 slot, all passively cooled. ZimaOS Plus is pre-installed and Proxmox, TrueNAS, Unraid, Debian, Ubuntu, OpenWrt and pfSense are listed as compatible. The single 1GbE port and ageing Atom CPU cap it at light file serving and small services. We would choose it as a first DIY server or a dedicated low-power utility box, and step up to the ZimaBoard 2 for anything heavier.",
    "verdict": {
      "headline": "A gentle first home server; Gigabit Ethernet and the old Atom set the ceiling.",
      "recommendation": "We recommend it for learning, light file sharing and small always-on services. If you expect media transcoding, many containers or faster transfers, buy the ZimaBoard 2 instead.",
      "bestFor": "First DIY NAS and homelab builds, light services and low-power utility roles.",
      "notFor": "Anyone needing 2.5GbE transfers, heavy containers or modern transcoding."
    },
    "strengths": [
      "Passive, fanless 6W-class board with RAM and eMMC included",
      "Two SATA ports for a mirrored pair of drives",
      "ZimaOS Plus included, with mainstream alternative OS options listed",
      "PCIe 2.0 x4 slot for expansion cards"
    ],
    "considerations": [
      "Single 1GbE port limits network throughput",
      "Atom x7-E3950 and DDR3L are ageing platform parts",
      "Hardware transcoding is limited to 1080p on Zima's specification"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive connections",
        "value": "2 x SATA 6Gb/s with SATA power",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel Atom x7-E3950, 4 cores, up to 2.0GHz",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "8GB or 16GB DDR3L SO-DIMM pre-installed, max 16GB",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "1 x Gigabit Ethernet",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "1 x USB 3.0 Type-A, 1 x USB-C",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "pcie_slots",
        "label": "PCIe",
        "value": "1 x PCIe 2.0 x4",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "ZimaOS Plus pre-installed",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "107 x 80 x 23mm; passive cooling",
        "sourceTitle": "ZimaBoard SE official product page",
        "sourceUrl": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "ZimaBoard SE official product page",
        "publisher": "zima",
        "url": "https://shop.zimaspace.com/products/zimaboard-se-compact-home-server",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "entry-level",
    "setup": [
      "Connect the ZimaBoard SE to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The ZimaBoard SE is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the ZimaBoard SE include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the ZimaBoard SE run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the ZimaBoard SE a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "aoostar",
    "name": "WTR MAX",
    "model": "WTR MAX",
    "slug": "aoostar-wtr-max",
    "typeSlug": "home-server",
    "tagline": "11 drive positions (6 SATA + 5 NVMe), dual 10GbE SFP+ plus dual 2.5GbE, USB4 and OCuLink.",
    "description": "The AOOSTAR WTR MAX is an 11-bay home-server NAS with six 3.5-inch SATA bays and five M.2 NVMe slots, sold in Intel Core i5-1235U and AMD Ryzen 7 PRO 8845HS versions. Networking is the headline: two 10GbE SFP+ ports plus two 2.5GbE ports, alongside USB4 and OCuLink for expansion. AOOSTAR confirms only software RAID is supported, so your operating system choice (TrueNAS, Unraid, Proxmox or similar) defines redundancy. Note the official Intel page conflicts on maximum RAM: the specification says up to 96GB while AOOSTAR's own Q&A answer says 64GB is correct, so we record 64GB as the safe figure and flag the conflict rather than publishing 96GB unqualified.",
    "verdict": {
      "headline": "Enormous drive and network headroom for a self-managed home server.",
      "recommendation": "We recommend it for experienced homelab users who will run their own NAS OS and software RAID. Confirm the RAM ceiling with AOOSTAR before buying 48GB modules, and budget for SFP+ transceivers or DAC cables for the 10GbE ports.",
      "bestFor": "High-capacity home labs needing many drives, NVMe pools and 10GbE networking.",
      "notFor": "Anyone wanting vendor NAS software, hardware RAID or a quiet sealed appliance."
    },
    "strengths": [
      "6 SATA bays plus 5 NVMe slots in one chassis",
      "Dual 10GbE SFP+ plus dual 2.5GbE networking",
      "USB4 and OCuLink expansion for docks, GPUs or enclosures",
      "Choice of Intel i5-1235U or Ryzen 7 PRO 8845HS versions"
    ],
    "considerations": [
      "Software RAID only; no hardware RAID controller",
      "Official RAM ceiling conflicts (96GB specification vs 64GB Q&A); verify before buying memory",
      "Four fans and up to 11 drives need airflow and a suitable location"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "6 x 3.5-inch SATA + 5 x M.2 2280 NVMe",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel Core i5-1235U or AMD Ryzen 7 PRO 8845HS (version dependent)",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_memory_gb",
        "label": "Maximum memory",
        "value": "64GB confirmed in AOOSTAR Q&A; specification page also states 96GB (conflict flagged)",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 10GbE SFP+ (Intel 82599) + 2 x 2.5GbE (Intel I226-V)",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "host_connection",
        "label": "Expansion ports",
        "value": "USB4 and OCuLink",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 2, 1 x USB 3.2 Gen 1, microSD",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "Software RAID only (AOOSTAR Q&A); no hardware RAID",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "Bring your own NAS/server OS; Windows licence key included on some bundles",
        "sourceTitle": "AOOSTAR WTR MAX Intel official product page",
        "sourceUrl": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "AOOSTAR WTR MAX Intel official product page",
        "publisher": "aoostar",
        "url": "https://aoostar.com/products/aoostar-wtr-max-intel-1235u",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "premium",
    "setup": [
      "Connect the WTR MAX to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The WTR MAX is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the WTR MAX include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the WTR MAX run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the WTR MAX a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "beelink",
    "name": "ME mini",
    "model": "ME mini",
    "slug": "beelink-me-mini",
    "typeSlug": "home-server",
    "tagline": "Six M.2 slots in a 99mm cube: all-flash home NAS on Intel N95/N150 with 12GB or 16GB LPDDR5.",
    "description": "The Beelink ME mini packs six M.2 SSD slots into a 99 x 99 x 99mm cube, for up to 24TB of all-flash storage on Beelink's figures. It runs an Intel N95 or N150 with 12GB or 16GB LPDDR5, Wi-Fi 6, HDMI and USB-C/USB 3.2 ports, and ships with Windows 11 Home rather than a NAS operating system, so most buyers will install their own NAS or server OS. One slot doubles as the system disk position and supports SATA III M.2 SSDs; the five storage slots are PCIe 3.0 x1 and NVMe-only. We would choose it for a silent, compact all-flash pool where capacity per pound matters less than size and noise.",
    "verdict": {
      "headline": "A tiny all-flash NAS cube; you supply the NAS operating system.",
      "recommendation": "We recommend it with a NAS OS you are comfortable managing and SSDs from Beelink's compatibility list. Check per-slot lane limits before expecting full NVMe speeds from every drive.",
      "bestFor": "Compact, quiet all-flash home storage and light self-hosted services.",
      "notFor": "Anyone needing 3.5-inch HDD capacity, hot-swap bays or vendor NAS software included."
    },
    "strengths": [
      "Six M.2 slots in a 99mm cube, up to 24TB all-flash",
      "Intel N95/N150 with 12GB or 16GB LPDDR5",
      "Wi-Fi 6, HDMI 4K60 and 10Gbps USB-C/USB 3.2 ports",
      "Published SSD compatibility list from Beelink"
    ],
    "considerations": [
      "Ships with Windows 11 Home, not a NAS OS",
      "Storage slots are PCIe 3.0 x1, so per-drive speed is capped",
      "SSD capacity costs far more per terabyte than HDD bays"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive slots",
        "value": "6 x M.2 (2230/2242/2280); 1 system slot + 5 storage slots",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel N95 or N150, 4 cores/4 threads, up to 3.4/3.6GHz",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "12GB or 16GB LPDDR5-4800",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_interface",
        "label": "Drive interface",
        "value": "M.2 PCIe 3.0; system slot also accepts SATA III M.2, storage slots NVMe only",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "1 x USB-C 10Gbps, 1 x USB 3.2 10Gbps, 1 x USB 2.0",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "Windows 11 Home pre-installed; NAS OS is bring-your-own",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "99 x 99 x 99mm",
        "sourceTitle": "Beelink ME mini official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Beelink ME mini official product page",
        "publisher": "beelink",
        "url": "https://www.bee-link.com/products/beelink-me-mini-n150",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "mid-range",
    "setup": [
      "Connect the ME mini to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The ME mini is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the ME mini include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the ME mini run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the ME mini a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "beelink",
    "name": "ME Pro",
    "model": "ME Pro",
    "slug": "beelink-me-pro",
    "typeSlug": "home-server",
    "tagline": "Modular 2-bay hybrid NAS: CPU board options change M.2 count and networking; check the board before buying.",
    "description": "The Beelink ME Pro is a modular 2-bay hybrid NAS whose specification depends on the CPU board fitted, so we record it as one product with board options rather than pretending a single fixed specification. The Intel N95/N150 board provides three M.2 NVMe slots, 5GbE plus 2.5GbE networking and 12GB or 16GB LPDDR5; the newer Intel Core 3 304 board provides one M.2 slot, 10GbE plus 2.5GbE, dual Thunderbolt 4 and DDR5 expandable to 64GB. Both share two 2.5/3.5-inch SATA bays (up to 30TB each on Beelink's figures) in a 166 x 121 x 112mm chassis. Availability has been pre-order/launch-stage on some regional stores, so confirm shipping status before ordering.",
    "verdict": {
      "headline": "A clever modular hybrid, but the board choice is the specification.",
      "recommendation": "We recommend choosing the board first: N95/N150 for more NVMe slots, Core 3 304 for 10GbE and Thunderbolt 4. Confirm pre-order status and exact board contents with the regional Beelink store before paying.",
      "bestFor": "Homes wanting mirrored HDD capacity plus NVMe speed in a compact modular box.",
      "notFor": "Anyone who wants one fixed specification, many HDD bays or immediate retail availability everywhere."
    },
    "strengths": [
      "Two SATA bays plus NVMe slots for hybrid pools",
      "Board options span 5GbE to 10GbE plus Thunderbolt 4 networking",
      "Compact 166 x 121 x 112mm metal chassis",
      "Wi-Fi 6 and Bluetooth 5.4 on listed boards"
    ],
    "considerations": [
      "M.2 count, networking and memory differ by CPU board; verify your configuration",
      "Some regional listings are pre-order with long shipping estimates",
      "Ships with Windows, so NAS software is your choice to install and manage"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 x 2.5/3.5-inch SATA (up to 30TB each) + M.2 NVMe slots (3 on N95/N150 board, 1 on Core 3 304 board)",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Board options: Intel N95/N150 or Intel Core 3 304",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "12GB/16GB LPDDR5 (N95/N150 board) or DDR5 up to 64GB (Core 3 304 board)",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "5GbE + 2.5GbE (N95/N150 board) or 10GbE + 2.5GbE (Core 3 304 board)",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "USB-C, USB 3.2 10Gbps and 2 x USB 2.0; dual Thunderbolt 4 on Core 3 304 board",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "Windows 11 pre-installed (edition board-dependent); NAS OS bring-your-own",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "166 x 121 x 112mm; 2.1kg",
        "sourceTitle": "Beelink ME Pro official product page",
        "sourceUrl": "https://www.bee-link.com/products/beelink-me-pro",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Beelink ME Pro official product page",
        "publisher": "beelink",
        "url": "https://www.bee-link.com/products/beelink-me-pro",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "upper mid-range",
    "setup": [
      "Connect the ME Pro to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The ME Pro is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the ME Pro include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the ME Pro run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the ME Pro a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "minisforum",
    "name": "N5 Air",
    "model": "N5 Air",
    "slug": "minisforum-n5-air",
    "typeSlug": "home-server",
    "tagline": "5 SATA bays plus 3 M.2 slots, Ryzen 7 255, 10GbE + 5GbE, MinisCloud OS with Windows/Linux options.",
    "description": "The MINISFORUM N5 Air is the entry model in the N5 AI NAS family: five 3.5/2.5-inch SATA bays plus three M.2 NVMe slots, an AMD Ryzen 7 255 with Radeon 780M graphics, two DDR5 SO-DIMM slots up to 96GB (ECC not supported) and 10GbE plus 5GbE networking. MINISFORUM lists MinisCloud OS, Windows 11 and Linux support, and RAID 0/1/5/6 modes. An N5 Air-7640 CPU variant exists and is treated here as a variant of this product, not a separate model. We would choose the Air for a first high-performance NAS where ECC and the Pro's extra AI compute are not required.",
    "verdict": {
      "headline": "The sensible N5: full bay count and 10GbE without the Pro premium.",
      "recommendation": "We recommend it for home and small-team storage with apps and media duties. If ECC memory or U.2 NVMe support matters, step up to the N5 Pro; keep a separate backup regardless of RAID level.",
      "bestFor": "First high-performance NAS builds wanting HDD capacity, NVMe pools and 10GbE.",
      "notFor": "Anyone requiring ECC memory, silent fanless operation or a sealed vendor appliance experience."
    },
    "strengths": [
      "5 SATA bays plus 3 M.2 NVMe slots",
      "10GbE plus 5GbE networking as standard",
      "Ryzen 7 255 with Radeon 780M for apps and media",
      "Two DDR5 SO-DIMM slots, up to 96GB"
    ],
    "considerations": [
      "ECC memory is not supported on the Air",
      "Barebone configurations need RAM, drives and OS decisions",
      "Five spinning drives need airflow and a suitable location"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "5 x 3.5/2.5-inch SATA 3.0 + 3 x M.2 NVMe",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "AMD Ryzen 7 255, 8 cores/16 threads (Air-7640 is a CPU variant)",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_memory_gb",
        "label": "Maximum memory",
        "value": "96GB DDR5-5600, 2 x SO-DIMM; ECC not supported",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "10GbE RJ45 + 5GbE RJ45",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "RAID 0/1/5/6 (MINISFORUM specification)",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "MinisCloud OS / Windows 11 / Linux",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "host_connection",
        "label": "Expansion ports",
        "value": "USB4 and HDMI display output",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "MINISFORUM NAS series official store",
        "publisher": "minisforum",
        "url": "https://store.minisforum.com/collections/nas-series",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "upper mid-range",
    "setup": [
      "Connect the N5 Air to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The N5 Air is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the N5 Air include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the N5 Air run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the N5 Air a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "minisforum",
    "name": "N5 Pro",
    "model": "N5 Pro",
    "slug": "minisforum-n5-pro",
    "typeSlug": "home-server",
    "tagline": "Ryzen AI 9 HX PRO 370, ECC support, 5 SATA + 3 M.2 (U.2 supported), 10GbE + 5GbE, OCuLink.",
    "description": "The MINISFORUM N5 Pro steps up to the AMD Ryzen AI 9 HX PRO 370 (12 cores/24 threads) with Radeon 890M graphics, ECC-capable DDR5 up to 96GB, five SATA bays and three M.2 slots that also support U.2 NVMe SSDs, plus 10GbE and 5GbE networking and OCuLink expansion. MINISFORUM positions it for advanced users, small businesses and self-hosting, with MinisCloud OS shipping and Ubuntu/Windows 11 supported, and confirms Plex Media Server support. We would choose the Pro when ECC, U.2 drives or heavier virtualisation justify the premium over the N5 Air.",
    "verdict": {
      "headline": "The N5 for people who specifically want ECC and U.2 support.",
      "recommendation": "We recommend it for self-hosters and small teams running VMs and media services who value ECC memory. Pair it with a switch that can use the 10GbE port and keep an independent backup.",
      "bestFor": "Advanced home labs and small businesses wanting ECC, U.2 NVMe and 10GbE in one NAS.",
      "notFor": "Budget-first buyers, or anyone wanting fanless silence beside a desk."
    },
    "strengths": [
      "Ryzen AI 9 HX PRO 370 with Radeon 890M graphics",
      "ECC DDR5 support up to 96GB",
      "5 SATA bays plus 3 M.2 slots with U.2 NVMe support",
      "10GbE + 5GbE networking and OCuLink expansion"
    ],
    "considerations": [
      "Premium pricing class versus the N5 Air",
      "Barebone options require RAM, drive and OS planning",
      "AI TOPS figures do not replace checking your actual app requirements"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "5 x 3.5/2.5-inch SATA 3.0 + 3 x M.2 2280/22110 NVMe (U.2 supported)",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "AMD Ryzen AI 9 HX PRO 370, 12 cores/24 threads",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_memory_gb",
        "label": "Maximum memory",
        "value": "96GB DDR5-5600, 2 x SO-DIMM; ECC supported",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "10GbE RJ45 + 5GbE RJ45",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "RAID 0/1/5/6 (MINISFORUM specification)",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "MinisCloud OS pre-installed; Windows 11 / Linux supported",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "199 x 202 x 252mm; about 5.0kg",
        "sourceTitle": "MINISFORUM NAS series official store",
        "sourceUrl": "https://store.minisforum.com/collections/nas-series",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "MINISFORUM NAS series official store",
        "publisher": "minisforum",
        "url": "https://store.minisforum.com/collections/nas-series",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "premium",
    "setup": [
      "Connect the N5 Pro to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The N5 Pro is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the N5 Pro include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the N5 Pro run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the N5 Pro a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "minisforum",
    "name": "N5 MAX",
    "model": "N5 MAX",
    "slug": "minisforum-n5-max",
    "typeSlug": "home-server",
    "tagline": "Flagship N5: Ryzen AI Max+ 395, 5 SATA + 5 NVMe, dual 10GbE, 64GB or 128GB unified memory.",
    "description": "The MINISFORUM N5 MAX is the flagship of the N5 family: an AMD Ryzen AI Max+ 395 (16 cores/32 threads) with Radeon 8060S graphics, 64GB or 128GB of onboard LPDDR5x unified memory that cannot be expanded later, five SATA bays plus five NVMe slots (four M.2 2280 plus one M.2 2230/2280), dual 10GbE networking and a built-in 250W power supply. MINISFORUM calls it the most powerful mini NAS it has built, aimed at hardcore server hobbyists and SMB data duties including local AI. We would only choose it when the CPU, graphics and memory will genuinely be used; for file storage alone the N5 Air or Pro is the rational buy.",
    "verdict": {
      "headline": "A workstation-class NAS; buy it for compute, not just bays.",
      "recommendation": "We recommend it for local AI, heavy virtualisation and media workloads that can use the Ryzen AI Max+ 395 and unified memory. Choose memory capacity carefully at purchase because it is onboard and not upgradeable.",
      "bestFor": "Power users combining NAS storage with local AI, VMs and heavy media work.",
      "notFor": "Anyone whose workload is mainly file sharing and backup; the premium buys compute you will not use."
    },
    "strengths": [
      "Ryzen AI Max+ 395 with Radeon 8060S graphics",
      "5 SATA bays plus 5 NVMe slots",
      "Dual 10GbE networking",
      "64GB or 128GB unified LPDDR5x memory"
    ],
    "considerations": [
      "Memory is onboard and cannot be expanded after purchase",
      "Flagship price class and power draw for a NAS",
      "Cooling and noise suit a utility space better than a silent office corner"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "5 x 3.5/2.5-inch SATA + 5 x M.2 NVMe (4 x 2280 + 1 x 2230/2280)",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "AMD Ryzen AI Max+ 395, 16 cores/32 threads, up to 5.1GHz",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "64GB or 128GB LPDDR5x onboard unified memory, not expandable",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 10GbE RJ45",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "RAID 0/1/5/6 (MINISFORUM specification)",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "MinisCloud OS / Windows 11 / Linux",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power_consumption_w",
        "label": "Power",
        "value": "250W built-in power supply",
        "sourceTitle": "MINISFORUM N5 MAX official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "MINISFORUM N5 MAX official product page",
        "publisher": "minisforum",
        "url": "https://store.minisforum.com/products/minisforum-n5-max-ai-nas",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "flagship",
    "setup": [
      "Connect the N5 MAX to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The N5 MAX is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the N5 MAX include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the N5 MAX run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the N5 MAX a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "minisforum",
    "name": "AI NAS S5-304",
    "model": "S5-304",
    "slug": "minisforum-ai-nas-s5-304",
    "typeSlug": "home-server",
    "tagline": "Fanless all-flash NAS: 5 x M.2 NVMe, Intel Core 3 304, onboard LPDDR5x and UFS system storage.",
    "description": "The MINISFORUM AI NAS S5-304 is a fanless, all-flash NAS built around the Intel Core 3 processor 304 (5 cores/5 threads), taking up to five M.2 2280 NVMe SSDs with fixed onboard LPDDR5x memory and UFS system storage (128GB on the 0TB configuration, leaving all five M.2 slots for data drives). With passive cooling and solid-state drives there is no system fan and no spinning disk, which makes it the quiet option in the MINISFORUM NAS range. Capacity is bounded by SSD pricing, so we would choose it for silent, fast, moderate-capacity storage rather than bulk archives.",
    "verdict": {
      "headline": "The silent all-flash option; capacity costs SSD money.",
      "recommendation": "We recommend it where noise matters and a few terabytes of fast storage suffice. For large media libraries, an HDD-bay N5 model gives far more capacity per pound.",
      "bestFor": "Silent offices and living spaces wanting fast all-flash network storage.",
      "notFor": "Bulk archive builders or anyone needing HDD bays and expandable memory."
    },
    "strengths": [
      "Fanless passive cooling with five NVMe slots",
      "Intel Core 3 304 with onboard LPDDR5x memory",
      "UFS system storage keeps data slots free on 0TB configuration",
      "No spinning disks: silent solid-state operation"
    ],
    "considerations": [
      "Memory is fixed onboard and not upgradeable",
      "All-flash capacity is expensive versus HDD bays",
      "Check current configuration pricing; populated SSD versions change value quickly"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive slots",
        "value": "5 x M.2 2280 NVMe",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel Core 3 processor 304, 5 cores/5 threads",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "Onboard LPDDR5x, fixed at purchase (configuration dependent)",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "drive_interface",
        "label": "Drive interface",
        "value": "M.2 NVMe SSD; UFS system storage",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "MinisCloud OS / Windows / Linux (configuration dependent)",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "form_factor",
        "label": "Form factor",
        "value": "Fanless all-flash desktop NAS",
        "sourceTitle": "MINISFORUM AI NAS S5-304 official product page",
        "sourceUrl": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "MINISFORUM AI NAS S5-304 official product page",
        "publisher": "minisforum",
        "url": "https://store.minisforum.com/products/minisforum-ai-nas-s5-304",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "upper mid-range",
    "setup": [
      "Connect the AI NAS S5-304 to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The AI NAS S5-304 is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the AI NAS S5-304 include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the AI NAS S5-304 run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the AI NAS S5-304 a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "gmktec",
    "name": "NucBox G9",
    "model": "G9",
    "slug": "gmktec-nucbox-g9",
    "typeSlug": "home-server",
    "tagline": "4 x M.2 NVMe slots, dual 2.5GbE, Intel N150, 12GB LPDDR5: a mini PC NAS without vendor NAS OS or RAID.",
    "description": "The GMKtec NucBox G9 is a mini PC marketed for NAS use: an Intel Twin Lake N150, 12GB LPDDR5, 64GB eMMC and four M.2 2280 PCIe 3.0 SSD slots for up to 16TB, with dual 2.5GbE Intel I226-V networking, Wi-Fi 6 and triple 4K display outputs. GMKtec does not provide a NAS operating system or vendor RAID on this model, and we say so plainly: redundancy, file services and apps come from the operating system you install, such as a Linux NAS distribution. We would choose it as an inexpensive all-flash homelab node for users happy to manage their own software stack.",
    "verdict": {
      "headline": "Cheap all-flash homelab hardware; the NAS software is entirely yours.",
      "recommendation": "We recommend it only if you are comfortable installing and maintaining your own NAS OS and software RAID. If you want vendor NAS software and support, choose a purpose-built NAS instead.",
      "bestFor": "Budget homelabs wanting four NVMe slots and dual 2.5GbE in a mini PC.",
      "notFor": "Anyone expecting included NAS software, vendor RAID or HDD bays."
    },
    "strengths": [
      "Four M.2 NVMe slots, up to 16TB on GMKtec's figures",
      "Dual 2.5GbE Intel I226-V networking",
      "Intel N150 with 12GB LPDDR5 and 64GB eMMC",
      "Wi-Fi 6, Bluetooth 5.2 and triple 4K display outputs"
    ],
    "considerations": [
      "No vendor NAS operating system and no vendor RAID",
      "RAM is fixed at 12GB LPDDR5",
      "All-flash capacity only; no SATA HDD bays"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive slots",
        "value": "4 x M.2 2280 PCIe 3.0 SSD, up to 16TB total",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "Intel Twin Lake N150, 4 cores/4 threads, up to 3.6GHz",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "memory_gb",
        "label": "Memory",
        "value": "12GB LPDDR5",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 2.5GbE (Intel I226-V)",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "No vendor NAS OS; install your own NAS/server system",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "supported_raid",
        "label": "RAID",
        "value": "No vendor RAID; software RAID depends on your installed OS",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "host_connection",
        "label": "Display outputs",
        "value": "2 x HDMI 2.0 + USB-C, triple 4K",
        "sourceTitle": "GMKtec NucBox G9 official product page",
        "sourceUrl": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "GMKtec NucBox G9 official product page",
        "publisher": "gmktec",
        "url": "https://www.gmktec.com/products/intel-twin-lake-n150-dual-system-4-bay-nas-mini-pc-nucbox-g9",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "entry-level",
    "setup": [
      "Connect the NucBox G9 to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The NucBox G9 is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the NucBox G9 include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the NucBox G9 run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the NucBox G9 a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  },
  {
    "brandSlug": "gmktec",
    "name": "NucBox G11 Plus",
    "model": "G11 Plus",
    "slug": "gmktec-nucbox-g11-plus",
    "typeSlug": "home-server",
    "tagline": "Ryzen 5 3500U mini PC with dual 2.5GbE and two M.2 slots; a home-server base, not a NAS appliance.",
    "description": "The GMKtec NucBox G11 Plus is a compact mini PC that suits home-server duties rather than a finished NAS: an AMD Ryzen 5 3500U (4 cores/8 threads, up to 3.7GHz) with Radeon Vega 8 graphics, two DDR4 SO-DIMM slots up to 32GB, two M.2 2280 SSD slots and dual 2.5GbE LAN for NAS, firewall or Proxmox roles. GMKtec's official product page is the source for these specifications; the model was verified against that page rather than retailer listings. There are no HDD bays and no vendor NAS software, so storage expansion means NVMe capacity or an external DAS enclosure. We would choose it as a flexible small server and pair it with external storage if bulk capacity is needed.",
    "verdict": {
      "headline": "A dual-LAN mini PC server base; bulk storage lives outside the box.",
      "recommendation": "We recommend it for Proxmox, firewall and light NAS duties with NVMe storage, or paired with a DAS enclosure for HDD capacity. Choose a bay-based NAS if you want drives inside one appliance.",
      "bestFor": "Homelab users wanting dual 2.5GbE, upgradeable RAM and two NVMe slots in a mini PC.",
      "notFor": "Anyone wanting internal HDD bays, vendor NAS software or modern AV1 hardware decoding."
    },
    "strengths": [
      "Dual 2.5GbE LAN for NAS, router and VM roles",
      "Two DDR4 SO-DIMM slots, up to 32GB",
      "Two M.2 2280 SSD slots",
      "Triple 4K display outputs via dual HDMI 2.0 and USB-C"
    ],
    "considerations": [
      "No HDD bays and no vendor NAS operating system",
      "Ryzen 5 3500U is an older platform without AV1 hardware decode",
      "Bulk storage requires an external enclosure"
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive slots",
        "value": "2 x M.2 2280 SSD (NVMe PCIe 3.0; second slot also accepts SATA)",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "cpu_model",
        "label": "Processor",
        "value": "AMD Ryzen 5 3500U, 4 cores/8 threads, up to 3.7GHz",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "max_memory_gb",
        "label": "Maximum memory",
        "value": "32GB DDR4, 2 x SO-DIMM",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network_ports",
        "label": "Network",
        "value": "2 x 2.5GbE RJ45",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_ports",
        "label": "USB",
        "value": "USB-C 10Gbps with DisplayPort, USB 3.2 Type-A ports",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_system",
        "label": "Operating system",
        "value": "Windows 11 Pro pre-installed on configured models; Linux compatible",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "128.5 x 127 x 51mm; about 480g",
        "sourceTitle": "GMKtec G11 Plus official product page",
        "sourceUrl": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "GMKtec G11 Plus official product page",
        "publisher": "gmktec",
        "url": "https://www.gmktec.com/products/gmktec-g11-plus-amd-ryzen-5-3500u-mini-pc",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official manufacturer source checked 2026-12-24. Exact price and regional availability are backend-only; pricePosition is a relative class indicator, not a price. Unverified fields are omitted rather than guessed."
      }
    ],
    "pricePosition": "mid-range",
    "setup": [
      "Connect the NucBox G11 Plus to wired Ethernet and power, then complete first-boot setup for its operating system before installing apps.",
      "Install matched CMR drives or SSDs, create your storage pool with redundancy (mirror or parity) and enable drive health monitoring and alerts.",
      "Create user accounts with strong passwords, keep remote access behind a VPN where possible, and schedule backups to a separate device or cloud target."
    ],
    "compatibilityNotes": [
      "The NucBox G11 Plus is a home-server platform: file services, apps and virtualisation depend on the operating system you run, so check app and driver support for your exact stack.",
      "Drive compatibility is your responsibility: use CMR HDDs for RAID pools, check SSD compatibility lists where the manufacturer publishes them, and avoid SMR drives in parity arrays.",
      "Network speed is capped by the slowest link: switch ports, cabling and client adapters must match the NAS ports to see multi-gigabit transfers.",
      "RAID is not backup. Keep a separate copy of irreplaceable data on another device or in cloud storage."
    ],
    "faqs": [
      {
        "question": "Does the NucBox G11 Plus include hard drives?",
        "answer": "Check the exact configuration before ordering: home-server models are commonly sold barebone or with system storage only, so budget for drives, and memory where it is not included."
      },
      {
        "question": "Can the NucBox G11 Plus run Docker apps or virtual machines?",
        "answer": "That depends on the operating system and configuration you choose. The profile records the official OS position; verify container and VM support for your exact stack before committing."
      },
      {
        "question": "Is RAID on the NucBox G11 Plus a backup?",
        "answer": "No. RAID protects against a drive failure, not deletion, theft, fire or ransomware. Keep an independent backup copy elsewhere."
      }
    ],
    "media": null
  }
];
