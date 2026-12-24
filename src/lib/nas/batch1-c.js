/**
 * NAS Batch 1C data (Buffalo 15 + Western Digital 7 + Seagate 6 +
 * NETGEAR 8 switches + TrueNAS 3 = 39), approved by Rahat 2026-12-24.
 * Data only: not wired into catalogue.js. Official manufacturer sources
 * only, accessed 2026-12-24. No invented specs, prices, ratings or
 * testing: missing evidence is omitted or recorded as unknown,
 * compatibility is conditional (missing evidence is never compatible),
 * exact prices are absent (relative class-based pricePosition only),
 * and regional availability is backend-only evidence. Buffalo systems
 * are populated with a closed OS; WD My Cloud enclosures are ageing
 * (My Cloud Home support planned to Dec 2027) and plain WD Red is SMR;
 * NETGEAR has no current NAS (ReadyNAS end-of-life) so its entries are
 * switches. Media uses exact official manufacturer product images
 * under the recorded editorial/nominative decision with
 * commercial_use_allowed: false; media is null where no exact official
 * image could be proven (12 Buffalo, WD My Cloud Home Duo, Seagate
 * IronWolf Pro, TrueNAS Mini X). All brand logos are null: no official
 * logo asset with clear provenance was confirmed (the Buffalo site
 * icon is a sales-chat mascot, not a logo). Country of origin is null
 * for Western Digital, Seagate and NETGEAR because it was not verified
 * from official sources in this batch.
 */

export const NAS_BATCH1_C_BRANDS = [
  {
    "slug": "buffalo",
    "name": "Buffalo",
    "description": "Japanese manufacturer of populated, pre-configured NAS appliances (LinkStation home and TeraStation SMB/enterprise ranges) running a closed operating system with no root, third-party apps, Docker or VM hosting. Drives are included and Buffalo OP-series drives are the replacement route; UK range availability is unverified in this batch.",
    "country_of_origin": "JP",
    "website_url": "https://buffaloamericas.com",
    "logo": null
  },
  {
    "slug": "western-digital",
    "name": "Western Digital",
    "description": "Storage manufacturer whose NAS line in this batch spans ageing My Cloud enclosures (planned software support to December 2027 for My Cloud Home models), CMR WD Red Plus/Pro NAS hard drives, and My Book desktop USB storage. Plain WD Red is SMR and must not be treated as equivalent to Red Plus/Pro for RAID.",
    "country_of_origin": null,
    "website_url": "https://www.westerndigital.com",
    "logo": null
  },
  {
    "slug": "seagate",
    "name": "Seagate",
    "description": "Storage manufacturer of IronWolf CMR NAS hard drives and IronWolf SATA/NVMe SSDs for NAS cache, tiered and all-flash roles. No current Seagate NAS enclosure is included in this batch; drive compatibility remains subject to each NAS vendor's list.",
    "country_of_origin": null,
    "website_url": "https://www.seagate.com",
    "logo": null
  },
  {
    "slug": "netgear",
    "name": "NETGEAR",
    "description": "Networking manufacturer represented in this batch by multi-gigabit and 10GbE switches for NAS networking only. NETGEAR has no current NAS here: ReadyNAS/ReadyDATA storage is officially end-of-life.",
    "country_of_origin": null,
    "website_url": "https://www.netgear.com",
    "logo": null
  },
  {
    "slug": "truenas",
    "name": "TrueNAS",
    "description": "TrueNAS (iXsystems) OpenZFS home-server/NAS appliances (Mini X, Mini X+ and Mini R) with ECC memory, hot-swap SATA bays, Docker apps and KVM VMs. Cache is SATA SSD L2ARC/SLOG; no NVMe bay is evidenced on the Mini range.",
    "country_of_origin": "US",
    "website_url": "https://www.truenas.com",
    "logo": null
  }
];

export const NAS_BATCH1_C_PRODUCTS = [
  {
    "brandSlug": "buffalo",
    "name": "LinkStation 210",
    "model": "LS210D",
    "slug": "buffalo-linkstation-210",
    "typeSlug": "nas-device",
    "tagline": "1-bay populated home NAS: single included drive, 1GbE, USB 2.0.",
    "description": "The Buffalo LinkStation 210 is an entry-level single-drive home NAS sold populated (2TB, 3TB or 4TB on Buffalo's product page; the 200 Series page also lists a 6TB LS210D0601 variant, so capacity availability varies by listing). With one drive there is no RAID redundancy: if the drive fails, the data on it is gone unless backed up elsewhere. It runs Buffalo's closed LinkStation system with DLNA media serving, WebAccess remote access and NovaBACKUP licences. We would only choose it as a simple shared folder and media store with a separate backup, never as the only copy of anything.",
    "verdict": {
      "headline": "Cheapest way into Buffalo's populated range, but single-drive risk is real.",
      "recommendation": "We recommend the 2-bay LinkStation 220 or 720 instead for almost everyone: RAID 1 mirroring costs little more and removes the single point of failure. Choose the 210 only for non-critical media with another backup in place.",
      "bestFor": "Basic home file sharing and DLNA streaming where a separate backup already exists.",
      "notFor": "Anyone storing the only copy of photos or documents; anyone wanting apps, Docker or transcoding."
    },
    "strengths": [
      "Populated and pre-configured: no drive shopping or RAID setup",
      "DLNA, iTunes and PS3 media serving plus WebAccess personal cloud",
      "Five NovaBACKUP workstation licences and Time Machine support included",
      "Low power draw (max 18-24W depending on capacity)"
    ],
    "considerations": [
      "Single drive: no redundancy at all",
      "Ageing platform: 800MHz-class ARM, 256MB RAM, USB 2.0 only",
      "Closed OS with no apps, Docker or VM hosting",
      "AFP Time Machine support ends after macOS Tahoe 26 for new backups",
      "UK availability unverified; Buffalo Americas evidence is US-focused"
    ],
    "setup": [
      "Connect the single Gigabit Ethernet port to your router and power on; drives are pre-installed.",
      "Run Buffalo's setup wizard / NASNavigator2 and create user accounts before enabling WebAccess remote access.",
      "Set up a second backup target (USB drive or cloud) immediately because the single internal drive has no redundancy."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "Time Machine over AFP: from macOS Tahoe 26 only existing AFP backups continue; full AFP Time Machine support ends in the next major macOS release.",
      "No transcoding or expansion-chassis support is evidenced; treat media serving as direct-play DLNA only."
    ],
    "faqs": [
      {
        "question": "Does the LinkStation 210 come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the LinkStation 210?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "What happens if the drive in the LinkStation 210 fails?",
        "answer": "With a single drive and no RAID, a drive failure means restoring from your separate backup. That is why we recommend a 2-bay model with RAID 1, or a disciplined USB/cloud backup, alongside this model."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "1 (populated)",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2TB, 3TB, 4TB (product page); 6TB LS210D0601 also listed on 200 Series page",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "None (single drive)",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x RJ-45 Gigabit Ethernet (10/100/1000 Mbps)",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "1 x USB 2.0 (480 Mbps)",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "CIFS/SMB, AFP, HTTP/HTTPS, FTP/FTPS",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "8.07 x 1.77 x 5.02 in; 2.43 lb",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 18W (2TB), max 24W (3/4TB); external AC 100-240V",
        "sourceTitle": "Buffalo LinkStation 210 product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo LinkStation 210 product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/linkstation-210",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official specs; capacity variants differ between product and series pages, recorded as a conflict. UK availability and price not evidenced; pricePosition is class-based."
      }
    ],
    "media": null,
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "buffalo",
    "name": "LinkStation 220",
    "model": "LS220D",
    "slug": "buffalo-linkstation-220",
    "typeSlug": "nas-device",
    "tagline": "2-bay populated home NAS: RAID 0/1/JBOD, 1GbE, drives included.",
    "description": "The Buffalo LinkStation 220 is the 2-bay sibling of the 210, sold populated in 4TB, 8TB and 12TB variants with RAID 0, RAID 1 or JBOD. Run in RAID 1 it mirrors your files across both drives, which is the minimum sensible protection for family photos and documents. The platform is old (800MHz-class ARM, 256MB RAM, USB 2.0, Gigabit Ethernet) and the OS is closed, so this is simple file storage and DLNA serving, not an app server. We would pick the newer LinkStation 720 for its 2.5GbE port unless the 220 is significantly cheaper.",
    "verdict": {
      "headline": "Sensible RAID 1 home storage, but an ageing platform.",
      "recommendation": "We recommend RAID 1 mode and a separate backup; RAID protects against a drive failure, not deletion, theft or ransomware. Prefer the LinkStation 720 if prices are close.",
      "bestFor": "Homes wanting mirrored shared storage and media serving with zero drive-selection effort.",
      "notFor": "Anyone wanting Docker, VMs, transcoding or faster-than-Gigabit transfers."
    },
    "strengths": [
      "Populated with RAID pre-configured; RAID 1 mirroring available",
      "DLNA media serving, WebAccess remote access, Time Machine support",
      "Buffalo OP-HDBST-3Y replacement drives are the supported drive route",
      "Quiet, low-power home design (max 48W)"
    ],
    "considerations": [
      "Ageing CPU/RAM and USB 2.0 expansion",
      "Gigabit Ethernet only; no multi-gig upgrade path",
      "Closed OS: no apps, Docker or VM hosting",
      "AFP Time Machine support ends after macOS Tahoe 26 for new backups",
      "UK availability unverified"
    ],
    "setup": [
      "Connect to your router by Gigabit Ethernet; both drives are pre-installed.",
      "Confirm the array is in RAID 1 (not RAID 0) before copying data if redundancy is the goal.",
      "Enable scheduled backup to a USB drive or cloud service; RAID 1 alone is not a backup."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "Compatible replacement drives: Buffalo OP-HDBST-3Y series.",
      "Usable capacity in RAID 1 is half the headline variant capacity."
    ],
    "faqs": [
      {
        "question": "Does the LinkStation 220 come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the LinkStation 220?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "How much usable space does the LinkStation 220 give in RAID 1?",
        "answer": "Half the headline capacity: the 4TB variant gives about 2TB usable, 8TB gives about 4TB, and 12TB gives about 6TB, because every file is mirrored on both drives."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 (populated)",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4TB LS220D0402, 8TB LS220D0802, 12TB LS220D1202",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / JBOD",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "800 MHz dual-issue ARM; 256MB DDR3",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x RJ-45 Gigabit Ethernet",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "1 x USB 2.0",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "8.07 x 3.42 x 5.02 in; 5.5 lb",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 48W; external AC 100-240V",
        "sourceTitle": "Buffalo LinkStation 200 Series page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-210",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo LinkStation 200 Series specifications",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/linkstation-210",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Series-level official specs applied to LS220D variants. UK availability and price not evidenced; pricePosition is class-based."
      }
    ],
    "media": null,
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "buffalo",
    "name": "LinkStation 710",
    "model": "LS710D",
    "slug": "buffalo-linkstation-710",
    "typeSlug": "nas-device",
    "tagline": "1-bay populated home NAS: 2.5GbE, hexa-core CPU, drives included.",
    "description": "The Buffalo LinkStation 710 is a single-bay populated NAS with a hexa-core 1.3GHz CPU, 2GB RAM and a native 2.5GbE port, sold in 2TB, 4TB and 8TB variants. It is a clear step up from the LinkStation 210 in speed and USB expansion (two USB 3.2 Gen 1 ports), but the single drive still means no redundancy. Buffalo's closed OS keeps it simple and harder to attack, at the cost of apps, Docker and transcoding. Treat it as fast shared storage that still needs its own backup.",
    "verdict": {
      "headline": "Fast single-drive storage; redundancy is the missing piece.",
      "recommendation": "We would choose the 2-bay LinkStation 720 for RAID 1 unless this is purely a media/backup target with another copy elsewhere. The 2.5GbE port is genuinely useful with a multi-gig network.",
      "bestFor": "Single-drive media storage and PC/Mac backup target on a 2.5GbE network.",
      "notFor": "Sole-copy storage, app hosting, or anyone needing NFS."
    },
    "strengths": [
      "Native 2.5GbE port future-proofs transfers beyond Gigabit",
      "Populated and pre-configured with NovaBACKUP licence included",
      "Closed system with login monitoring; DLNA and Time Machine support",
      "Cloud sync to Dropbox, OneDrive, Azure and Box"
    ],
    "considerations": [
      "Single drive: no redundancy",
      "Closed OS: no apps, Docker, VMs or transcoding",
      "Only SMB/CIFS and FTP/FTPS file services listed (no NFS/AFP)",
      "UK availability unverified; US-focused evidence"
    ],
    "setup": [
      "Connect the 2.5GbE port to a multi-gig switch or router port to benefit; it also negotiates down to Gigabit.",
      "Drives are pre-installed; run NASNavigator2 and create accounts before enabling WebAccess.",
      "Pair with a USB or cloud backup target; RAID (where fitted) is not a backup."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "2.5GbE needs a 2.5GbE-capable switch/router and client to exceed Gigabit speeds; existing Cat5e cabling is normally sufficient at 2.5GbE.",
      "No transcoding or expansion-chassis support is evidenced."
    ],
    "faqs": [
      {
        "question": "Does the LinkStation 710 come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the LinkStation 710?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Is the LinkStation 710 faster than a Gigabit NAS?",
        "answer": "Yes, if your switch/router and computer also support 2.5GbE: the port negotiates 2.5Gbps and falls back to Gigabit on older networks. The single hard drive, not the network, then becomes the main speed limit for large transfers."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "1 (populated)",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2TB LS710D0201, 4TB LS710D0401, 8TB LS710D0801",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "None (single drive)",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Hexa-core 1.3GHz CPU; 2GB memory",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T RJ-45 (2.5G/1G/100M/10M)",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 + 1 x USB 2.0",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "8.1 x 3.4 x 5 in; package weight 2.9 lb",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 46W; external AC 100-240V",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo LinkStation 700 Series product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs for LS710D/LS720D. UK availability and price not evidenced; pricePosition is class-based."
      }
    ],
    "media": null,
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "buffalo",
    "name": "LinkStation 720",
    "model": "LS720D",
    "slug": "buffalo-linkstation-720",
    "typeSlug": "nas-device",
    "tagline": "2-bay populated home NAS: 2.5GbE, hexa-core CPU, drives included.",
    "description": "The Buffalo LinkStation 720 is a 2-bay populated NAS (4TB, 8TB or 16TB variants) with RAID 0/1/JBOD, a hexa-core 1.3GHz CPU, 2GB RAM and native 2.5GbE. In RAID 1 it mirrors everything across both included drives, and Buffalo OP-HDBST-3Y drives are the supported replacements. The closed OS, login monitoring, DLNA serving, Time Machine support and cloud sync suit hands-off home use; the trade-off is no apps, Docker, VMs or transcoding. For a set-and-forget home NAS, this is the Buffalo we would buy.",
    "verdict": {
      "headline": "Our pick of Buffalo's home range: RAID 1 plus 2.5GbE, zero drive hassle.",
      "recommendation": "We recommend the LinkStation 720 in RAID 1 for homes that want mirrored storage without choosing drives or learning a NAS OS. Add a USB/cloud backup for deletion and ransomware protection.",
      "bestFor": "Family photo/document storage, media serving and computer backup on a modern home network.",
      "notFor": "App/Docker/VM hosting, transcoding, or NFS-dependent workflows."
    },
    "strengths": [
      "Native 2.5GbE port future-proofs transfers beyond Gigabit",
      "Populated and pre-configured with NovaBACKUP licence included",
      "Closed system with login monitoring; DLNA and Time Machine support",
      "Cloud sync to Dropbox, OneDrive, Azure and Box"
    ],
    "considerations": [
      "RAID 1 halves usable capacity",
      "Closed OS: no apps, Docker, VMs or transcoding",
      "Only SMB/CIFS and FTP/FTPS file services listed (no NFS/AFP)",
      "UK availability unverified; US-focused evidence"
    ],
    "setup": [
      "Connect the 2.5GbE port to a multi-gig switch or router port to benefit; it also negotiates down to Gigabit.",
      "Drives are pre-installed; run NASNavigator2 and create accounts before enabling WebAccess.",
      "Pair with a USB or cloud backup target; RAID (where fitted) is not a backup."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "2.5GbE needs a 2.5GbE-capable switch/router and client to exceed Gigabit speeds; existing Cat5e cabling is normally sufficient at 2.5GbE.",
      "No transcoding or expansion-chassis support is evidenced."
    ],
    "faqs": [
      {
        "question": "Does the LinkStation 720 come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the LinkStation 720?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "How much usable space does the LinkStation 720 give in RAID 1?",
        "answer": "Half the headline capacity: about 2TB from the 4TB variant, 4TB from 8TB, and 8TB from the 16TB variant, because files are mirrored on both drives."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 (populated)",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4TB LS720D0402, 8TB LS720D0802, 16TB LS720D1602",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / JBOD",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Hexa-core 1.3GHz CPU; 2GB memory",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T RJ-45 (2.5G/1G/100M/10M)",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 + 1 x USB 2.0",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "8.1 x 3.6 x 5.0 in; package weight 5.1 lb",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 48W; external AC 100-240V",
        "sourceTitle": "Buffalo LinkStation 700 Series product page",
        "sourceUrl": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo LinkStation 700 Series product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/linkstation-700-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs for LS710D/LS720D. UK availability and price not evidenced; pricePosition is class-based."
      }
    ],
    "media": null,
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3220DN",
    "model": "TS3220DN",
    "slug": "buffalo-terastation-ts3220dn",
    "typeSlug": "nas-device",
    "tagline": "2-bay populated SMB desktop NAS: 2.5GbE + 1GbE, RAID 0/1/JBOD.",
    "description": "The Buffalo TeraStation TS3220DN is a 2-bay desktop NAS for small offices (Buffalo positions the 3020 series for 10-30 users), sold populated with NAS-grade drives and RAID pre-configured. It pairs an Annapurna Labs AL214 quad-core CPU and 1GB RAM with one 2.5GbE and one Gigabit port, iSCSI, replication, Active Directory and cloud sync. Buffalo's spec table lists 4TB and 8TB capacities while a 16TB part number (TS3220DN1602) also appears, so confirm the exact variant before ordering. We would choose the 4-bay TS3420DN for RAID 5/6 growth unless desk space or budget is tight.",
    "verdict": {
      "headline": "Capable small-office starter, but 2 bays cap your growth.",
      "recommendation": "We recommend RAID 1 and an off-device backup. If you expect to outgrow mirrored capacity, start with the 4-bay TS3420DN or TS3430DN instead.",
      "bestFor": "Small offices wanting pre-configured mirrored storage with AD and replication.",
      "notFor": "Growing teams needing RAID 5/6, apps/Docker, or VM hosting."
    },
    "strengths": [
      "Populated NAS-grade drives with RAID pre-configured: fastest route to protected shared storage",
      "Closed system, 256-bit AES drive encryption and two-factor authentication",
      "Replication, failover, Active Directory, UPS support and cloud sync (Dropbox, Amazon S3, Azure, OneDrive)",
      "Hot-swap drives with hot-spare support; 3-year warranty",
      "Dual LAN (2.5GbE + 1GbE) for failover or trunking"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "Only 1GB RAM on 3020 models limits concurrent services",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3220DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3220DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Can the TS3220DN act as storage for VMware or Hyper-V?",
        "answer": "Yes, as an iSCSI target for external hosts. The NAS itself does not host virtual machines, containers or third-party apps because Buffalo's OS is closed."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 (populated)",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4TB, 8TB in spec table; 16TB part TS3220DN1602 also listed",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL214 1.4GHz quad-core; 1GB DDR3",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "CIFS/SMB, AFP, FTP/FTPS/SFTP, NFS; iSCSI",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 85W, transfer 34W, idle 30W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.1 x 6.7 x 6.7 in; 9.7 lb",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3020 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3420DN",
    "model": "TS3420DN",
    "slug": "buffalo-terastation-ts3420dn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated SMB desktop NAS: RAID 5/6/10, 2.5GbE + 1GbE.",
    "description": "The Buffalo TeraStation TS3420DN is the 4-bay desktop model in the 3020 series, sold populated with 2 or 4 NAS-grade drives in 4TB to 32TB variants and RAID pre-configured. RAID 5, 6 and 10 join RAID 0/1/JBOD, giving real capacity efficiency and dual-parity options the 2-bay model cannot. The AL214 quad-core CPU, 1GB RAM, dual LAN (2.5GbE + Gigabit), iSCSI, replication and Active Directory suit a small office that wants appliance simplicity. The newer TS3430DN doubles RAM and CPU speed, so we would compare prices before committing.",
    "verdict": {
      "headline": "The sensible 3020 desktop for most small offices.",
      "recommendation": "We recommend RAID 6 (or RAID 10 for performance) with a hot spare where capacity allows, plus replication or cloud backup off the device.",
      "bestFor": "Offices of roughly 10-30 users needing protected shared storage without NAS administration overhead.",
      "notFor": "App hosting, Docker/VMs, transcoding, or 10GbE networking."
    },
    "strengths": [
      "Populated NAS-grade drives with RAID pre-configured: fastest route to protected shared storage",
      "Closed system, 256-bit AES drive encryption and two-factor authentication",
      "Replication, failover, Active Directory, UPS support and cloud sync (Dropbox, Amazon S3, Azure, OneDrive)",
      "Hot-swap drives with hot-spare support; 3-year warranty",
      "RAID 5/6/10 with hot spare and rapid RAID change"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "Only 1GB RAM on 3020 models limits concurrent services",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3420DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3420DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Which RAID level should I use on the TS3420DN?",
        "answer": "RAID 6 survives two drive failures and suits larger drives; RAID 10 is faster for small-file workloads but halves capacity. Either way, keep a separate backup: RAID is availability, not backup."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (2 or 4 drives populated)",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 8, 16, 32TB",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL214 1.4GHz quad-core; 1GB DDR3",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "CIFS/SMB, AFP, FTP/FTPS/SFTP, NFS; iSCSI",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 85W, transfer 57W, idle 48W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.1 x 6.7 x 8.5 in; 15.7 lb",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3020 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3020-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3420RN",
    "model": "TS3420RN",
    "slug": "buffalo-terastation-ts3420rn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated 1U rackmount NAS: RAID 5/6/10, 2.5GbE + 1GbE, rails included.",
    "description": "The Buffalo TeraStation TS3420RN puts the 3020 platform into a 1U rackmount chassis with rail kit included, sold populated with 2 or 4 drives in variants from 4TB to 64TB. RAID 0/1/5/6/10/JBOD, hot spares, iSCSI, replication, Active Directory and cloud sync carry over from the desktop models, with three USB 3.2 Gen 1 ports. It suits a small server rack where a desktop tower would be out of place. The TS3430RN is the faster successor; choose this model when its price reflects the older AL214/1GB platform.",
    "verdict": {
      "headline": "Rackmount appliance simplicity for small server rooms.",
      "recommendation": "We recommend RAID 6 with a hot spare and UPS-backed shutdown. Compare against the TS3430RN before buying; the newer CPU/RAM is worth a modest premium.",
      "bestFor": "Small offices with a rack wanting pre-configured protected storage.",
      "notFor": "10GbE workloads, app hosting, or silent office placement (rack fans)."
    },
    "strengths": [
      "Populated NAS-grade drives with RAID pre-configured: fastest route to protected shared storage",
      "Closed system, 256-bit AES drive encryption and two-factor authentication",
      "Replication, failover, Active Directory, UPS support and cloud sync (Dropbox, Amazon S3, Azure, OneDrive)",
      "Hot-swap drives with hot-spare support; 3-year warranty",
      "1U rackmount with rail kit included",
      "Variants up to 64TB populated"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "Only 1GB RAM on 3020 models limits concurrent services",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3420RN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3420RN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Does the TS3420RN include rack rails?",
        "answer": "Yes, Buffalo includes a rail kit with the TS3420RN. Confirm your rack depth against the 16.9-inch unit depth before ordering."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (2 or 4 drives populated), 1U rackmount",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 8, 16, 32, 48, 64TB",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL214 1.4GHz quad-core; 1GB DDR3",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "3 x USB 3.2 Gen 1",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 100W, transfer 59W, idle 52W",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "16.9 x 16.93 x 1.74 in; 19 lb; rail kit included",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3020 Series Rackmount product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3020-series-rackmount",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": {
      "filename": "buffalo-terastation-ts3420rn.webp",
      "alt_text": "Buffalo TeraStation TS3420RN 4-bay rackmount NAS front angle with Buffalo Made in Japan and TAA badges",
      "source_name": "Buffalo Americas official product page image",
      "original_url": "https://buffaloamericas.com/images/product_images/5011/ts3020-rh-2.png",
      "licence": "Buffalo Americas legal page states no content-reuse terms; no express image licence found",
      "licence_evidence_url": "https://buffaloamericas.com/about/legal",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3230DN",
    "model": "TS3230DN",
    "slug": "buffalo-terastation-ts3230dn",
    "typeSlug": "nas-device",
    "tagline": "2-bay populated SMB desktop NAS: Btrfs snapshots, 2.5GbE + 1GbE.",
    "description": "The Buffalo TeraStation TS3230DN is the 2-bay desktop model in the faster 3030 series: Annapurna Labs AL-524 2.0GHz quad-core, 2GB DDR4, Btrfs with snapshots, and dual LAN (2.5GbE + Gigabit). It is sold populated in 4TB, 8TB and 16TB variants with RAID 0/1/JBOD pre-configured. Snapshots add ransomware rollback that the 3020 series lacks, which matters more than raw speed for most small offices. We would still steer growing offices to the 4-bay TS3430DN for RAID 6.",
    "verdict": {
      "headline": "The 2-bay Buffalo to buy, thanks to Btrfs snapshots.",
      "recommendation": "We recommend RAID 1 with scheduled snapshots and an off-device backup. Choose the TS3430DN if capacity growth or RAID 6 is likely.",
      "bestFor": "Small offices wanting mirrored storage with snapshot rollback and zero drive selection.",
      "notFor": "RAID 5/6 growth, app hosting, Docker/VMs or 10GbE."
    },
    "strengths": [
      "Populated NAS-grade drives, RAID pre-configured, Btrfs snapshots",
      "Closed system with 256-bit encryption, real-time threat detection and abnormal file-activity detection",
      "iSCSI, replication, failover, Active Directory, UPS and cloud sync",
      "Faster AL-524 quad-core CPU and 2GB DDR4 than the 3020 series; 3-year warranty",
      "Lower idle power (20W) than the 3020 equivalent"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "2GB RAM is adequate for file services, not app hosting",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3230DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3230DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Do snapshots on the TS3230DN replace a backup?",
        "answer": "No. Btrfs snapshots roll back deletions and ransomware encryption on the same device, but they do not survive theft, fire or device failure. Keep a replicated or cloud copy as well."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 (populated)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 8, 16TB",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL-524 2.0GHz quad-core; 2GB DDR4",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "SMB/CIFS, AFP, FTP, SFTP, NFS, HTTP/HTTPS; iSCSI",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 85W, transfer 29W, idle 20W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.1 x 6.7 x 6.7 in; 9.5 lb",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3030 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3430DN",
    "model": "TS3430DN",
    "slug": "buffalo-terastation-ts3430dn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated SMB desktop NAS: RAID 5/6/10, Btrfs snapshots, 2.5GbE.",
    "description": "The Buffalo TeraStation TS3430DN is the 4-bay desktop heart of the 3030 series, sold populated with 2 or 4 drives in 4TB to 32TB variants. RAID 5/6/10, Btrfs snapshots, the AL-524 2.0GHz quad-core CPU, 2GB DDR4 and dual LAN (2.5GbE + Gigabit) make it a balanced small-office appliance: protected storage, snapshot rollback, iSCSI, replication and Active Directory without administering a NAS OS. It is the Buffalo desktop we would recommend to most small businesses that do not need 10GbE or apps.",
    "verdict": {
      "headline": "Our pick for small-office Buffalo storage.",
      "recommendation": "We recommend RAID 6 with scheduled Btrfs snapshots and cloud/replication backup. Step up to the TS5420DN only if you need 10GbE or more RAM.",
      "bestFor": "Offices wanting RAID 6, snapshots and appliance simplicity on a desk or shelf.",
      "notFor": "10GbE networking, Docker/VM hosting, transcoding or expansion chassis."
    },
    "strengths": [
      "Populated NAS-grade drives, RAID pre-configured, Btrfs snapshots",
      "Closed system with 256-bit encryption, real-time threat detection and abnormal file-activity detection",
      "iSCSI, replication, failover, Active Directory, UPS and cloud sync",
      "Faster AL-524 quad-core CPU and 2GB DDR4 than the 3020 series; 3-year warranty",
      "RAID 5/6/10 with hot spare and rapid RAID change"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "2GB RAM is adequate for file services, not app hosting",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3430DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3430DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "TS3430DN or TS3420DN: which should I buy?",
        "answer": "The TS3430DN: its AL-524 CPU is faster, RAM doubles to 2GB, and Btrfs snapshots add ransomware rollback the 3020 series lacks. Buy the TS3420DN only at a clear discount."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (2 or 4 drives populated)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 8, 16, 32TB",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL-524 2.0GHz quad-core; 2GB DDR4",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 (5Gbps)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "SMB/CIFS, AFP, FTP, SFTP, NFS, HTTP/HTTPS; iSCSI",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 85W, transfer 42W, idle 33W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.1 x 6.7 x 8.5 in; 10.6 lb (2 drives) / 13.7 lb (4 drives)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3030 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3030 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3030-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS3430RN",
    "model": "TS3430RN",
    "slug": "buffalo-terastation-ts3430rn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated 1U rackmount NAS: RAID 5/6/10, Btrfs, 2.5GbE.",
    "description": "The Buffalo TeraStation TS3430RN is the 1U rackmount version of the 3030 platform, sold populated with 2 or 4 drives in 4TB to 32TB variants. It carries the AL-524 2.0GHz quad-core CPU, 2GB DDR4, Btrfs snapshots, RAID 5/6/10, dual LAN (2.5GbE + Gigabit) and three USB ports (2 x USB 3.2 Gen 1, 1 x USB 2.0). For a small rack that needs protected, snapshot-capable storage without NAS administration, it is a clean fit; the TS5420RN adds 10GbE and 8GB RAM for heavier workloads.",
    "verdict": {
      "headline": "Rackmount 3030: snapshots and RAID 6 in 1U.",
      "recommendation": "We recommend RAID 6, scheduled snapshots, UPS-backed shutdown and an off-device backup. Choose the TS5420RN if 10GbE is on the roadmap.",
      "bestFor": "Small server racks needing appliance storage with rollback protection.",
      "notFor": "10GbE-first networks, app hosting, or quiet-room placement."
    },
    "strengths": [
      "Populated NAS-grade drives, RAID pre-configured, Btrfs snapshots",
      "Closed system with 256-bit encryption, real-time threat detection and abnormal file-activity detection",
      "iSCSI, replication, failover, Active Directory, UPS and cloud sync",
      "Faster AL-524 quad-core CPU and 2GB DDR4 than the 3020 series; 3-year warranty",
      "1U rackmount form factor"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting",
      "2GB RAM is adequate for file services, not app hosting",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS3430RN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS3430RN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "How does the TS3430RN differ from the TS3430DN desktop?",
        "answer": "Same 3030 platform (CPU, RAM, Btrfs, RAID, dual LAN) in a 1U rackmount chassis with an extra USB 2.0 port. Choose by where it will live: rack or desk."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (2 or 4 drives populated), 1U rackmount",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 8, 16, 32TB",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL-524 2.0GHz quad-core; 2GB DDR4",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 2.5GBASE-T + 1 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 + 1 x USB 2.0",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 85W, transfer 44W, idle 33W",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "16.9 x 16.9 x 1.7 in; 13.9 lb (2 drives) / 17.0 lb (4 drives)",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 3030 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 3030 Series Rackmount product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-3030-series-rackmount",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS5420DN",
    "model": "TS5420DN",
    "slug": "buffalo-terastation-ts5420dn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated desktop NAS: 10GbE, 8GB RAM, Btrfs immutable snapshots.",
    "description": "The Buffalo TeraStation TS5420DN is a 4-bay desktop NAS with a built-in 10GBASE-T port, two Gigabit ports, an AL524 quad-core CPU and 8GB DDR4 (ECC is not stated for the desktop models). Sold populated with 2 or 4 CMR NAS drives in variants from 8TB to 80TB, it adds Btrfs immutable snapshots, VMware/Hyper-V certified iSCSI storage, replication and failover to Buffalo's closed, pre-configured formula. USB evidence conflicts between Buffalo pages (USB 3.0 vs USB 3.2 Gen 1 port labelling), so check the datasheet revision before relying on USB speed. For a small office stepping up to 10GbE without administering a NAS OS, this is a strong, simple option.",
    "verdict": {
      "headline": "10GbE appliance storage without the admin burden.",
      "recommendation": "We recommend RAID 6 (or RAID 10) with immutable snapshots and a 10GbE switch port to feed it. Confirm USB generation on the exact datasheet if USB backup speed matters.",
      "bestFor": "Offices moving to 10GbE that want populated, pre-configured storage with snapshot rollback.",
      "notFor": "Docker/VM hosting, transcoding, expansion chassis, or ECC-mandated policies (unstated here)."
    },
    "strengths": [
      "10GbE built in plus dual Gigabit ports",
      "8GB DDR4, Btrfs snapshots including immutable snapshots",
      "Populated CMR NAS drives, RAID pre-configured, VMware/Hyper-V certified iSCSI storage",
      "Closed system, 2FA, threat detection, replication, failover and cloud sync; 3-year warranty",
      "Variants up to 80TB populated"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting (iSCSI target only)",
      "ECC memory not stated for desktop 5020 models; do not assume it",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model.",
      "ECC memory is not stated for TS5420DN; the rackmount TS5420RN comparison chart lists ECC. Treat desktop ECC as unknown, not compatible with an ECC requirement."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS5420DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS5420DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Does the TS5420DN have ECC memory?",
        "answer": "Buffalo does not state ECC for the desktop TS5420DN; it lists 8GB DDR4. The rackmount TS5420RN is chart-listed with ECC. If ECC is a hard requirement, choose the rackmount model or get written confirmation."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (2 or 4 CMR drives populated)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "8, 16, 24, 32, 40, 48, 64, 80TB",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL524 2.04GHz quad-core; 8GB DDR4 (ECC not stated)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots and immutable snapshots",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GBASE-T + 2 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.x + 2 x USB 2.0 (Buffalo pages conflict on USB 3.0 vs 3.2 labelling)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "CIFS/SMB, AFP, FTP/FTPS/SFTP, NFS; iSCSI, VMware/Hyper-V certified storage",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 100W, transfer 72W, idle 56W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.06 x 6.69 x 8.46 in; 12.41 lb",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 5020 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": {
      "filename": "buffalo-terastation-ts5420dn.webp",
      "alt_text": "Buffalo TeraStation TS5420DN 4-bay desktop NAS front view",
      "source_name": "Buffalo TeraStation 5020 datasheet product photo (official PDF)",
      "original_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
      "licence": "Buffalo Americas legal page states no content-reuse terms; no express image licence found",
      "licence_evidence_url": "https://buffaloamericas.com/about/legal",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS5820DN",
    "model": "TS5820DN",
    "slug": "buffalo-terastation-ts5820dn",
    "typeSlug": "nas-device",
    "tagline": "8-bay populated desktop NAS: 10GbE, 8GB RAM, up to 160TB variants.",
    "description": "The Buffalo TeraStation TS5820DN stretches the 5020 desktop platform to 8 bays, sold populated with 4 or 8 CMR NAS drives in variants from 32TB to 160TB. It keeps the AL524 quad-core CPU, 8GB DDR4 (ECC not stated), 10GBASE-T plus dual Gigabit LAN, Btrfs immutable snapshots, iSCSI with VMware/Hyper-V certification, replication and failover. Eight bays make RAID 6 with a hot spare practical at serious capacities while staying a closed, pre-configured appliance. It is a lot of storage without a rack; plan for its size, weight and idle power (97W) accordingly.",
    "verdict": {
      "headline": "Serious populated capacity without going rackmount.",
      "recommendation": "We recommend RAID 6 plus hot spare, immutable snapshots and a 10GbE feed. If you have a rack, compare the TS51220RH; if not, this is Buffalo's desktop ceiling.",
      "bestFor": "Media teams and offices needing 8-bay RAID 6 capacity in a desktop tower.",
      "notFor": "App/VM hosting, transcoding, or low-power/quiet-room requirements."
    },
    "strengths": [
      "10GbE built in plus dual Gigabit ports",
      "8GB DDR4, Btrfs snapshots including immutable snapshots",
      "Populated CMR NAS drives, RAID pre-configured, VMware/Hyper-V certified iSCSI storage",
      "Closed system, 2FA, threat detection, replication, failover and cloud sync; 3-year warranty",
      "8 bays: RAID 6 + hot spare at up to 160TB populated"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting (iSCSI target only)",
      "ECC memory not stated for desktop 5020 models; do not assume it",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model.",
      "ECC memory is not stated for TS5820DN; treat ECC as unknown."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS5820DN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS5820DN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "How much usable space does RAID 6 give on the TS5820DN?",
        "answer": "With eight equal drives, RAID 6 uses two drives' worth of parity, so roughly six-eighths of the raw populated capacity is usable before filesystem overhead; a hot spare reduces that further."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "8 (4 or 8 CMR drives populated)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "32, 48, 64, 80, 96, 128, 160TB",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL524 2.04GHz quad-core; 8GB DDR4 (ECC not stated)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots and immutable snapshots",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GBASE-T + 2 x 1000BASE-T",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 + 2 x USB 2.0",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "file_services",
        "label": "File services",
        "value": "CIFS/SMB, AFP, FTP/FTPS/SFTP, NFS; iSCSI, VMware/Hyper-V certified storage",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 150W, transfer 112W, idle 97W; internal AC 100-240V",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "9.06 x 11.81 x 8.46 in; 23.72-26.91 lb",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 5020 Series Desktop product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 5020 Series Desktop product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-desktop",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": {
      "filename": "buffalo-terastation-ts5820dn.webp",
      "alt_text": "Buffalo TeraStation TS5820DN 8-bay desktop NAS front view",
      "source_name": "Buffalo TeraStation 5020 datasheet product photo (official PDF)",
      "original_url": "https://buffaloamericas.com/images/product_images/TS5020_Datasheet_V9.pdf",
      "licence": "Buffalo Americas legal page states no content-reuse terms; no express image licence found",
      "licence_evidence_url": "https://buffaloamericas.com/about/legal",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS5420RN",
    "model": "TS5420RN",
    "slug": "buffalo-terastation-ts5420rn",
    "typeSlug": "nas-device",
    "tagline": "4-bay populated rackmount NAS: 10GbE, 8GB ECC DDR4 (chart-listed), Btrfs.",
    "description": "The Buffalo TeraStation TS5420RN is the 4-bay rackmount member of the 5020 family: AL524 quad-core CPU, 8GB DDR4 listed as ECC in Buffalo's rackmount comparison chart, 10GBASE-T plus dual Gigabit LAN, Btrfs immutable snapshots and VMware/Hyper-V certified iSCSI storage, sold populated and RAID pre-configured. Capacity evidence spans 16-48TB in the older datasheet and up to 80TB in the newer comparison chart, so confirm the exact SKU. Detailed current spec tables were not fully published on the product page; values here cite the chart/datasheet evidence. It is the rackmount to choose when ECC and 10GbE both matter.",
    "verdict": {
      "headline": "The ECC-listed 10GbE rackmount in Buffalo's mid-range.",
      "recommendation": "We recommend RAID 6 with immutable snapshots and UPS-backed shutdown. Verify the exact capacity SKU and ECC listing with Buffalo before purchase, as evidence spans document revisions.",
      "bestFor": "Racks needing 10GbE appliance storage with ECC-listed memory.",
      "notFor": "App/VM hosting or buyers needing a fully published current spec table."
    },
    "strengths": [
      "10GbE built in plus dual Gigabit ports",
      "8GB DDR4, Btrfs snapshots including immutable snapshots",
      "Populated CMR NAS drives, RAID pre-configured, VMware/Hyper-V certified iSCSI storage",
      "Closed system, 2FA, threat detection, replication, failover and cloud sync; 3-year warranty",
      "ECC DDR4 listed in Buffalo's rackmount comparison chart"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting (iSCSI target only)",
      "Capacity range differs between datasheet (16-48TB) and comparison chart (to 80TB); confirm SKU",
      "UK availability unverified; Buffalo Americas evidence is US-focused",
      "Buffalo does not publish noise figures for these models"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS5420RN come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS5420RN?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Is the TS5420RN memory ECC?",
        "answer": "Buffalo's rackmount comparison chart lists 8GB ECC DDR4 for the TS5420RN, unlike the desktop model where ECC is unstated. Confirm against the current datasheet for the exact SKU before relying on it."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "4 (populated), rackmount",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "16-48TB (datasheet); comparison chart extends to 80TB",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL524 quad-core; 8GB ECC DDR4 (comparison chart)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots and immutable snapshots",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "1 x 10GBASE-T + 2 x 1000BASE-T (comparison chart)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 + 2 x USB 2.0",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 100W, transfer 75W, idle 63W (datasheet)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3 years",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 5020 Series Rackmount product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "premium"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS51220RH",
    "model": "TS51220RH",
    "slug": "buffalo-terastation-ts51220rh",
    "typeSlug": "nas-device",
    "tagline": "12-bay populated rackmount NAS: dual 10GbE, 16GB RAM, SSD cache option.",
    "description": "The Buffalo TeraStation TS51220RH is a 12-bay rackmount NAS sold populated with 4 or 12 enterprise-grade drives in variants from 16TB to 240TB. It carries an AL524 quad-core CPU, 16GB DDR4 (chart-listed ECC), dual 10GBASE-T plus dual Gigabit LAN, Btrfs immutable snapshots, iSCSI and an optional SSD cache. That cache accelerates the HDD pool; it is not an NVMe storage pool. A 5-year warranty with registration and FIPS 140 CAVP validation suit compliance-minded buyers. The Xeon-based TS71210RH is faster; this model is the value end of Buffalo's 12-bay rack range.",
    "verdict": {
      "headline": "12-bay populated rack storage with SSD cache option.",
      "recommendation": "We recommend RAID 6 with hot spare, immutable snapshots and dual 10GbE feeds. Budget the SSD cache as acceleration only, never as primary storage.",
      "bestFor": "Organisations needing large pre-configured rack capacity with compliance validation.",
      "notFor": "NVMe-pool designs, app/VM hosting, or maximum CPU performance."
    },
    "strengths": [
      "10GbE built in plus dual Gigabit ports",
      "8GB DDR4, Btrfs snapshots including immutable snapshots",
      "Populated CMR NAS drives, RAID pre-configured, VMware/Hyper-V certified iSCSI storage",
      "Closed system, 2FA, threat detection, replication, failover and cloud sync; 3-year warranty",
      "12 bays, variants to 240TB populated",
      "Optional SSD caching; 5-year warranty with registration",
      "FIPS 140 CAVP validated"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting (iSCSI target only)",
      "SSD cache only: no NVMe storage pool",
      "Some values cite Buffalo's comparison chart/older datasheet; confirm exact SKU",
      "UK availability unverified"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model.",
      "SSD/NVMe support is cache-only on this model; do not plan an all-flash or NVMe pool."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS51220RH come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS51220RH?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Can I build an NVMe storage pool in the TS51220RH?",
        "answer": "No. Buffalo supports SSD caching to accelerate the hard-drive pool; there is no NVMe storage-pool option on this model."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "12 (4 or 12 enterprise drives populated), rackmount",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "16TB to 240TB depending on populated count",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Annapurna Labs Alpine AL524 quad-core; 16GB DDR4 (ECC per comparison chart)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots and immutable snapshots",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x 10GBASE-T + 2 x 1000BASE-T (comparison chart)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 + 2 x USB 2.0",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "ssd_cache",
        "label": "SSD cache",
        "value": "Optional SSD caching (cache only, not a storage pool)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 500W, transfer 177W, idle 135W (datasheet)",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5 years with registration",
        "sourceTitle": "Buffalo TeraStation 5020 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 5020 Series Rackmount product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-5020-series-rackmount",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "buffalo",
    "name": "TeraStation TS71210RH",
    "model": "TS71210RH",
    "slug": "buffalo-terastation-ts71210rh",
    "typeSlug": "nas-device",
    "tagline": "12-bay 2U populated rackmount NAS: Xeon D, quad 10GbE, PCIe Gen 4, redundant PSU.",
    "description": "The Buffalo TeraStation TS71210RH is Buffalo's flagship 12-bay 2U rackmount NAS: Intel Xeon D-1713NT quad-core, 16GB ECC DDR4 expandable to 64GB, four 10GBASE-T ports, two PCIe Gen 4 x8 slots for SSD caching or 25/40GbE cards, and a redundant power supply. It is sold partially populated (4 drives, 32-80TB) or fully populated (12 drives, 96-240TB) with enterprise CMR drives and RAID pre-configured. Btrfs snapshots, SMB multichannel, iSCSI/iSER, FIPS 140 CAVP validation and a 5-year next-business-day warranty (registration) complete an enterprise appliance that still runs Buffalo's closed OS: no Docker, VMs or third-party apps on the box itself.",
    "verdict": {
      "headline": "Buffalo's enterprise ceiling: Xeon, quad 10GbE, redundant PSU.",
      "recommendation": "We recommend RAID 6 with hot spare, immutable snapshots, UPS and the SSD cache option for IOPS-heavy workloads. Choose it over the TS51220RH when CPU, networking headroom or redundant power matter.",
      "bestFor": "Data-intensive SMB/enterprise racks wanting pre-configured storage with support cover.",
      "notFor": "App/VM hosting on the NAS, NVMe pools, or low-power/quiet environments (238W idle)."
    },
    "strengths": [
      "Xeon D CPU, 16GB ECC expandable to 64GB, redundant PSU included",
      "Four 10GbE ports plus PCIe Gen 4 x8 slots for 25/40GbE or SSD cache",
      "Btrfs snapshots, SMB multichannel, iSCSI/iSER, FIPS 140 CAVP validated",
      "5-year NBD warranty with registration; populated enterprise CMR drives"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VM hosting (iSCSI/iSER target only)",
      "SSD support is cache-only; no NVMe storage pool",
      "High idle power (238W) and rack fan noise; server-room product",
      "UK availability unverified; Buffalo Americas evidence is US-focused"
    ],
    "setup": [
      "Drives are pre-installed and RAID pre-configured; rack the unit or place it with airflow and connect both LAN ports if using failover/port trunking.",
      "Initialise through Buffalo's setup tools, set a strong admin password and enable two-factor authentication where offered.",
      "Configure snapshots/replication and an off-device backup before moving production data onto it."
    ],
    "compatibilityNotes": [
      "Sold populated with drives pre-installed and RAID pre-configured; it is not a diskless enclosure, and Buffalo OP-series replacement drives are the practical drive route.",
      "Closed Buffalo OS: no root access, third-party apps, Docker or VM hosting on the NAS itself.",
      "iSCSI target support lets external VMware/Hyper-V hosts use the NAS as storage; it does not host VMs on the NAS.",
      "No transcoding or expansion-chassis support is evidenced; capacity growth means larger Buffalo OP-series drives or a bigger model.",
      "Optional 10GbE SFP+, 25GbE SFP28 and 40GbE QSFP cards use the PCIe slots; compatible SSD cache is Buffalo OP-NVSSD series, memory OP-ECCMEM-16G, drives OP-HDHU2 series."
    ],
    "faqs": [
      {
        "question": "Does the TeraStation TS71210RH come with hard drives included?",
        "answer": "Yes. Buffalo sells this model populated with drives pre-installed and RAID pre-configured, in the capacity variants listed in the specifications. It is not sold as an empty enclosure to fill with your own drives."
      },
      {
        "question": "Can I run Docker, virtual machines or my own apps on the TeraStation TS71210RH?",
        "answer": "No. Buffalo uses a closed operating system with no root access, so third-party apps, Docker containers and VM hosting on the NAS itself are not supported. Where iSCSI is listed, that lets an external VMware or Hyper-V host use the NAS as storage; it does not host the VMs."
      },
      {
        "question": "Can the TS71210RH host virtual machines?",
        "answer": "No. It is certified storage for external VMware/Hyper-V hosts over iSCSI/iSER, but Buffalo's closed OS does not host VMs, containers or third-party apps on the NAS itself."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "12 (4 or 12 enterprise CMR drives populated), 2U rackmount",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "Partial: 32, 48, 64, 80TB; Full: 96, 144, 192, 240TB",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / 5 / 6 / 10 / JBOD; hot spare and hot swap supported",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Intel Xeon D-1713NT 2.2GHz quad-core (turbo 3.5GHz); 16GB ECC DDR4, expandable to 64GB",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem",
        "value": "Btrfs with snapshots; SMB multichannel",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "4 x 10GBASE-T; optional 10GbE SFP+ / 25GbE SFP28 / 40GbE QSFP cards",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "expansion",
        "label": "Expansion",
        "value": "2 x PCIe Gen 4 x8; SSD caching supported (cache only)",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 3.2 Gen 1 + 2 x USB 2.0",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 500W, transfer 251W, idle 238W; redundant PSU included",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "29.0 x 18.9 x 3.5 in; 41.7 lb partial / 54.2 lb full",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5 years with NBD services on registration",
        "sourceTitle": "Buffalo TeraStation 7010 Series Rackmount product page",
        "sourceUrl": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Buffalo TeraStation 7010 Series Rackmount product page",
        "publisher": "Buffalo Americas",
        "url": "https://buffaloamericas.com/products/terastation-7010-series-rackmount",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official series specs. UK availability and price not evidenced; pricePosition is class-based. Noise figures not published by Buffalo for this model."
      }
    ],
    "media": null,
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "western-digital",
    "name": "My Cloud Home",
    "model": "My Cloud Home",
    "slug": "western-digital-my-cloud-home",
    "typeSlug": "nas-device",
    "tagline": "Single-drive personal cloud: Gigabit Ethernet, USB 3.0, app-based access.",
    "description": "The Western Digital My Cloud Home is a single-drive personal cloud box (2TB to 8TB variants) that WD itself distinguishes from a NAS: it is a simple centralised store with app and web access, Plex/Chromecast/Sonos streaming claims and USB 3.0 expansion. There is no RAID and no redundancy. Critically, WD's lifecycle policy plans software support from October 2017 to December 2027, so this is an ageing platform with a visible end date. We would not buy it new as primary storage in 2026; a current 2-bay NAS with RAID 1 is the safer home for family data.",
    "verdict": {
      "headline": "Simple personal cloud, but ageing and single-drive.",
      "recommendation": "We recommend against buying new for primary storage: support is planned to end December 2027 and one drive means one point of failure. Existing owners should keep a separate backup and plan migration.",
      "bestFor": "Existing owners needing simple app-based file access with a backup elsewhere.",
      "notFor": "New buyers wanting a long-life NAS, RAID, or the only copy of important data."
    },
    "strengths": [
      "Very simple app/web setup; personal cloud without subscription",
      "Plex, Chromecast and Sonos streaming support claimed by WD",
      "USB 3.0 port for expansion/backup",
      "Compact, quiet single-drive design"
    ],
    "considerations": [
      "Single drive: no redundancy",
      "Ageing platform: planned software support ends December 2027",
      "WD positions it as 'unlike a NAS': limited NAS features and no app ecosystem depth",
      "Gigabit Ethernet only; no transcoding performance evidenced"
    ],
    "setup": [
      "Connect Gigabit Ethernet and power, then set up through WD's app/web flow with a strong account password.",
      "Enable automatic backup of phones/computers, then add a second copy (USB or cloud) because the single drive is not redundant.",
      "Note the December 2027 support end in your replacement planning."
    ],
    "compatibilityNotes": [
      "Single included drive; no RAID or drive-bay expansion evidenced.",
      "Streaming claims are WD's; hardware transcoding performance is not evidenced, so treat Plex use as direct-play dependent.",
      "Software support planned October 2017-December 2027 per WD lifecycle policy."
    ],
    "faqs": [
      {
        "question": "Is the My Cloud Home a NAS?",
        "answer": "WD itself says it is unlike a NAS: a simple centralised personal cloud. It shares files over your network, but lacks the RAID, app and administration depth of a true NAS such as the EX2 Ultra."
      },
      {
        "question": "How long will the My Cloud Home be supported?",
        "answer": "WD's lifecycle policy lists planned support from October 2017 to December 2027. After that, expect no further software/security updates, so plan migration before then."
      },
      {
        "question": "What happens if the drive fails?",
        "answer": "With one drive and no mirroring, you restore from a separate backup. Keep a USB or cloud copy of anything important."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drives",
        "value": "1 (populated, no RAID)",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2, 3, 4, 6, 8TB",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "Gigabit Ethernet (RJ45)",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "USB 3.0 (USB-A)",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "support_window",
        "label": "Planned software support",
        "value": "October 2017 - December 2027",
        "sourceTitle": "Western Digital Product Lifecycle Support Policy",
        "sourceUrl": "https://www.westerndigital.com/support/software/product-life-cycle-policy",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power adapter",
        "value": "12V/1.5A 18W (2-6TB); 12V/3A 36W (8TB)",
        "sourceTitle": "Western Digital power adapter table",
        "sourceUrl": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "5.51 x 2.09 x 6.91 in; 2.12 lb (2TB page)",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2-year limited",
        "sourceTitle": "Western Digital My Cloud Home product page",
        "sourceUrl": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital My Cloud Home product page",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based; stock varies by SKU/region."
      },
      {
        "title": "Western Digital Product Lifecycle Support Policy",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/support/software/product-life-cycle-policy",
        "source_type": "manufacturer-policy",
        "accessed_at": "2026-12-24",
        "notes": "Planned support end December 2027."
      }
    ],
    "media": {
      "filename": "western-digital-my-cloud-home.webp",
      "alt_text": "Western Digital My Cloud Home single-drive personal cloud front view",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/cloud-storage-nad/my-cloud-home/gallery/single-drive/my-cloud-home-front.png",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "western-digital",
    "name": "My Cloud Home Duo",
    "model": "My Cloud Home Duo",
    "slug": "western-digital-my-cloud-home-duo",
    "typeSlug": "nas-device",
    "tagline": "Two-drive personal cloud with RAID 1 Mirror Mode by default.",
    "description": "The Western Digital My Cloud Home Duo is the two-drive version of WD's personal cloud, shipping in Mirror Mode (RAID 1) so files are duplicated across both drives; capacity variants evidenced by WD's power table run 4TB to 16TB. That mirroring fixes the single-drive model's biggest weakness, but the platform is the same ageing design: WD plans software support to December 2027, and no current WD product page was found, so interface, warranty and dimension details are recorded only where official documents evidence them. We would treat remaining stock as end-of-line: fine at a clearance price with a migration plan, not a long-term NAS purchase.",
    "verdict": {
      "headline": "Mirrored personal cloud, but end-of-line platform.",
      "recommendation": "We recommend a current 2-bay NAS for new purchases. Buy the Duo only at clearance pricing, keep Mirror Mode on, and plan around the December 2027 support end.",
      "bestFor": "Buyers wanting simple mirrored app-based storage at a discount, with eyes open.",
      "notFor": "Anyone wanting long software support, NAS apps, or expandable bays."
    },
    "strengths": [
      "RAID 1 Mirror Mode by default: single-drive failure protection",
      "Simple app/web personal-cloud access like the single-drive model",
      "Capacity variants evidenced to 16TB"
    ],
    "considerations": [
      "Ageing platform: planned software support ends December 2027",
      "No current WD product page found; some specs (interface/warranty/dimensions) unverified and omitted",
      "Personal-cloud feature set, not a full NAS OS",
      "Mirroring halves usable capacity"
    ],
    "setup": [
      "Connect Ethernet and power, set up via WD app/web, and confirm Mirror Mode (RAID 1) is active before copying data.",
      "Keep a separate USB/cloud backup; mirroring does not protect against deletion or ransomware.",
      "Plan migration before the December 2027 support end."
    ],
    "compatibilityNotes": [
      "Two included drives; disk configuration changeable via MyCloud.com web app per manual.",
      "Usable capacity in Mirror Mode is half the headline variant capacity.",
      "Software support planned October 2017-December 2027 per WD lifecycle policy."
    ],
    "faqs": [
      {
        "question": "Is the My Cloud Home Duo RAID 1?",
        "answer": "Yes by default: Mirror Mode duplicates files to the second drive. The manual notes disk configuration can be changed via the MyCloud.com web app, but mirroring is the mode we recommend."
      },
      {
        "question": "How long is it supported?",
        "answer": "WD's lifecycle policy lists planned support to December 2027, the same end date as the single-drive My Cloud Home."
      },
      {
        "question": "Why are some specifications missing?",
        "answer": "No current official WD product page was found for the Duo, so only manual, power-table and lifecycle evidence is recorded. Unverified fields are omitted rather than assumed from the single-drive model."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drives",
        "value": "2 (populated)",
        "sourceTitle": "Western Digital My Cloud Home / Duo user manual",
        "sourceUrl": "https://documents.westerndigital.com/content/dam/doc-library/in_id/assets/public/wd/product/external-storage/my_cloud/my_cloud_home/user-manual-my-cloud-home.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "Mirror Mode RAID 1 by default",
        "sourceTitle": "Western Digital My Cloud Home / Duo user manual",
        "sourceUrl": "https://documents.westerndigital.com/content/dam/doc-library/in_id/assets/public/wd/product/external-storage/my_cloud/my_cloud_home/user-manual-my-cloud-home.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "4, 6, 8, 12, 16TB (power-table evidence)",
        "sourceTitle": "Western Digital power adapter table",
        "sourceUrl": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "support_window",
        "label": "Planned software support",
        "value": "October 2017 - December 2027",
        "sourceTitle": "Western Digital Product Lifecycle Support Policy",
        "sourceUrl": "https://www.westerndigital.com/support/software/product-life-cycle-policy",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power adapter",
        "value": "12V/3A 36W (4-12TB); 12V/4A 48W (16TB)",
        "sourceTitle": "Western Digital power adapter table",
        "sourceUrl": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "WD app / MyCloud.com web app",
        "sourceTitle": "Western Digital My Cloud Home / Duo user manual",
        "sourceUrl": "https://documents.westerndigital.com/content/dam/doc-library/in_id/assets/public/wd/product/external-storage/my_cloud/my_cloud_home/user-manual-my-cloud-home.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital My Cloud Home / Duo user manual",
        "publisher": "Western Digital",
        "url": "https://documents.westerndigital.com/content/dam/doc-library/in_id/assets/public/wd/product/external-storage/my_cloud/my_cloud_home/user-manual-my-cloud-home.pdf",
        "source_type": "manufacturer-manual",
        "accessed_at": "2026-12-24",
        "notes": "Official manual; no current product page found."
      },
      {
        "title": "Western Digital Product Lifecycle Support Policy",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/support/software/product-life-cycle-policy",
        "source_type": "manufacturer-policy",
        "accessed_at": "2026-12-24",
        "notes": "Planned support end December 2027."
      },
      {
        "title": "Western Digital power adapter table",
        "publisher": "Western Digital",
        "url": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "Capacity variants and adapter ratings."
      }
    ],
    "media": null,
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "western-digital",
    "name": "My Cloud Expert EX2 Ultra",
    "model": "EX2 Ultra",
    "slug": "western-digital-my-cloud-expert-ex2-ultra",
    "typeSlug": "nas-device",
    "tagline": "2-bay My Cloud OS 5 NAS: Marvell ARMADA 385, 1GB RAM, RAID 0/1/JBOD.",
    "description": "The Western Digital My Cloud Expert EX2 Ultra is a true 2-bay NAS running My Cloud OS 5, sold populated with WD Red drives or diskless, with tool-less bays, RAID 0/1/JBOD, 256-bit AES volume encryption and third-party apps including Plex, Dropbox and WordPress. Its Marvell ARMADA 385 dual-core CPU and 1GB RAM mark it as an ageing platform, and WD's lifecycle end date for this model was not captured in official evidence, so long-term support should be confirmed before buying. As a simple RAID 1 file and backup server it remains coherent; as an app or media-transcoding platform, newer NAS hardware is a better spend.",
    "verdict": {
      "headline": "Real NAS features, ageing hardware.",
      "recommendation": "We recommend it only for straightforward RAID 1 storage/backup at a keen price, after confirming WD's support horizon. For apps or Plex transcoding, buy newer hardware.",
      "bestFor": "Homes/small offices wanting simple RAID 1 NAS with WD Red drives included.",
      "notFor": "Transcoding, heavy app use, or buyers needing a confirmed long support window."
    },
    "strengths": [
      "True NAS: RAID 0/1/JBOD, volume encryption, third-party apps",
      "Tool-less drive bays; populated (WD Red) or diskless versions",
      "My Cloud OS 5 with Plex/Dropbox/WordPress app options"
    ],
    "considerations": [
      "Ageing ARMADA 385 CPU and 1GB RAM",
      "Gigabit Ethernet only; no multi-gig path",
      "Lifecycle/support end date not evidenced; confirm before buying",
      "Populated versions' drive recording technology should be checked by SKU (see SMR warning)"
    ],
    "setup": [
      "Install drives tool-lessly (or use populated version), connect Gigabit Ethernet, and initialise My Cloud OS 5.",
      "Choose RAID 1 for redundancy; enable volume encryption only with a safely stored password.",
      "Add an off-device backup; RAID 1 is not a backup."
    ],
    "compatibilityNotes": [
      "2-bay SATA NAS; populated versions include WD Red drives, diskless version takes your own NAS drives.",
      "Plain WD Red (non-Plus/Pro) is SMR and entry-level/light-duty per Western Digital; do not treat it as equivalent to Red Plus/Pro for RAID or rebuild-heavy use.",
      "Plex is offered as an app; hardware transcoding performance is not evidenced on this CPU."
    ],
    "faqs": [
      {
        "question": "Does the EX2 Ultra come with drives?",
        "answer": "Both ways: WD sells populated versions with WD Red drives and a diskless version (WDBVBZ0000NCH-EESN). Check the exact SKU, including the recording technology of included drives."
      },
      {
        "question": "Can it transcode Plex video?",
        "answer": "Plex is available as a third-party app, but WD evidences no hardware transcoding capability for the ARMADA 385 platform. Plan on direct-play clients."
      },
      {
        "question": "How long will WD support it?",
        "answer": "An official lifecycle end date for the EX2 Ultra was not captured in the evidence gathered, unlike the My Cloud Home's December 2027 date. Confirm with WD before buying for long-term use."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "2 (populated with WD Red or diskless)",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "0 / 1 / JBOD (spanning)",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Marvell ARMADA 385 1.3GHz dual-core; 1GB DDR3",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "Gigabit Ethernet (RJ45)",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "USB 3.0 (USB-A)",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "encryption",
        "label": "Encryption",
        "value": "256-bit AES volume encryption",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "os",
        "label": "Operating system",
        "value": "My Cloud OS 5",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "154.94 x 99.06 x 171.45 mm; diskless 0.8kg",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power adapter",
        "value": "12V/3A 36W; 48W for 16TB and above",
        "sourceTitle": "Western Digital power adapter table",
        "sourceUrl": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "2-year limited",
        "sourceTitle": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital My Cloud Expert EX2 Ultra product page (UK)",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official UK product page. Lifecycle end date not evidenced. pricePosition class-based."
      }
    ],
    "media": {
      "filename": "western-digital-my-cloud-expert-ex2-ultra.webp",
      "alt_text": "Western Digital My Cloud EX2 Ultra 2-bay NAS front view",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/desktop/my-cloud-expert-series-ex2-ultra/gallery/mycloud-EX2-Ultra-Hero.png",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/en-gb/products/network-attached-storage/wd-my-cloud-expert-series-ex2-ultra",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "western-digital",
    "name": "WD Red Plus",
    "model": "WD Red Plus (EFPX/EFZX)",
    "slug": "western-digital-wd-red-plus",
    "typeSlug": "nas-hard-drive",
    "tagline": "CMR 3.5-inch SATA NAS HDD family for 1-8 bay RAID NAS.",
    "description": "WD Red Plus is Western Digital's mainstream CMR NAS hard-drive family: 3.5-inch SATA, capacities evidenced from 2TB to 12TB (a 1TB SKU also appears in page data, so its current status is ambiguous), 180TB/year workload rating, 1M-hour MTBF and a 3-year warranty. Speed and cache vary by SKU (5400/5640/7200 RPM, 128/256MB cache), so compare exact model numbers, not just capacity. Crucially, Red Plus is CMR: the plain WD Red is SMR and must not be substituted in RAID. For 1-8 bay home/SMB NAS, Red Plus is the WD drive we recommend.",
    "verdict": {
      "headline": "The correct WD drive for home/SMB RAID: CMR, sensibly rated.",
      "recommendation": "We recommend Red Plus over plain WD Red for any RAID use, and over Red Pro unless workload, bay count or warranty needs justify the premium. Match the exact SKU to your NAS compatibility list.",
      "bestFor": "1-8 bay NAS in RAID, home media and backup storage.",
      "notFor": "High-workload/multi-user systems better served by Red Pro; anyone considering plain WD Red for RAID."
    },
    "strengths": [
      "CMR recording: predictable RAID rebuild behaviour",
      "NASware firmware, RV sensors and RAID error recovery",
      "180TB/year workload, 1M-hour MTBF, 3-year warranty",
      "Wide capacity range to 12TB"
    ],
    "considerations": [
      "Plain WD Red SMR confusion: check 'Plus' in the name and SKU",
      "RPM/cache/transfer vary by SKU; headline 'up to' figures are capacity-dependent",
      "1TB variant current status ambiguous in WD page data",
      "Designed for up to 8 bays; larger arrays should use Red Pro"
    ],
    "setup": [
      "Confirm the exact SKU/capacity on your NAS vendor's compatibility list before buying.",
      "Install in a NAS bay (or tray) with the system powered down unless your NAS supports hot-swap, then initialise/rebuild per NAS vendor instructions.",
      "Keep a separate backup during any RAID rebuild; rebuilds stress remaining drives."
    ],
    "compatibilityNotes": [
      "3.5-inch SATA NAS drive; NAS vendor compatibility-list confirmation still required.",
      "Plain WD Red (non-Plus/Pro) is SMR and entry-level/light-duty per Western Digital; do not treat it as equivalent to Red Plus/Pro for RAID or rebuild-heavy use.",
      "Mixing capacities/SKUs in one RAID set wastes space or complicates rebuilds; match drives where possible."
    ],
    "faqs": [
      {
        "question": "Is WD Red Plus CMR or SMR?",
        "answer": "CMR. That is the key difference from plain WD Red, which is SMR and positioned by WD for light-duty/single-drive use. For RAID, choose Red Plus or Red Pro."
      },
      {
        "question": "How many bays is Red Plus designed for?",
        "answer": "WD designs Red Plus for RAID-optimized NAS up to 8 bays. Beyond that, or for heavier workloads, WD Red Pro is the appropriate family."
      },
      {
        "question": "Why do RPM and cache differ between Red Plus capacities?",
        "answer": "The family spans multiple SKUs: examples include 5400 RPM/256MB and 5640 RPM/128MB models. Always compare the exact model number for your capacity."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "3.5-inch SATA NAS HDD",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "recording",
        "label": "Recording technology",
        "value": "CMR",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2-12TB stated (1TB SKU in page data, status ambiguous)",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rpm_cache",
        "label": "RPM / cache",
        "value": "5400/5640/7200 RPM and 128/256MB cache depending on SKU",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transfer",
        "label": "Transfer rate",
        "value": "Up to 260MB/s family claim; capacity-dependent (e.g. 4TB WD40EFPX up to 180MB/s)",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "workload",
        "label": "Workload rating",
        "value": "180TB/year",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "1M hours",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "bay_rating",
        "label": "Bay rating",
        "value": "RAID NAS up to 8 bays",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3-year limited",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-65C",
        "sourceTitle": "Western Digital WD Red Plus product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital WD Red Plus product page (UK)",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based; exact prices are capacity/SKU dependent and kept backend-only."
      },
      {
        "title": "Western Digital HDD overview (plain WD Red SMR positioning)",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/products/hdd",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Plain WD Red is SMR/light-duty; Red Plus/Pro are CMR."
      }
    ],
    "media": {
      "filename": "western-digital-wd-red-plus.webp",
      "alt_text": "WD Red Plus 3.5-inch NAS hard drive shown in a NAS drive tray",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/internal-storage/wd-red-plus-sata-3-5-hdd/featured/wd-red-plus-sata-3-5-hdd-1.jpg",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-plus-sata-3-5-hdd?sku=WD40EFPX",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "western-digital",
    "name": "WD Red Pro",
    "model": "WD Red Pro (KFBX/KFGX)",
    "slug": "western-digital-wd-red-pro",
    "typeSlug": "nas-hard-drive",
    "tagline": "CMR 7200 RPM NAS HDD family: 550TB/year, 2.5M-hour MTBF, to 26TB.",
    "description": "WD Red Pro is Western Digital's high-workload CMR NAS drive family: all models spin at 7200 RPM, capacities run 2TB to 26TB, workload rating reaches 550TB/year, MTBF up to 2.5M hours, and warranty is 5 years. Cache varies by SKU (64/256/512MB), with transfer rates up to about 272MB/s on the 26TB model. WD positions it for tower and rack NAS at any bay count, though your NAS vendor's compatibility list still governs. We recommend Red Pro where rebuild time, bay count or always-on multi-user load makes Red Plus the bottleneck; otherwise Red Plus is better value.",
    "verdict": {
      "headline": "Premium CMR NAS drive for heavy, always-on arrays.",
      "recommendation": "We recommend Red Pro for 8+ bay, rackmount or high-workload NAS, and Red Plus for typical home/SMB arrays. Confirm exact SKU compatibility with your NAS vendor either way.",
      "bestFor": "Large-bay, rackmount and multi-user NAS; fast RAID rebuilds.",
      "notFor": "Light home use where Red Plus meets the workload rating for less."
    },
    "strengths": [
      "CMR, 7200 RPM across the family",
      "550TB/year workload and up to 2.5M-hour MTBF",
      "Capacities to 26TB; 5-year warranty",
      "NASware, TLER and RV sensors for multi-bay vibration"
    ],
    "considerations": [
      "Premium pricing class; capacity drives cost",
      "Cache/transfer vary by SKU; check exact model",
      "Higher power/heat than 5400 RPM-class drives (plan cooling)",
      "Plain WD Red SMR confusion still applies when shopping"
    ],
    "setup": [
      "Confirm the exact SKU/capacity on your NAS vendor's compatibility list before buying.",
      "Install in a NAS bay (or tray) with the system powered down unless your NAS supports hot-swap, then initialise/rebuild per NAS vendor instructions.",
      "Keep a separate backup during any RAID rebuild; rebuilds stress remaining drives."
    ],
    "compatibilityNotes": [
      "3.5-inch SATA NAS drive; NAS vendor compatibility-list confirmation still required.",
      "Plain WD Red (non-Plus/Pro) is SMR and entry-level/light-duty per Western Digital; do not treat it as equivalent to Red Plus/Pro for RAID or rebuild-heavy use.",
      "7200 RPM drives need adequate NAS airflow, especially in dense rackmount arrays."
    ],
    "faqs": [
      {
        "question": "Red Plus or Red Pro?",
        "answer": "Red Plus (180TB/year, up to 8 bays, 3-year warranty) suits most home/SMB NAS. Red Pro (550TB/year, any bay count, 5-year warranty, 7200 RPM) suits larger, busier arrays."
      },
      {
        "question": "Is WD Red Pro CMR?",
        "answer": "Yes. Red Pro and Red Plus are CMR; only plain WD Red is SMR. Avoid plain Red in RAID/rebuild-heavy use."
      },
      {
        "question": "What is the largest Red Pro?",
        "answer": "WD lists capacities to 26TB (WD260KFGX, 512MB cache, up to 272MB/s). Availability varies by region and SKU."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "3.5-inch SATA NAS HDD",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "recording",
        "label": "Recording technology",
        "value": "CMR",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2-26TB",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rpm_cache",
        "label": "RPM / cache",
        "value": "7200 RPM all models; 64/256/512MB cache by SKU",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transfer",
        "label": "Transfer rate",
        "value": "Up to 272MB/s (26TB WD260KFGX); SKU-dependent",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "workload",
        "label": "Workload rating",
        "value": "Up to 550TB/year",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "Up to 2.5M hours",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "bay_rating",
        "label": "Bay rating",
        "value": "Tower/rack NAS at any bay count (WD positioning)",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-65C",
        "sourceTitle": "Western Digital WD Red Pro product page (UK)",
        "sourceUrl": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital WD Red Pro product page (UK)",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based; exact prices are capacity/SKU dependent and kept backend-only."
      },
      {
        "title": "Western Digital HDD overview (plain WD Red SMR positioning)",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/products/hdd",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Plain WD Red is SMR/light-duty; Red Plus/Pro are CMR."
      }
    ],
    "media": {
      "filename": "western-digital-wd-red-pro.webp",
      "alt_text": "WD Red Pro 3.5-inch NAS hard drive shown in a NAS drive tray",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/internal-storage/wd-red-pro-sata-hdd/featured/wd-red-pro-sata-hdd-4.jpg",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/en-gb/products/internal-drives/wd-red-pro-sata-hdd",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "western-digital",
    "name": "My Book Duo",
    "model": "My Book Duo",
    "slug": "western-digital-my-book-duo",
    "typeSlug": "external-hdd",
    "tagline": "Desktop USB RAID enclosure: RAID 0/1/JBOD, up to 44TB, USB hub.",
    "description": "The Western Digital My Book Duo is a desktop direct-attached storage (DAS) box, not a NAS: two RAID-optimized WD drives behind USB 3.2 Gen 1, with capacities claimed up to 44TB, a two-port USB hub, 256-bit AES hardware encryption and Acronis True Image for WD backup software. It ships in RAID 0 for speed/capacity, which means no redundancy until you reconfigure to RAID 1 with the included software. We recommend it as fast local backup/archive storage attached to one computer or a NAS USB port, in RAID 1 for anything important; for shared network storage, buy a NAS instead.",
    "verdict": {
      "headline": "Fast local RAID storage; reconfigure before trusting it.",
      "recommendation": "We recommend switching from default RAID 0 to RAID 1 unless it is a scratch/speed volume with another copy elsewhere. It complements a NAS as backup; it does not replace one.",
      "bestFor": "Desktop backup/archive, photo/video libraries, NAS USB backup target.",
      "notFor": "Shared multi-user network storage or sole-copy data in RAID 0."
    },
    "strengths": [
      "Up to 44TB in one desktop enclosure; RAID-optimized drives inside",
      "RAID 0/1/JBOD selectable with included software",
      "USB 3.2 Gen 1 plus 2-port USB hub; AES-256 hardware encryption",
      "3-year warranty; Acronis backup software included"
    ],
    "considerations": [
      "Ships in RAID 0: no redundancy until reconfigured",
      "DAS only: no network sharing of its own",
      "USB 3.2 Gen 1 (5Gbps) caps throughput below the drives' combined potential",
      "Desktop size/weight and AC power required"
    ],
    "setup": [
      "Connect by USB-C/USB-A, install WD software, and set RAID 1 before copying important data.",
      "Set the encryption password and store it safely; hardware encryption without the password means no recovery.",
      "Schedule backups with Acronis True Image for WD or your NAS backup app."
    ],
    "compatibilityNotes": [
      "Direct-attached USB storage; network access only if a host computer/NAS shares it.",
      "RAID 1 usable capacity is half the headline variant capacity.",
      "Windows 10+ / macOS 11+ (macOS may require reformatting)."
    ],
    "faqs": [
      {
        "question": "Is the My Book Duo a NAS?",
        "answer": "No. It is USB direct-attached storage with no network port. Attach it to a computer, or to a NAS USB port as a backup target."
      },
      {
        "question": "What RAID mode does it ship in?",
        "answer": "RAID 0 by default, for full capacity and speed with no redundancy. Use the included software to switch to RAID 1 mirroring for protected storage."
      },
      {
        "question": "Can I encrypt it?",
        "answer": "Yes: 256-bit AES hardware encryption with password protection via WD software. Keep the password safe; without it the data is not recoverable."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drives",
        "value": "2 RAID-optimized WD drives (populated)",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity",
        "value": "Up to 44TB claimed",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "raid",
        "label": "RAID",
        "value": "RAID 0 default; RAID 1 / JBOD via included software",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "interface",
        "label": "Interface",
        "value": "USB 3.2 Gen 1 (USB-C and USB-A cables)",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb_hub",
        "label": "USB hub",
        "value": "2 x USB 3.2 Gen 1 hub ports",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "encryption",
        "label": "Encryption",
        "value": "256-bit AES hardware encryption with password",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "6.3 x 3.94 x 7.09 in; 5.2 lb (16TB variant page)",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3-year limited",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "5-35C",
        "sourceTitle": "Western Digital My Book Duo product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital My Book Duo product page",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based."
      }
    ],
    "media": {
      "filename": "western-digital-my-book-duo.webp",
      "alt_text": "Western Digital My Book Duo desktop RAID enclosure front view",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/desktop/my-book-duo-usb-3-1-hdd/gallery/my-book-duo-hero.png",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/products/external-drives/wd-my-book-duo-usb-3-1-hdd",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "western-digital",
    "name": "My Book",
    "model": "My Book (WDBBGB)",
    "slug": "western-digital-my-book",
    "typeSlug": "external-hdd",
    "tagline": "Single-drive desktop USB HDD: up to 26TB, AES-256 encryption.",
    "description": "The Western Digital My Book is a single-drive desktop USB hard drive, with capacities reaching up to 26TB depending on region/SKU, USB 3.2 Gen 1 connectivity, 256-bit AES password encryption and Acronis True Image for WD backup software. Formatted exFAT, it works with Windows and Mac out of the box. There is no RAID and no network port: it is backup/archive storage for one computer, or a USB backup target for a NAS. We recommend it in that role, sized generously, while remembering a single drive must never be the only copy.",
    "verdict": {
      "headline": "Dependable desktop backup brick; single-drive rules apply.",
      "recommendation": "We recommend My Book as a backup/archive target (including NAS USB backup), not as primary shared storage. For redundancy in one box, choose My Book Duo in RAID 1.",
      "bestFor": "Computer backup, media archive, NAS USB backup rotation.",
      "notFor": "Sole-copy storage or multi-user network sharing."
    },
    "strengths": [
      "Capacities to 26TB; exFAT Windows/Mac out of the box",
      "AES-256 password encryption via included software",
      "Acronis True Image for WD backup software; 3-year warranty",
      "Simple, quiet desktop design with AC power"
    ],
    "considerations": [
      "Single drive: no redundancy",
      "USB 3.2 Gen 1 only; no network access",
      "Needs AC adapter (12V/1.5A)",
      "Capacity availability varies by region/SKU"
    ],
    "setup": [
      "Connect USB and AC power; keep exFAT for Windows/Mac sharing or reformat for a single OS.",
      "Set the encryption password in WD software and store it safely.",
      "Schedule backups and periodically verify restores."
    ],
    "compatibilityNotes": [
      "Direct-attached USB storage; shared only through a host computer/NAS.",
      "Windows 10+ / macOS 11+ compatibility per WD."
    ],
    "faqs": [
      {
        "question": "Is My Book a NAS or RAID device?",
        "answer": "Neither. It is a single USB desktop drive with no network port and no mirroring. My Book Duo adds the second drive and RAID options."
      },
      {
        "question": "What is the largest My Book?",
        "answer": "WD claims capacities reaching up to 26TB; exact variants (evidenced 4-26TB) vary by region and SKU."
      },
      {
        "question": "Does it work with Mac and Windows?",
        "answer": "Yes, formatted exFAT for out-of-the-box use with Windows 10+ and macOS 11+."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drives",
        "value": "1 (populated, no RAID)",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "Up to 26TB claimed; variants evidenced 4-26TB by region/SKU",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "interface",
        "label": "Interface",
        "value": "USB 3.2 Gen 1 / USB 3.0 / USB 2.0 (Micro-B)",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "encryption",
        "label": "Encryption",
        "value": "256-bit AES with password via included software",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "5.48 x 1.93 x 6.72 in; about 1kg (4TB page)",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power adapter",
        "value": "12V/1.5A 18W (WDBBGB family)",
        "sourceTitle": "Western Digital power adapter table",
        "sourceUrl": "https://support-en.westerndigital.com/app/answers/detail/a_id/8216",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3-year limited",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "5-35C",
        "sourceTitle": "Western Digital My Book product page",
        "sourceUrl": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Western Digital My Book product page",
        "publisher": "Western Digital",
        "url": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page (4TB SKU example). pricePosition class-based."
      }
    ],
    "media": {
      "filename": "western-digital-my-book.webp",
      "alt_text": "Western Digital My Book desktop USB hard drive front view",
      "source_name": "Western Digital official product page image",
      "original_url": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/desktop/my-book-usb-3-0-hdd/gallery/my-book-new-front-2.png",
      "licence": "No express image licence found on the official Western Digital product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.westerndigital.com/products/external-drives/wd-my-book-usb-3-0-hdd?sku=WDBBGB0040HBK-NESN",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf",
    "model": "IronWolf (STxxxxVN)",
    "slug": "seagate-ironwolf",
    "typeSlug": "nas-hard-drive",
    "tagline": "CMR NAS HDD family: 180TB/year, AgileArray, IronWolf Health Management.",
    "description": "Seagate IronWolf is the company's mainstream CMR NAS hard-drive family, with AgileArray firmware, rotational-vibration sensors for multi-bay use, a workload rating up to 180TB/year, speeds up to 7200 RPM on larger models, and IronWolf Health Management in compatible NAS systems. Seagate cites capacities up to 24TB and includes 3 years of Rescue Data Recovery Services (not all countries) with a 3-year warranty. Full current capacity/interface tables and small-capacity (1TB/3TB) stock were not fully evidenced, so confirm the exact SKU. Against WD Red Plus it is a like-for-like CMR alternative; choose by NAS compatibility list, capacity and price class.",
    "verdict": {
      "headline": "Like-for-like CMR rival to WD Red Plus.",
      "recommendation": "We recommend IronWolf for home/SMB RAID NAS where the exact SKU is on your NAS vendor's list. For heavier workloads or larger arrays, step up to IronWolf Pro.",
      "bestFor": "1-8 bay class home/SMB NAS in RAID, media and backup storage.",
      "notFor": "High-workload arrays better served by IronWolf Pro; unverified SKUs not on a compatibility list."
    },
    "strengths": [
      "CMR recording for predictable RAID rebuilds",
      "AgileArray firmware and RV sensors for multi-bay NAS",
      "IronWolf Health Management in compatible systems",
      "3-year Rescue Data Recovery included (not all countries); 3-year warranty"
    ],
    "considerations": [
      "Full current capacity table and 1TB/3TB stock not fully evidenced; confirm SKU",
      "RPM/transfer vary by capacity; headline figures are 'up to'",
      "Rescue services unavailable in some countries"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "NAS HDD; Seagate recommends checking the NAS vendor compatibility list for the exact model.",
      "CMR family; do not confuse with desktop Barracuda SMR models for RAID use."
    ],
    "faqs": [
      {
        "question": "Is Seagate IronWolf CMR?",
        "answer": "Yes, IronWolf NAS drives use CMR recording, suitable for RAID rebuilds. Avoid desktop SMR drives in NAS RAID sets."
      },
      {
        "question": "What is IronWolf Health Management?",
        "answer": "Drive-health monitoring with prevention/intervention/recovery recommendations, enabled in compatible NAS systems. Check your NAS vendor's support for the exact model."
      },
      {
        "question": "What capacities are available?",
        "answer": "Seagate cites up to 24TB for the family; the full current capacity list and small-capacity stock were not fully evidenced, so confirm the exact SKU before ordering."
      }
    ],
    "specs": [
      {
        "key": "recording",
        "label": "Recording technology",
        "value": "CMR",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity",
        "value": "Up to 24TB cited by Seagate",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "workload",
        "label": "Workload rating",
        "value": "Up to 180TB/year",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rpm",
        "label": "Spindle speed",
        "value": "Up to 7200 RPM (capacity-dependent)",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "transfer",
        "label": "Transfer rate",
        "value": "180MB/s sustained claim on product page (capacity-dependent)",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "features",
        "label": "NAS features",
        "value": "AgileArray firmware, RV sensors, IronWolf Health Management",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rescue",
        "label": "Rescue Data Recovery",
        "value": "3 years included (not all countries)",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "3-year limited",
        "sourceTitle": "Seagate IronWolf NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf NAS hard drive product page (UK)",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official UK product page. pricePosition class-based; exact SKU table/stock partially unevidenced."
      },
      {
        "title": "Seagate: What are NAS drives?",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/blog/what-are-nas-drives/",
        "source_type": "manufacturer-article",
        "accessed_at": "2026-12-24",
        "notes": "Capacity/warranty context."
      }
    ],
    "media": {
      "filename": "seagate-ironwolf.webp",
      "alt_text": "Seagate IronWolf NAS hard drive product image (no capacity shown on label)",
      "source_name": "Seagate official product page image",
      "original_url": "https://www.seagate.com/content/dam/seagate/assets/products/nas-drives/ironwolf-hard-drive/ironwolf-product-page-update-row-3-slide-5.jpg/_jcr_content/renditions/1-1-large-640x640.jpg",
      "licence": "No express image licence found on the official Seagate product page/datasheet; editorial/nominative use only",
      "licence_evidence_url": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-hard-drive/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf Pro",
    "model": "IronWolf Pro (STxxxxNT/NE)",
    "slug": "seagate-ironwolf-pro",
    "typeSlug": "nas-hard-drive",
    "tagline": "CMR 7200 RPM NAS HDD family: 550TB/year, 2.5M-hour MTBF, to 32TB.",
    "description": "Seagate IronWolf Pro is the high-workload CMR NAS drive family: 7200 RPM, SATA 6Gb/s, workload up to 550TB/year, MTBF up to 2.5M hours, 5-year warranty and 3 years of Rescue Data Recovery (not all countries). Capacity evidence has expanded over generations: a January 2024 launch covered 2-24TB, while current Seagate pages cite up to 32TB, and older NE versus newer NT generations differ in workload/MTBF/bay claims. Record the exact model number; do not assume every IronWolf Pro carries identical ratings. For large-bay, rackmount or multi-user NAS, it is Seagate's correct tier, directly comparable to WD Red Pro.",
    "verdict": {
      "headline": "Seagate's heavy-duty CMR tier; check the generation.",
      "recommendation": "We recommend IronWolf Pro for large-bay/rackmount/high-workload NAS, matching the exact NT/NE model to your NAS compatibility list. For typical home arrays, IronWolf or WD Red Plus is better value.",
      "bestFor": "Multi-user, rackmount and large-capacity NAS; fast rebuilds.",
      "notFor": "Light home use; buyers who cannot verify the exact generation/SKU."
    },
    "strengths": [
      "All-CMR portfolio, 7200 RPM, SATA 6Gb/s",
      "550TB/year workload, up to 2.5M-hour MTBF, 5-year warranty",
      "Capacities now cited to 32TB",
      "AgileArray, TLER, RV sensors, IronWolf Health Management; Rescue included (not all countries)"
    ],
    "considerations": [
      "NE vs NT generations differ in ratings; exact SKU matters",
      "Premium price class; large capacities cost accordingly",
      "Current stock by capacity/region not evidenced"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "3.5-inch SATA NAS drive; NAS vendor compatibility-list confirmation required for the exact model.",
      "Generation differences (NE/NT) affect workload/MTBF/bay claims; missing generation evidence must not be treated as the higher rating."
    ],
    "faqs": [
      {
        "question": "IronWolf or IronWolf Pro?",
        "answer": "IronWolf (180TB/year, 3-year warranty) suits home/SMB arrays. IronWolf Pro (550TB/year, 5-year warranty, 7200 RPM) suits larger, busier and rackmount NAS."
      },
      {
        "question": "What is the largest IronWolf Pro?",
        "answer": "Current Seagate pages cite up to 32TB, expanded from the 24TB top capacity at the January 2024 launch. Confirm regional stock by SKU."
      },
      {
        "question": "Why do IronWolf Pro ratings vary?",
        "answer": "Older NE and newer NT generations carry different workload/MTBF/bay claims. Compare the exact model number, not just the family name."
      }
    ],
    "specs": [
      {
        "key": "recording",
        "label": "Recording technology",
        "value": "CMR (all-CMR portfolio)",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "interface",
        "label": "Interface",
        "value": "SATA 6Gb/s",
        "sourceTitle": "Seagate IronWolf Pro support specifications",
        "sourceUrl": "https://www.seagate.com/support/internal-hard-drives/nas-drives/ironwolf-pro/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "2-24TB at Jan 2024 launch; current pages cite up to 32TB",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rpm",
        "label": "Spindle speed",
        "value": "7200 RPM (listed current models)",
        "sourceTitle": "Seagate IronWolf Pro support specifications",
        "sourceUrl": "https://www.seagate.com/support/internal-hard-drives/nas-drives/ironwolf-pro/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "workload",
        "label": "Workload rating",
        "value": "Up to 550TB/year",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "Up to 2.5M hours",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "features",
        "label": "NAS features",
        "value": "AgileArray, TLER, RV sensors, IronWolf Health Management",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "rescue",
        "label": "Rescue Data Recovery",
        "value": "3 years included (not all countries)",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited",
        "sourceTitle": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "sourceUrl": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf Pro NAS hard drive product page (UK)",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/gb/en/products/nas-drives/ironwolf-pro-hard-drive/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official UK product page. Media null: official hero image is a capacity-specific composite with a NAS enclosure. pricePosition class-based."
      },
      {
        "title": "Seagate IronWolf Pro support specifications",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/support/internal-hard-drives/nas-drives/ironwolf-pro/",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "Interface/model evidence."
      }
    ],
    "media": null,
    "pricePosition": "premium"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf 125 SSD",
    "model": "IronWolf 125 (ZAxxxxNM10002)",
    "slug": "seagate-ironwolf-125-ssd",
    "typeSlug": "sata-ssd",
    "tagline": "2.5-inch SATA NAS SSD: to 4TB, 560/540MB/s, high TBW.",
    "description": "The Seagate IronWolf 125 is a 2.5-inch SATA 6Gb/s NAS SSD family (250GB to 4TB, 3D TLC) rated for always-on NAS use with strong endurance: up to 5,600TB written on the 4TB model, 1.8M-hour MTBF and a 5-year warranty. Sequential speeds reach 560MB/s read and 540MB/s write (fresh-out-of-box conditions). It suits all-flash 2.5-inch NAS bays, SATA cache/pool roles where the NAS vendor supports them, and quiet low-power builds. Current stock was not evidenced, so treat availability as unknown and confirm the exact SKU.",
    "verdict": {
      "headline": "Endurance-rated SATA SSD for NAS bays and cache roles.",
      "recommendation": "We recommend it where your NAS vendor lists SATA SSD cache/pool or all-flash support for this class of drive. For M.2 slots, the IronWolf 510/525 are the relevant families instead.",
      "bestFor": "2.5-inch all-flash NAS, SATA cache/pool (vendor permitting), quiet builds.",
      "notFor": "M.2-only cache slots or NAS models without SSD pool/cache support."
    },
    "strengths": [
      "High endurance: 300-5,600TB TBW by capacity",
      "560/540MB/s sequential, 95K/90K random IOPS (max)",
      "5-year warranty, Rescue 3 years (not all countries)",
      "Low power: 2.3-2.8W active, 5mW DevSleep"
    ],
    "considerations": [
      "SATA interface caps speed well below NVMe models",
      "Current stock not evidenced",
      "Cache/pool suitability depends entirely on NAS vendor support"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "2.5-inch x 7mm SATA SSD; check NAS bay/tray fit and vendor SSD support list.",
      "Missing vendor cache/pool evidence means compatibility is unknown, not compatible."
    ],
    "faqs": [
      {
        "question": "Can I use the IronWolf 125 as NAS cache?",
        "answer": "Only if your NAS vendor supports SATA SSD cache/pool in its 2.5-inch bays for this drive class. Check the vendor compatibility list for the exact model."
      },
      {
        "question": "How durable is it?",
        "answer": "TBW ranges from 300TB (250GB) to 5,600TB (4TB), with a 5-year warranty and 1.8M-hour MTBF."
      },
      {
        "question": "Is it faster than a hard drive?",
        "answer": "Yes for random access and responsiveness; sequential speed is capped by SATA at about 560MB/s read. NVMe models are faster where slots exist."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "2.5-inch x 7mm, SATA 6Gb/s, 3D TLC",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "250GB, 500GB, 1TB, 2TB, 4TB",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "sequential",
        "label": "Sequential speed (max, FOB)",
        "value": "560MB/s read, 540MB/s write",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "random",
        "label": "Random IOPS (max)",
        "value": "95,000 read / 90,000 write",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "endurance",
        "label": "Endurance (TBW)",
        "value": "300 / 700 / 1,400 / 2,800 / 5,600TB by capacity",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "1.8M hours",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Active 2.3-2.8W; idle 110-140mW; DevSleep 5mW",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "100.35 x 70.10 x 7.10 mm; 50g",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited; Rescue 3 years (not all countries)",
        "sourceTitle": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf 125 SSD datasheet (DS2052)",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
        "source_type": "manufacturer-datasheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet. Current stock not evidenced; pricePosition class-based by endurance/interface."
      }
    ],
    "media": {
      "filename": "seagate-ironwolf-125-ssd.webp",
      "alt_text": "Seagate IronWolf 125 2.5-inch SATA SSD front view",
      "source_name": "Seagate IronWolf 125 datasheet product photo (official PDF)",
      "original_url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
      "licence": "No express image licence found on the official Seagate product page/datasheet; editorial/nominative use only",
      "licence_evidence_url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-125-ssd-DS2052-2-2011GB-en_GB.pdf",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "mid-range"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf Pro 125 SSD",
    "model": "IronWolf Pro 125",
    "slug": "seagate-ironwolf-pro-125-ssd",
    "typeSlug": "sata-ssd",
    "tagline": "2.5-inch SATA NAS SSD: 1 DWPD, power-loss protection, to 3.84TB.",
    "description": "The Seagate IronWolf Pro 125 is the enterprise-leaning SATA NAS SSD: 240GB to 3.84TB, 1 DWPD endurance positioning, power-loss data protection, 2.0M-hour MTBF and a 5-year warranty. Sustained sequential read is 545MB/s across capacities; sustained write rises from 360MB/s (240GB) to 520MB/s (960GB and up). TBW reaches 7,000TB on the 3.84TB model. Choose it over the standard 125 where write endurance and power-loss protection matter, such as write cache or busy all-flash pools, subject to NAS vendor support. Current stock was not evidenced.",
    "verdict": {
      "headline": "Write-endurance SATA SSD with power-loss protection.",
      "recommendation": "We recommend the Pro 125 over the 125 for write-heavy cache/pool roles where the NAS vendor supports it; for read-mostly storage the standard 125 is better value.",
      "bestFor": "Write cache, busy all-flash pools, endurance-critical SATA bays.",
      "notFor": "Read-only archives or M.2-only systems."
    },
    "strengths": [
      "1 DWPD endurance; TBW to 7,000TB",
      "Power-loss data protection",
      "2.0M-hour MTBF, 5-year warranty, Rescue 3 years (not all countries)",
      "Sustained (not just burst) speed ratings published"
    ],
    "considerations": [
      "SATA speed ceiling; smaller capacities write slower (360MB/s sustained at 240GB)",
      "Current stock not evidenced",
      "Vendor cache/pool support still governs compatibility"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "2.5-inch x 7mm SATA SSD; check NAS bay/tray fit and vendor SSD support list.",
      "Power-loss protection helps write-cache integrity but does not replace UPS/backup."
    ],
    "faqs": [
      {
        "question": "IronWolf 125 or Pro 125?",
        "answer": "Pro adds 1 DWPD endurance positioning, power-loss protection and higher TBW. Choose Pro for write-heavy roles, standard 125 for read-mostly storage."
      },
      {
        "question": "What capacities exist?",
        "answer": "240GB, 480GB, 960GB, 1.92TB and 3.84TB, with TBW from 435TB to 7,000TB."
      },
      {
        "question": "Can it be a write cache?",
        "answer": "Only where your NAS vendor supports SATA SSD write cache/pool for this drive class; confirm the exact model on the vendor list."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "2.5-inch x 7mm, SATA 6Gb/s, 3D TLC",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "240GB, 480GB, 960GB, 1.92TB, 3.84TB",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "sequential",
        "label": "Sequential speed (sustained)",
        "value": "545MB/s read; write 360MB/s (240GB), 500MB/s (480GB), 520MB/s (960GB+)",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "random",
        "label": "Random IOPS",
        "value": "90,000-96,000 read / 12,000-30,000 write by capacity",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "endurance",
        "label": "Endurance",
        "value": "1 DWPD positioning; TBW 435 / 875 / 1,750 / 3,500 / 7,000TB",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "features",
        "label": "Protection",
        "value": "Power-loss data protection",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "2.0M hours",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Active 2.5-5.0W; idle 1.4-1.9W max average",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "About 100.35 x 70.10 x 7.10 mm; 55-62g",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited; Rescue 3 years (not all countries)",
        "sourceTitle": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "sourceUrl": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf Pro 125 SSD datasheet (DS2053)",
        "publisher": "Seagate",
        "url": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
        "source_type": "manufacturer-datasheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet. Current stock not evidenced; pricePosition class-based by endurance/interface."
      }
    ],
    "media": {
      "filename": "seagate-ironwolf-pro-125-ssd.webp",
      "alt_text": "Seagate IronWolf Pro 125 2.5-inch SATA SSD front view",
      "source_name": "Seagate IronWolf Pro 125 datasheet product photo (official PDF)",
      "original_url": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
      "licence": "No express image licence found on the official Seagate product page/datasheet; editorial/nominative use only",
      "licence_evidence_url": "https://seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-pro-125-ssd-DS2053-2-2011GB-en_GB.pdf",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf 510 SSD",
    "model": "IronWolf 510",
    "slug": "seagate-ironwolf-510-ssd",
    "typeSlug": "nvme-ssd",
    "tagline": "M.2 NVMe Gen3 NAS SSD: 1 DWPD, to 1.92TB, cache/tiered storage.",
    "description": "The Seagate IronWolf 510 is an M.2 2280 PCIe Gen3 x4 NVMe 1.3 SSD family (240GB to 1.92TB) built for NAS cache and tiered storage, with 1 DWPD endurance positioning, TBW to 3,500TB, 1.8M-hour MTBF and a 5-year warranty. Sustained sequential read reaches 3,150MB/s on larger models; sustained write is much lower on small capacities (290MB/s at 240GB), so size up for write cache. Suitability depends entirely on your NAS: M.2 slot, PCIe lanes, heatsink clearance and whether the vendor supports cache, pool or both. Current stock was not evidenced.",
    "verdict": {
      "headline": "Endurance-first Gen3 NVMe for NAS cache/tiering.",
      "recommendation": "We recommend the 960GB/1.92TB models for write cache where the NAS vendor supports NVMe cache/pool; avoid the 240GB for write-heavy roles given 290MB/s sustained write.",
      "bestFor": "NAS NVMe cache/tiered storage with vendor support; Gen3 slots.",
      "notFor": "Gen4 slots where a 525 fits the budget, or NAS models without NVMe cache/pool support."
    },
    "strengths": [
      "1 DWPD endurance positioning; TBW to 3,500TB",
      "Sustained read to 3,150MB/s",
      "5-year warranty, Rescue 3 years (not all countries)",
      "M.2 2280 fits typical NAS cache slots"
    ],
    "considerations": [
      "Small capacities have low sustained write (290-600MB/s)",
      "Gen3 interface; Gen4 systems run it below slot potential",
      "Current stock not evidenced; vendor slot/heatsink/support checks required"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "M.2 2280 (single-sided 240/480GB, double-sided 960GB/1.92TB); check heatsink clearance.",
      "Cache vs pool support, PCIe lanes and RAID of cache devices are NAS-vendor decisions; missing evidence means unknown, not compatible."
    ],
    "faqs": [
      {
        "question": "Can I use the IronWolf 510 as a storage pool?",
        "answer": "Only if your NAS vendor supports NVMe storage pools (some support cache only). Check the vendor compatibility list for the exact model and role."
      },
      {
        "question": "Which capacity for write cache?",
        "answer": "960GB or 1.92TB: sustained write is 1,000/850MB/s versus 290MB/s on the 240GB model, and endurance scales with capacity."
      },
      {
        "question": "Will it work in a Gen4 slot?",
        "answer": "PCIe is backward compatible, so it should link at Gen3 speeds in a Gen4 slot, subject to NAS vendor support. A Gen4 drive (IronWolf 525) uses the slot fully."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "M.2 2280, PCIe Gen3 x4, NVMe 1.3, 3D TLC",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "240GB, 480GB, 960GB, 1.92TB",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "sequential",
        "label": "Sequential speed (sustained)",
        "value": "Read 2,450 / 2,650 / 3,150 / 3,150MB/s; write 290 / 600 / 1,000 / 850MB/s by capacity",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "endurance",
        "label": "Endurance",
        "value": "1 DWPD positioning; TBW 435 / 875 / 1,750 / 3,500TB",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "1.8M hours",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Active 5.3-6.0W max average; idle about 1.75-2.0W",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited; Rescue 3 years (not all countries)",
        "sourceTitle": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "sourceUrl": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf 510 SSD datasheet (DS2032)",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
        "source_type": "manufacturer-datasheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet. Current stock not evidenced; pricePosition class-based by endurance/interface."
      }
    ],
    "media": {
      "filename": "seagate-ironwolf-510-ssd.webp",
      "alt_text": "Seagate IronWolf 510 M.2 NVMe SSD front view",
      "source_name": "Seagate IronWolf 510 datasheet product photo (official PDF)",
      "original_url": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
      "licence": "No express image licence found on the official Seagate product page/datasheet; editorial/nominative use only",
      "licence_evidence_url": "https://www.seagate.com/www-content/datasheets/pdfs/ironwolf-510-ssd-DS2032-3-2011US-en_US.pdf",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "seagate",
    "name": "IronWolf 525 SSD",
    "model": "IronWolf 525 (ZPxxxxNM30002)",
    "slug": "seagate-ironwolf-525-ssd",
    "typeSlug": "nvme-ssd",
    "tagline": "M.2 NVMe Gen4 NAS SSD: 5,000MB/s read claim, to 2TB, 0.7 DWPD.",
    "description": "The Seagate IronWolf 525 is an M.2 2280 PCIe Gen4 x4 NVMe SSD family (500GB, 1TB, 2TB) for NAS cache and tiered storage, backward compatible with Gen3 systems at lower speed. Headline fresh-out-of-box speeds reach 5,000MB/s read and 4,400MB/s write (1/2TB), while sustained write is far lower (525-995MB/s), which is the figure that matters for write cache. Endurance is 0.7 DWPD with TBW to 2,800TB, MTBF 1.8M hours and a 5-year warranty. It is double-sided, so heatsink clearance matters. Current stock was not evidenced.",
    "verdict": {
      "headline": "Gen4 speed for NAS cache, with sustained-write caveats.",
      "recommendation": "We recommend the 1TB/2TB models where your NAS has Gen4 M.2 slots and vendor cache/pool support. Judge write-cache fitness on sustained write (about 1GB/s), not the 4,400MB/s burst claim.",
      "bestFor": "Gen4 NAS NVMe cache/tiering; read-heavy acceleration.",
      "notFor": "Gen3-only systems (a 510 may be better value) or slots without double-sided clearance."
    },
    "strengths": [
      "PCIe Gen4 x4: 5,000MB/s read (FOB) across capacities",
      "TBW to 2,800TB; 5-year warranty, Rescue 3 years (not all countries)",
      "Backward compatible with Gen3 systems"
    ],
    "considerations": [
      "Sustained write (525-995MB/s) far below burst claim",
      "0.7 DWPD endurance below IronWolf 510's 1 DWPD positioning",
      "Double-sided M.2: heatsink clearance required; current stock not evidenced"
    ],
    "setup": [
      "Confirm exact model/capacity on your NAS vendor's compatibility list (and cache/pool support for SSDs) before buying.",
      "Install per NAS vendor instructions; for M.2, check slot length, PCIe lanes and heatsink clearance.",
      "Keep a separate backup during RAID builds/rebuilds and cache configuration changes."
    ],
    "compatibilityNotes": [
      "M.2 2280 double-sided; check slot, lanes, heatsink and vendor cache/pool support.",
      "In Gen3 slots it runs at Gen3 speeds; missing vendor evidence means compatibility unknown."
    ],
    "faqs": [
      {
        "question": "IronWolf 510 or 525?",
        "answer": "525 for Gen4 slots and read speed; 510 for 1 DWPD endurance positioning and Gen3 systems. Compare sustained write, not burst claims, for write cache."
      },
      {
        "question": "Why is sustained write so much lower than the headline?",
        "answer": "The 4,400MB/s figure is fresh-out-of-box burst; sustained write after cache exhaustion is 525MB/s (500GB) to about 995MB/s (1TB). Cache workloads feel the sustained figure."
      },
      {
        "question": "Does it fit every M.2 slot?",
        "answer": "It is M.2 2280 double-sided (3.58mm thick). Confirm NAS slot length, double-sided clearance and heatsink fit, plus vendor support."
      }
    ],
    "specs": [
      {
        "key": "form_factor",
        "label": "Form factor / interface",
        "value": "M.2 2280 double-sided, PCIe Gen4 x4, NVMe 1.3, 3D TLC",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity_variants",
        "label": "Capacity variants",
        "value": "500GB ZP500NM30002, 1TB ZP1000NM30002, 2TB ZP2000NM30002",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "sequential",
        "label": "Sequential speed",
        "value": "Read max (FOB) 5,000MB/s; write max (FOB) 2,500MB/s (500GB), 4,400MB/s (1/2TB); sustained write 525 / 995 / 965MB/s",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "endurance",
        "label": "Endurance",
        "value": "0.7 DWPD; TBW 700 / 1,400 / 2,800TB",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mtbf",
        "label": "MTBF",
        "value": "1.8M hours",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "80mm class length, 22.15mm width, 3.58mm height",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "5-year limited; Rescue 3 years (not all countries)",
        "sourceTitle": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "sourceUrl": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "Seagate IronWolf 525 SSD datasheet (DS2083)",
        "publisher": "Seagate",
        "url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
        "source_type": "manufacturer-datasheet",
        "accessed_at": "2026-12-24",
        "notes": "Official datasheet. Current stock not evidenced; pricePosition class-based by endurance/interface."
      }
    ],
    "media": {
      "filename": "seagate-ironwolf-525-ssd.webp",
      "alt_text": "Seagate IronWolf 525 M.2 NVMe Gen4 SSD front view, 2TB variant shown",
      "source_name": "Seagate IronWolf 525 datasheet product photo (official PDF)",
      "original_url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
      "licence": "No express image licence found on the official Seagate product page/datasheet; editorial/nominative use only",
      "licence_evidence_url": "https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/datasheets/pdfs/ironwolf-525-ssd-DS2083-1-2108GB-en_GB.pdf",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "netgear",
    "name": "MS308E 8-Port 2.5G Easy Smart Switch",
    "model": "MS308E",
    "slug": "netgear-ms308e",
    "typeSlug": "network-card",
    "tagline": "8 x 2.5GbE fanless Easy Smart switch for NAS/home-lab networking.",
    "description": "The NETGEAR MS308E is a compact fanless switch with eight 100M/1G/2.5G ports and Easy Smart managed-essentials features (web GUI, QoS, jumbo frames) in a metal desktop/wall-mount case drawing at most 8.1W. It is the straightforward way to give a 2.5GbE NAS and multi-gig clients full speed without 10GbE cost or fan noise. There is no PoE and no SFP+ uplink, so camera/AP powering and fibre uplinks need a different model. For a quiet home or small office built around 2.5GbE, this is our default recommendation.",
    "verdict": {
      "headline": "Our default 2.5GbE NAS switch: fanless, simple, low power.",
      "recommendation": "We recommend the MS308E for 2.5GbE NAS/client networks. Choose the MS108EUP if you need PoE, or a 10GbE model if your NAS has 10GbE.",
      "bestFor": "2.5GbE NAS, home labs and multi-gig desktops in noise-sensitive rooms.",
      "notFor": "PoE devices, fibre uplinks, or 10GbE NAS."
    },
    "strengths": [
      "Eight full 2.5GbE ports, fanless and silent",
      "Easy Smart web management, QoS, 12K jumbo frames",
      "Max 8.1W; compact metal case, wall-mountable",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "No PoE and no SFP+/10GbE uplink",
      "Easy Smart essentials, not full L2+/L3 management",
      "Regional stock varies"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "Does the MS308E support PoE?",
        "answer": "No. For PoE+ / Ultra60 PoE++ with 2.5GbE ports, NETGEAR's MS108EUP is the model in this catalogue."
      },
      {
        "question": "Will the MS308E make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "8 x 100Mbps/1G/2.5G RJ-45",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Easy Smart managed essentials (web GUI)",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "jumbo",
        "label": "Jumbo frames",
        "value": "12,288 bytes",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "4K entries; 1MB packet buffer",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 8.1W; fanless",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "158 x 101 x 27 mm; 0.43kg",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-40C",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR MS308E product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR MS308E product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-ms308e.webp",
      "alt_text": "NETGEAR MS308E 8-port 2.5G switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/bb2d41ba-a240-4bbf-91dd-4cd922c4dbef/G2_MS308E_Front_right?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/ca-en/business/wired/switches/easy-smart/ms308e/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "netgear",
    "name": "MS108EUP 8-Port 2.5G PoE++ Easy Smart Switch",
    "model": "MS108EUP",
    "slug": "netgear-ms108eup",
    "typeSlug": "network-card",
    "tagline": "8 x 2.5GbE with 230W PoE budget: 4 x PoE+, 4 x Ultra60 PoE++.",
    "description": "The NETGEAR MS108EUP combines eight 1G/2.5G ports with serious PoE: four PoE+ (802.3at, 30W/port) and four Ultra60 PoE++ (802.3bt, 60W/port) ports sharing a 230W budget, with uninterrupted PoE and per-port PoE controls in a fanless desktop/wall/rack-mount case. It is built for Wi-Fi 6/7 access points, IP cameras and AV-over-IP alongside a 2.5GbE NAS. There is no 10GbE or SFP+ uplink, so a 10GbE NAS would be capped at 2.5GbE here. For PoE-heavy small networks, it is the strongest 2.5GbE option in this batch.",
    "verdict": {
      "headline": "The PoE switch to pair with a 2.5GbE NAS and cameras/APs.",
      "recommendation": "We recommend the MS108EUP where PoE budget matters; verify each device's PoE class against the 230W total. If you need a 10GbE NAS uplink, look at the MS510TXM instead.",
      "bestFor": "IP cameras, Wi-Fi APs and AV-over-IP plus 2.5GbE NAS.",
      "notFor": "10GbE NAS uplinks or fibre requirements."
    },
    "strengths": [
      "230W PoE budget: 4 x PoE+ and 4 x Ultra60 PoE++",
      "Uninterrupted PoE and per-port PoE scheduling/limits",
      "Fanless, Easy Smart web GUI, VLAN/QoS",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "No 10GbE/SFP+ uplink",
      "230W is the shared PoE budget, not per-port power for all ports at once",
      "External PSU"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "PoE: confirm each powered device's 802.3at/bt class and total draw against the 230W budget."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "How much PoE can the MS108EUP deliver?",
        "answer": "230W total across eight ports: four PoE+ ports up to 30W each and four Ultra60 PoE++ ports up to 60W each, subject to the shared budget."
      },
      {
        "question": "Will the MS108EUP make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "8 x 100M/1G/2.5G RJ-45",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "poe",
        "label": "PoE",
        "value": "4 x PoE+ 802.3at (30W/port) + 4 x Ultra60 PoE++ 802.3bt (60W/port); 230W budget",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Easy Smart web GUI with advanced PoE controls",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "16K entries; 1.5MB buffer; 64 VLANs",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 230W worst case (includes PoE delivery); fanless",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "210 x 140 x 40 mm; 0.9kg",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-40C",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR MS108EUP product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR MS108EUP product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-ms108eup.webp",
      "alt_text": "NETGEAR MS108EUP 8-port 2.5G PoE++ switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/843ae974-3399-4b8c-976a-68e60b5d6c38/switches_ms108eup_g1?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/business/wired/switches/easy-smart/ms108eup/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "netgear",
    "name": "GS108MX 8-Port Gigabit Switch with 10G Uplink",
    "model": "GS108MX",
    "slug": "netgear-gs108mx",
    "typeSlug": "network-card",
    "tagline": "8 x Gigabit + 1 x 10G/Multi-Gig uplink, unmanaged and fanless.",
    "description": "The NETGEAR GS108MX is an unmanaged fanless switch with eight Gigabit ports and one dedicated 10G/Multi-Gig uplink port, in a metal desktop/wall-mount case drawing at most 5.8W. Its role is specific: put a 2.5/5/10GbE NAS (or core uplink) on the fast port so multiple Gigabit clients can pull from it without the NAS link being the bottleneck. It does not make any single Gigabit client faster than 1GbE, and with no management there are no VLANs or LACP. Used for that aggregation job, it is excellent value; as a general multi-gig switch, the MS308E is the better buy.",
    "verdict": {
      "headline": "Clever NAS-uplink aggregator, not a multi-gig client switch.",
      "recommendation": "We recommend the GS108MX when a multi-gig NAS serves many Gigabit clients. If your clients are 2.5GbE, choose the MS308E instead.",
      "bestFor": "Multi-gig NAS feeding Gigabit desktops/media players; silent rooms.",
      "notFor": "2.5GbE clients, VLAN/LACP needs, or PoE."
    },
    "strengths": [
      "10G/Multi-Gig uplink removes NAS-link bottleneck for Gigabit clients",
      "Fanless, unmanaged plug-and-play, max 5.8W",
      "Metal case, wall-mount kit included",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "Eight access ports are Gigabit only",
      "Unmanaged: no VLAN, QoS configuration or LACP",
      "Single fast port: NAS or uplink, not both"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "Only the uplink negotiates multi-gig/10G; verify NAS port speed and cabling for that link."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "Will the GS108MX give my PC 2.5GbE?",
        "answer": "No. The eight client ports are Gigabit; only the uplink is 10G/Multi-Gig. A PC on a Gigabit port stays at 1GbE even with a 10GbE NAS on the uplink."
      },
      {
        "question": "Will the GS108MX make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "8 x Gigabit RJ-45 + 1 x 10G/Multi-Gig uplink",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Unmanaged",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "16K entries; 768Kbit buffer",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 5.8W; fanless (0 dBA)",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "236 x 101 x 27 mm; 0.58kg",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-40C",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR GS108MX product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR GS108MX product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-gs108mx.webp",
      "alt_text": "NETGEAR GS108MX Gigabit switch with 10G uplink front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/4ebdda06-d42f-4c11-a901-a2e54e241f5d/CMS_Tech_Specs_Image_GS108MX_Shadow_s_Front_left1?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/business/wired/switches/unmanaged/gs108mx/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "entry-level"
  },
  {
    "brandSlug": "netgear",
    "name": "MS510TXM 8-Port Multi-Gig/10G Smart Switch",
    "model": "MS510TXM",
    "slug": "netgear-ms510txm",
    "typeSlug": "network-card",
    "tagline": "4 x 2.5GbE + 4 x 10G/Multi-Gig copper + 2 x SFP+, Insight managed.",
    "description": "The NETGEAR MS510TXM is a Smart switch with Insight cloud management mixing four 1G/2.5G ports, four 10G/Multi-Gigabit copper ports (1/2.5/5/10G) and two 10G SFP+ uplinks. That mix suits a growing network: 2.5GbE clients and APs on one side, a 10GbE NAS and fibre uplink on the other, with VLANs, LACP and SNMP for proper segmentation. Two fans keep noise to a rated 25.0 dBA at 25C, and worst-case power is 47W. For mixed-speed SMB networks it is the most flexible NETGEAR in this batch short of the full 10GbE models.",
    "verdict": {
      "headline": "The mixed-speed sweet spot: 2.5GbE clients, 10GbE NAS.",
      "recommendation": "We recommend the MS510TXM when 2.5GbE and 10GbE devices must coexist with management. All-10GbE networks should step up to XS508TM/XS512EMv2.",
      "bestFor": "SMB networks mixing 2.5GbE clients/APs with a 10GbE NAS and fibre uplink.",
      "notFor": "Silent-room placement or PoE requirements (none fitted)."
    },
    "strengths": [
      "4 x 2.5GbE + 4 x 10G/Multi-Gig + 2 x SFP+ in one switch",
      "Insight cloud + web GUI management, VLANs, LACP, SNMP",
      "25.0 dBA rated noise; limited lifetime warranty"
    ],
    "considerations": [
      "No PoE",
      "Fan-cooled (2 fans); not silent",
      "Cloud management optional; local GUI available"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "SFP+ ports need compatible transceivers/DAC; LACP needs NAS support and configuration on both ends."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "Can I connect a 10GbE NAS and 2.5GbE PCs to the MS510TXM?",
        "answer": "Yes: the NAS takes a 10G/Multi-Gig copper port (or SFP+ with a transceiver/DAC) and PCs use the 2.5GbE ports, each negotiating its own speed."
      },
      {
        "question": "Will the MS510TXM make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "4 x 1G/2.5G + 4 x 10G/Multi-Gigabit copper + 2 x 10G SFP+",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Smart / Insight cloud + web GUI; VLAN, LACP, SNMP",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "32K entries; 16Mbit buffer; 256 VLANs",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 47W worst case; 2 fans; 25.0 dBA at 25C",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "330 x 206 x 43 mm; 2.08kg",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-50C",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR MS510TXM product page",
        "sourceUrl": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR MS510TXM product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-ms510txm.webp",
      "alt_text": "NETGEAR MS510TXM multi-gigabit smart switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/a13b1da0-6869-4cae-85d6-0b6de974aa8d/SWITCHES_MS510TXM_G1_779x536?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/ca-en/business/wired/switches/smart-cloud/ms510txm/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "netgear",
    "name": "XS512EMv2 12-Port 10G Easy Smart Switch",
    "model": "XS512EMv2",
    "slug": "netgear-xs512emv2",
    "typeSlug": "network-card",
    "tagline": "10 x 10G/Multi-Gig copper + 2 x SFP+, Easy Smart managed.",
    "description": "The NETGEAR XS512EMv2 provides ten 10G/Multi-Gigabit copper ports (1/2.5/5/10G) plus two dedicated 10G SFP+ ports, with Easy Smart web management, auto-VLAN, QoS and LACP (up to 8 members per LAG). Desktop or rackmount, fan-cooled and rated to 50C, it is a clean core switch for a 10GbE NAS and a handful of fast workstations. NETGEAR's cabling guidance applies: Cat5e for up to 5Gbps, Cat6A for 10Gbps to 100m. US store stock showed sold out at access time, so check regional availability.",
    "verdict": {
      "headline": "Full 10GbE copper core for NAS plus workstations.",
      "recommendation": "We recommend the XS512EMv2 for all-copper 10GbE with SFP+ uplinks. Need Insight cloud/L3-lite features? XS508TM/XS516TM trade port count for management depth.",
      "bestFor": "10GbE NAS, editing workstations and SFP+ core uplinks.",
      "notFor": "PoE, silent rooms, or buyers needing cloud management."
    },
    "strengths": [
      "Ten 10G/Multi-Gig copper ports plus 2 x SFP+",
      "LACP, auto-VLAN, QoS, 12K jumbo frames",
      "Desktop/rackmount; 0-50C operating range",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "Fan-cooled; max 60W",
      "No PoE; Easy Smart, not Insight/L3-lite",
      "US store showed sold out at access time"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "10GbE copper needs Cat6A for 100m (Cat5e suffices to 5Gbps per NETGEAR guidance)."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "What cabling does 10GbE need on the XS512EMv2?",
        "answer": "NETGEAR guidance: Cat5e for 1/2.5/5Gbps and Cat6A for 10Gbps up to 100m. Short Cat6 runs may link at 10G but are not the rated choice."
      },
      {
        "question": "Will the XS512EMv2 make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "10 x 10G/Multi-Gig copper (1/2.5/5/10G) + 2 x 10G SFP+",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Easy Smart web GUI; auto-VLAN, QoS, LACP",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "32K entries; 2MB buffer; jumbo 12,288 bytes",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 60W; 2 fans",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "330.2 x 207.55 x 43.2 mm; 2.5kg",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-50C",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR XS512EMv2 product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR XS512EMv2 product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-xs512emv2.webp",
      "alt_text": "NETGEAR XS512EMv2 12-port 10G switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/c0cf6836-045a-47fb-b53a-b7bc68dbfc25/Easy_Smart_XS512EMv2_Carousel_Image_1?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/business/wired/switches/easy-smart/xs512emv2/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "netgear",
    "name": "XS724EMv2 24-Port 10G Easy Smart Switch",
    "model": "XS724EMv2",
    "slug": "netgear-xs724emv2",
    "typeSlug": "network-card",
    "tagline": "24 x 10G/Multi-Gig copper + 4 x SFP+, 560Gbps bandwidth.",
    "description": "The NETGEAR XS724EMv2 is a 24-port all-copper 10G/Multi-Gigabit switch (1/2.5/5/10G per port) with four dedicated 10G SFP+ ports, 560Gbps non-blocking bandwidth, Easy Smart management, LACP and auto-VLAN in a desktop/rackmount chassis. It is core-switch territory for offices standardising on 10GbE to the desk with NAS and server uplinks, at the cost of fan noise (35.3 dBA rated) and up to 139W power. Note the SFP+ cages support only two 10G copper modules. For most NAS-centric networks this is more switch than needed; the XS512EMv2 covers smaller 10GbE cores.",
    "verdict": {
      "headline": "24-port 10GbE core for offices going all multi-gig.",
      "recommendation": "We recommend it only where port count justifies it; NAS-plus-few-workstations networks are better served by XS512EMv2/XS516TM. Plan rack airflow and power.",
      "bestFor": "Offices with many 10GbE/multi-gig endpoints plus NAS/server uplinks.",
      "notFor": "Small networks, quiet rooms, or PoE requirements."
    },
    "strengths": [
      "24 x 10G/Multi-Gig copper + 4 x SFP+; 560Gbps bandwidth",
      "LACP (12 LAGs, 8 members), auto-VLAN, QoS, 12K jumbo",
      "Desktop/rackmount; limited lifetime warranty"
    ],
    "considerations": [
      "35.3 dBA fan noise; max 139W",
      "SFP+ supports only two 10G copper modules",
      "No PoE; Easy Smart management tier"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "10GbE copper cabling: Cat6A for 100m; SFP+ copper-module limit of two applies."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "Can I fill all four SFP+ ports with copper modules?",
        "answer": "No: NETGEAR specifies support for two 10G copper modules in the SFP+ cages. Fibre transceivers/DAC are the intended use for the remaining ports."
      },
      {
        "question": "Will the XS724EMv2 make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "24 x 10G/Multi-Gig copper (1/2.5/5/10G) + 4 x 10G SFP+ (max 2 copper modules)",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "bandwidth",
        "label": "Bandwidth",
        "value": "560Gbps non-blocking",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Easy Smart web GUI; auto-VLAN, QoS, LACP",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "32K entries; 8MB buffer; 64 VLANs; 256 multicast groups",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 139W; 3 fans; 35.3 dBA at 25C",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "440 x 204 x 43 mm; 3.9kg",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-50C",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR XS724EMv2 product page (UK)",
        "sourceUrl": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR XS724EMv2 product page (UK)",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-xs724emv2.webp",
      "alt_text": "NETGEAR XS724EMv2 24-port 10G switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/e8f92d0e-f9a3-4a81-bc0e-ba76eb5140e8/1-CMS_Tech_Specs_Image-XS724EMV2_Shadow_P_Front_Tipoff2?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/uk/business/wired/switches/easy-smart/xs724emv2/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "netgear",
    "name": "XS508TM 8-Port 10G Smart Cloud Switch",
    "model": "XS508TM",
    "slug": "netgear-xs508tm",
    "typeSlug": "network-card",
    "tagline": "8 x 10G/Multi-Gig + 2 x SFP+, Insight cloud, L2+/L3 Lite.",
    "description": "The NETGEAR XS508TM is an 8-port 10G/Multi-Gigabit Smart switch with two dedicated 10G SFP+ ports, Insight cloud management and configurable L2+/L3 Lite features (VLAN routing, static routes, 512 VLANs). Desktop, wall or rack mount, it draws at most 32.7W with fan noise rated 28.63 dBA. Compared with the XS512EMv2 it trades two copper ports for deeper management and cloud control. For a managed 10GbE NAS core in a small office or MSP-managed site, it is a strong, efficient choice.",
    "verdict": {
      "headline": "Managed 10GbE core with cloud control and L3 Lite.",
      "recommendation": "We recommend the XS508TM where Insight management or VLAN routing matters. Pure port count per pound favours the XS512EMv2.",
      "bestFor": "MSP/small-office 10GbE NAS cores needing cloud management and segmentation.",
      "notFor": "PoE needs or silent-room placement."
    },
    "strengths": [
      "8 x 10G/Multi-Gig + 2 x SFP+; 200Gbps bandwidth",
      "Insight cloud management; L2+/L3 Lite, 512 VLANs, static routing",
      "Max 32.7W; desktop/wall/rack mount",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "Fan-cooled (28.63 dBA rated)",
      "No PoE",
      "Cloud features need Insight account/services"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "SFP+ transceiver/DAC compatibility and LACP configuration must match the NAS/core at both ends."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "XS508TM or XS512EMv2?",
        "answer": "XS508TM for Insight cloud management and L3 Lite features with 8 copper ports; XS512EMv2 for 10 copper ports with simpler Easy Smart management."
      },
      {
        "question": "Will the XS508TM make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "8 x 10G/Multi-Gigabit RJ-45 + 2 x 10G SFP+",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "bandwidth",
        "label": "Bandwidth",
        "value": "200Gbps non-blocking",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Smart / Insight cloud; L2+/L3 Lite, VLAN routing, static routes",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "16K entries; 2MB buffer; 512 VLANs",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 32.7W; 2 fans; 28.63 dBA at 25C",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "330 x 206 x 43 mm; 2.2kg",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-50C",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR XS508TM product page",
        "sourceUrl": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR XS508TM product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-xs508tm.webp",
      "alt_text": "NETGEAR XS508TM 8-port 10G smart switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/ba9a0e8a-32f9-496a-bc56-7e4972fcce74/CMS_Tech_Specs_Image_XS508TM_Shadow_s_Front_left1?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/business/wired/switches/smart-cloud/xs508tm/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "netgear",
    "name": "XS516TM 16-Port 10G Smart Cloud Switch",
    "model": "XS516TM",
    "slug": "netgear-xs516tm",
    "typeSlug": "network-card",
    "tagline": "16 x 10G/Multi-Gig + 2 x SFP+, Insight cloud, L2+/L3 Lite.",
    "description": "The NETGEAR XS516TM doubles the XS508TM's copper count: sixteen 10G/Multi-Gigabit ports plus two 10G SFP+ uplinks, 360Gbps bandwidth, Insight cloud management and L2+/L3 Lite features including VLAN routing and static routes. It mounts on desktop, wall or rack, draws about 63.9W maximum (datasheet worst case 64.8W) and rates fan noise at 27.35 dBA. For a 10GbE NAS plus a floor of fast workstations under cloud management, it sits neatly between the XS508TM and the 24-port XS724EMv2.",
    "verdict": {
      "headline": "16-port managed 10GbE core for growing offices.",
      "recommendation": "We recommend the XS516TM where 10GbE port count and Insight/L3 Lite management both matter. Smaller cores should use XS508TM; 24-port needs point to XS724EMv2.",
      "bestFor": "10GbE NAS plus many workstations, MSP-managed sites.",
      "notFor": "PoE, silent rooms, or simple unmanaged needs."
    },
    "strengths": [
      "16 x 10G/Multi-Gig + 2 x SFP+; 360Gbps bandwidth",
      "Insight cloud; L2+/L3 Lite, 512 VLANs, static routing",
      "Desktop/wall/rack mount; internal PSU",
      "Limited lifetime hardware warranty"
    ],
    "considerations": [
      "Fan-cooled (27.35 dBA rated); about 64W max",
      "No PoE",
      "Power figure differs slightly between product page and datasheet"
    ],
    "setup": [
      "Place/rack with airflow; connect NAS and clients with cabling rated for the target speed (Cat6A for 10GbE to 100m).",
      "For managed models, set a strong admin password, update firmware, and configure VLAN/LACP only if both ends support it.",
      "Verify negotiated link speeds on NAS and client after cabling; a Gigabit client stays Gigabit regardless of switch."
    ],
    "compatibilityNotes": [
      "NETGEAR has no current NAS in this catalogue: ReadyNAS/ReadyDATA are officially end-of-life. This is a switch for NAS networking, not a NAS.",
      "Compatibility depends on NAS/client port speed, cabling, SFP+ transceivers/DAC, PoE class/budget and LACP/VLAN configuration on both ends; port speed alone does not prove NAS compatibility.",
      "SFP+ transceiver/DAC compatibility and LACP configuration must match both ends."
    ],
    "faqs": [
      {
        "question": "Is this a NETGEAR NAS?",
        "answer": "No. NETGEAR's ReadyNAS line is officially end-of-life and no current NETGEAR NAS is catalogued. This product is an Ethernet switch that connects a NAS to your network."
      },
      {
        "question": "How much power does the XS516TM use?",
        "answer": "NETGEAR's product page lists 63.9W maximum consumption; the datasheet worst case is 64.8W. Budget about 65W plus connected-device loads (no PoE is fitted)."
      },
      {
        "question": "Will the XS516TM make my NAS faster?",
        "answer": "Only if the NAS, cabling and client all support the faster link speed and the NAS drives/CPU can saturate it. A Gigabit NAS or client remains Gigabit on any switch."
      }
    ],
    "specs": [
      {
        "key": "ports",
        "label": "Ports",
        "value": "16 x 10G/Multi-Gigabit RJ-45 + 2 x 10G SFP+",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "bandwidth",
        "label": "Bandwidth",
        "value": "360Gbps non-blocking",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "management",
        "label": "Management",
        "value": "Smart / Insight cloud; L2+/L3 Lite, VLAN routing, static routes",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "mac_table",
        "label": "MAC table / buffer",
        "value": "16K entries; 4MB buffer; 512 VLANs",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 63.9W product page (64.8W datasheet worst case); 3 fans; 27.35 dBA at 25C",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "330 x 206 x 43 mm; 2.45kg",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "operating_temp",
        "label": "Operating temperature",
        "value": "0-50C",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "Limited lifetime hardware",
        "sourceTitle": "NETGEAR XS516TM product page",
        "sourceUrl": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "NETGEAR XS516TM product page",
        "publisher": "NETGEAR",
        "url": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official product page. pricePosition class-based by port speed/PoE/management; exact store prices kept backend-only."
      },
      {
        "title": "NETGEAR ReadyNAS end-of-life notice",
        "publisher": "NETGEAR",
        "url": "https://kb.netgear.com/20684",
        "source_type": "manufacturer-support",
        "accessed_at": "2026-12-24",
        "notes": "ReadyNAS storage systems and software are end-of-life; ReadyCLOUD discontinued."
      }
    ],
    "media": {
      "filename": "netgear-xs516tm.webp",
      "alt_text": "NETGEAR XS516TM 16-port 10G smart switch front view",
      "source_name": "NETGEAR official product page image",
      "original_url": "https://assets.netgear.com/transform/49d25a47-4d9b-49ca-8d5b-9ec54dbda521/XS516TM_Shadow_s_Front_left1?io=transform:trim&io=transform:fit,width:1200,height:1200,gravity:center&quality=95",
      "licence": "No express image licence found on the official NETGEAR product page; editorial/nominative use only",
      "licence_evidence_url": "https://www.netgear.com/be/business/wired/switches/smart-cloud/xs516tm/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  },
  {
    "brandSlug": "truenas",
    "name": "TrueNAS Mini X",
    "model": "Mini X",
    "slug": "truenas-mini-x",
    "typeSlug": "home-server",
    "tagline": "5+2 bay OpenZFS home server: quad-core, 16GB ECC, 4 x 1GbE (no 10GbE).",
    "description": "The TrueNAS Mini X is the entry Mini: five 3.5-inch SATA hot-swap bays plus two 2.5-inch SATA SSD bays, quad-core Intel C3558, 16GB ECC DDR4 (to 32GB) and up to 90TB raw capacity. Its defining limitation is networking: four Gigabit ports plus IPMI, with no 10GbE and no PCIe slot, unlike the Mini X+/R. OpenZFS RAIDZ/mirrors, snapshots, Docker apps and KVM VMs make it a real home server, not just file storage. We recommend it where Gigabit networking is enough and ECC/ZFS integrity matter; anyone planning 10GbE should buy the Mini X+ instead, because this model cannot be upgraded to it.",
    "verdict": {
      "headline": "ECC OpenZFS home server, capped at Gigabit.",
      "recommendation": "We recommend the Mini X for Gigabit networks wanting ZFS integrity, snapshots and apps. If 10GbE is even a future plan, choose the Mini X+: the X has no PCIe path to it.",
      "bestFor": "Home labs and prosumers on Gigabit networks wanting OpenZFS + ECC.",
      "notFor": "10GbE networks, NVMe cache/pool designs, or hardware-transcoding expectations."
    },
    "strengths": [
      "OpenZFS RAIDZ/mirrors with ECC RAM and hot-swap bays",
      "5 x 3.5-inch + 2 x 2.5-inch SATA bays for pool plus cache",
      "Docker apps and KVM VMs; IPMI remote management",
      "SATA SSD L2ARC/SLOG cache options"
    ],
    "considerations": [
      "No 10GbE and no PCIe slot: networking cannot be upgraded",
      "No NVMe bay/cache",
      "1-year warranty included (3-year optional purchase)",
      "UK-specific availability not evidenced"
    ],
    "setup": [
      "Install qualified CMR drives in the hot-swap bays, connect network plus the dedicated IPMI management port, and complete TrueNAS first-boot setup.",
      "Create the OpenZFS pool (RAIDZ2 or mirrors for larger drives), schedule SMART tests, snapshots and replication/backup off-device.",
      "Add SATA SSD L2ARC/SLOG only where workload evidence justifies it; register for software warranty cover."
    ],
    "compatibilityNotes": [
      "OpenZFS pools: RAIDZ1, RAIDZ2, multi-disk mirror or stripe; usable capacity is below the raw maximum after parity/mirroring.",
      "Optional SATA SSD L2ARC read cache or ZIL/SLOG write cache; no NVMe bay/cache is evidenced, so do not plan NVMe cache/pools.",
      "Qualified CMR drives recommended (WD Red Plus is TrueNAS's standard/preferred claim); avoid SMR drives in ZFS pools.",
      "Apps/Docker and VMs are supported by TrueNAS; surveillance is app-dependent with no camera count evidenced, and no hardware-transcoding claim is made.",
      "Networking is 4 x 1GbE + IPMI only; link aggregation needs switch support and does not equal a single 10GbE link."
    ],
    "faqs": [
      {
        "question": "Does the TrueNAS Mini X support NVMe cache or pools?",
        "answer": "No NVMe bay/cache is evidenced on the Mini range. Cache options are SATA SSD L2ARC (read) or ZIL/SLOG (write) in the 2.5-inch bays/adaptors."
      },
      {
        "question": "Which drives should I use?",
        "answer": "Qualified CMR NAS drives from TrueNAS's list (WD Red Plus is the standard/preferred claim). Avoid SMR drives in OpenZFS pools, and match exact SKUs to the qualified list."
      },
      {
        "question": "Can I add 10GbE to the Mini X later?",
        "answer": "No. The Mini X has no PCIe slot and no 10GbE ports. The Mini X+ adds dual 10GBase-T and a PCIe 3.0 x4 slot; choose it if 10GbE matters."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "5 x 3.5-inch SATA hot-swap + 2 x 2.5-inch SATA SSD",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity",
        "label": "Max raw capacity",
        "value": "Up to 90TB raw (usable lower after RAIDZ/mirror)",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Intel C3558 quad-core; 16GB DDR4 ECC, upgradeable to 32GB",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "4 x 1GbE + dedicated IPMI RJ45; no 10GbE",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "expansion",
        "label": "PCIe",
        "value": "None",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem / RAID",
        "value": "OpenZFS RAIDZ1/RAIDZ2/mirror/stripe; snapshots",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "2 x USB 2.0 front, 1 x USB 3.0 rear",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 24W diskless, 84W with drives; 100-240V AC",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "210 x 267 x 241 mm; 5.9kg without drives",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "1 year included; optional 3-year purchase",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TrueNAS Mini product page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/truenas-mini/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official specs and qualified-drive guidance. Raw capacity is maximum raw, not usable. pricePosition class-based."
      },
      {
        "title": "TrueNAS Mini Europe buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-in-europe/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Europe buying route; UK-specific availability not evidenced."
      },
      {
        "title": "TrueNAS Mini worldwide buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-worldwide/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Worldwide buying route."
      }
    ],
    "media": null,
    "pricePosition": "premium"
  },
  {
    "brandSlug": "truenas",
    "name": "TrueNAS Mini X+",
    "model": "Mini X+",
    "slug": "truenas-mini-x-plus",
    "typeSlug": "home-server",
    "tagline": "5+2 bay OpenZFS home server: octa-core, 32GB ECC, dual 10GbE.",
    "description": "The TrueNAS Mini X+ is the Mini to buy for fast networks: same 5 x 3.5-inch plus 2 x 2.5-inch SATA chassis as the Mini X, but with an octa-core Intel C3758, 32GB ECC DDR4 (to 64GB), dual RJ45 1/10GBase-T ports, a PCIe 3.0 x4 slot (optional dual SFP+ 10G card) and up to 105TB raw capacity. OpenZFS RAIDZ/mirrors, snapshots, Docker apps, KVM VMs and SATA SSD L2ARC/SLOG cache complete a compact home server that can actually feed a 10GbE network, subject to pool layout and drive speed. No NVMe bay is evidenced. For prosumers wanting ZFS integrity at 10GbE, this is our recommendation.",
    "verdict": {
      "headline": "Our pick: ECC OpenZFS with real 10GbE in a compact tower.",
      "recommendation": "We recommend the Mini X+ over the Mini X for any 10GbE plan, in RAIDZ2 or mirrors with qualified CMR drives and off-device replication. Add SLOG/L2ARC only with workload justification.",
      "bestFor": "Prosumers/home labs wanting 10GbE OpenZFS, apps and VMs.",
      "notFor": "NVMe-pool designs, rackmount requirements (see Mini R), or transcoding-led media servers."
    },
    "strengths": [
      "Dual 10GBase-T plus PCIe slot for SFP+ option",
      "Octa-core CPU, 32GB ECC to 64GB, hot-swap bays",
      "OpenZFS snapshots/replication, Docker apps, KVM VMs, IPMI",
      "SATA SSD L2ARC/SLOG cache options"
    ],
    "considerations": [
      "No NVMe bay/cache",
      "1-year warranty included (3-year optional purchase)",
      "10GbE throughput still depends on pool layout/drives",
      "UK-specific availability not evidenced"
    ],
    "setup": [
      "Install qualified CMR drives in the hot-swap bays, connect network plus the dedicated IPMI management port, and complete TrueNAS first-boot setup.",
      "Create the OpenZFS pool (RAIDZ2 or mirrors for larger drives), schedule SMART tests, snapshots and replication/backup off-device.",
      "Add SATA SSD L2ARC/SLOG only where workload evidence justifies it; register for software warranty cover."
    ],
    "compatibilityNotes": [
      "OpenZFS pools: RAIDZ1, RAIDZ2, multi-disk mirror or stripe; usable capacity is below the raw maximum after parity/mirroring.",
      "Optional SATA SSD L2ARC read cache or ZIL/SLOG write cache; no NVMe bay/cache is evidenced, so do not plan NVMe cache/pools.",
      "Qualified CMR drives recommended (WD Red Plus is TrueNAS's standard/preferred claim); avoid SMR drives in ZFS pools.",
      "Apps/Docker and VMs are supported by TrueNAS; surveillance is app-dependent with no camera count evidenced, and no hardware-transcoding claim is made.",
      "Optional 2 x SFP+ 10G add-on card uses the PCIe 3.0 x4 slot; transceiver/DAC compatibility must be checked."
    ],
    "faqs": [
      {
        "question": "Does the TrueNAS Mini X+ support NVMe cache or pools?",
        "answer": "No NVMe bay/cache is evidenced on the Mini range. Cache options are SATA SSD L2ARC (read) or ZIL/SLOG (write) in the 2.5-inch bays/adaptors."
      },
      {
        "question": "Which drives should I use?",
        "answer": "Qualified CMR NAS drives from TrueNAS's list (WD Red Plus is the standard/preferred claim). Avoid SMR drives in OpenZFS pools, and match exact SKUs to the qualified list."
      },
      {
        "question": "Mini X or Mini X+?",
        "answer": "Mini X+ if you have or plan 10GbE, want the octa-core CPU/32GB ECC, or may add SFP+. Mini X only where Gigabit is a settled ceiling."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "5 x 3.5-inch SATA hot-swap + 2 x 2.5-inch SATA SSD",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity",
        "label": "Max raw capacity",
        "value": "Up to 105TB raw (usable lower after RAIDZ/mirror)",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Intel C3758 octa-core; 32GB DDR4 ECC, upgradeable to 64GB",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x RJ45 1/10GBase-T + dedicated IPMI; optional 2 x SFP+ 10G card",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "expansion",
        "label": "PCIe",
        "value": "1 x PCIe 3.0 x4",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem / RAID",
        "value": "OpenZFS RAIDZ1/RAIDZ2/mirror/stripe; snapshots",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "1 x USB 3.0 + 1 x USB 2.0 front, 2 x USB 2.0 rear",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 40W diskless, 111W with drives and 10G add-on; 100-240V AC",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "210 x 267 x 241 mm class chassis; 5.9kg without drives (Mini X chassis evidence)",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "1 year included; optional 3-year purchase",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TrueNAS Mini product page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/truenas-mini/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official specs and qualified-drive guidance. Raw capacity is maximum raw, not usable. pricePosition class-based."
      },
      {
        "title": "TrueNAS Mini Europe buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-in-europe/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Europe buying route; UK-specific availability not evidenced."
      },
      {
        "title": "TrueNAS Mini worldwide buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-worldwide/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Worldwide buying route."
      }
    ],
    "media": {
      "filename": "truenas-mini-x-plus.webp",
      "alt_text": "TrueNAS Mini X+ front with door open showing five 3.5-inch bays and two 2.5-inch SSD bays",
      "source_name": "TrueNAS official product image",
      "original_url": "https://www.truenas.com/wp-content/uploads/2021/06/Mini_X_Open-1.png",
      "licence": "iXsystems Terms of Use: personal, non-commercial use only; reproduction/distribution/public display prohibited; no express image licence",
      "licence_evidence_url": "https://www.truenas.com/terms/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "premium"
  },
  {
    "brandSlug": "truenas",
    "name": "TrueNAS Mini R",
    "model": "Mini R",
    "slug": "truenas-mini-r",
    "typeSlug": "home-server",
    "tagline": "12-bay rackmount OpenZFS server: octa-core, 32GB ECC, dual 10GbE.",
    "description": "The TrueNAS Mini R puts the Mini platform in a 12-bay rackmount chassis: octa-core Intel C3758, 32GB ECC DDR4 (to 64GB), dual 1/10GBase-T, PCIe 3.0 x4 with optional SFP+ card, IPMI and up to 216TB raw capacity across twelve 3.5-inch SATA hot-swap bays (2.5-inch adaptors optional). OpenZFS RAIDZ2/mirrors, snapshots, replication, Docker apps and KVM VMs suit a serious home lab or small-business rack. As with the tower Minis, cache is SATA SSD L2ARC/SLOG only and no NVMe bay is evidenced. It is the Mini for capacity-first rack deployments.",
    "verdict": {
      "headline": "12-bay rackmount OpenZFS for capacity-first deployments.",
      "recommendation": "We recommend RAIDZ2 (or mirrors for IOPS) with qualified CMR drives, snapshots and off-device replication. Tower buyers should choose Mini X+; NVMe designs need a different platform.",
      "bestFor": "Rackmount home labs/small businesses needing 12-bay ZFS capacity at 10GbE.",
      "notFor": "Desktop/silent-room use, NVMe pools, or transcoding-led workloads."
    },
    "strengths": [
      "12 hot-swap bays, up to 216TB raw",
      "Dual 10GbE, PCIe slot, IPMI, 32GB ECC to 64GB",
      "OpenZFS snapshots/replication, Docker apps, KVM VMs",
      "Rackmount accessories/short rail kit evidenced"
    ],
    "considerations": [
      "No NVMe bay/cache; SATA SSD cache via adaptors",
      "1-year warranty included (3-year optional purchase)",
      "Rack depth/weight and fan noise need planning",
      "UK-specific availability not evidenced"
    ],
    "setup": [
      "Install qualified CMR drives in the hot-swap bays, connect network plus the dedicated IPMI management port, and complete TrueNAS first-boot setup.",
      "Create the OpenZFS pool (RAIDZ2 or mirrors for larger drives), schedule SMART tests, snapshots and replication/backup off-device.",
      "Add SATA SSD L2ARC/SLOG only where workload evidence justifies it; register for software warranty cover."
    ],
    "compatibilityNotes": [
      "OpenZFS pools: RAIDZ1, RAIDZ2, multi-disk mirror or stripe; usable capacity is below the raw maximum after parity/mirroring.",
      "Optional SATA SSD L2ARC read cache or ZIL/SLOG write cache; no NVMe bay/cache is evidenced, so do not plan NVMe cache/pools.",
      "Qualified CMR drives recommended (WD Red Plus is TrueNAS's standard/preferred claim); avoid SMR drives in ZFS pools.",
      "Apps/Docker and VMs are supported by TrueNAS; surveillance is app-dependent with no camera count evidenced, and no hardware-transcoding claim is made.",
      "Optional 3.5-to-2.5-inch adaptors for SATA SSD cache; optional SFP+ card uses the PCIe slot."
    ],
    "faqs": [
      {
        "question": "Does the TrueNAS Mini R support NVMe cache or pools?",
        "answer": "No NVMe bay/cache is evidenced on the Mini range. Cache options are SATA SSD L2ARC (read) or ZIL/SLOG (write) in the 2.5-inch bays/adaptors."
      },
      {
        "question": "Which drives should I use?",
        "answer": "Qualified CMR NAS drives from TrueNAS's list (WD Red Plus is the standard/preferred claim). Avoid SMR drives in OpenZFS pools, and match exact SKUs to the qualified list."
      },
      {
        "question": "How much usable capacity does the Mini R give?",
        "answer": "Up to 216TB is maximum raw capacity. Usable space depends on pool layout: RAIDZ2 reserves two drives' worth of parity, mirrors reserve half."
      }
    ],
    "specs": [
      {
        "key": "drive_bays",
        "label": "Drive bays",
        "value": "12 x 3.5-inch SATA hot-swap (2.5-inch adaptors optional)",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "capacity",
        "label": "Max raw capacity",
        "value": "Up to 216TB raw (usable lower after RAIDZ/mirror)",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "processor",
        "label": "Processor / memory",
        "value": "Intel C3758 octa-core; 32GB DDR4 ECC, upgradeable to 64GB",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "network",
        "label": "Network",
        "value": "2 x RJ45 1/10GBase-T + dedicated IPMI; optional 2 x SFP+ 10G card",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "expansion",
        "label": "PCIe",
        "value": "1 x PCIe 3.0 x4",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "filesystem",
        "label": "Filesystem / RAID",
        "value": "OpenZFS RAIDZ1/RAIDZ2/mirror/stripe; snapshots",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "usb",
        "label": "USB",
        "value": "1 x USB 3.0 + 2 x USB 2.0 rear",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "power",
        "label": "Power",
        "value": "Max 63W diskless, 167W with drives and 10G add-on; 100-240V AC",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "dimensions",
        "label": "Dimensions",
        "value": "437 x 533 x 89 mm; 8.5kg without drives",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      },
      {
        "key": "warranty",
        "label": "Warranty",
        "value": "1 year included; optional 3-year purchase",
        "sourceTitle": "TrueNAS Mini product page",
        "sourceUrl": "https://www.truenas.com/truenas-mini/",
        "accessedAt": "2026-12-24"
      }
    ],
    "sources": [
      {
        "title": "TrueNAS Mini product page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/truenas-mini/",
        "source_type": "manufacturer-product-page",
        "accessed_at": "2026-12-24",
        "notes": "Official specs and qualified-drive guidance. Raw capacity is maximum raw, not usable. pricePosition class-based."
      },
      {
        "title": "TrueNAS Mini Europe buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-in-europe/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Europe buying route; UK-specific availability not evidenced."
      },
      {
        "title": "TrueNAS Mini worldwide buying page",
        "publisher": "TrueNAS (iXsystems)",
        "url": "https://www.truenas.com/buy-mini-worldwide/",
        "source_type": "manufacturer-store",
        "accessed_at": "2026-12-24",
        "notes": "Worldwide buying route."
      }
    ],
    "media": {
      "filename": "truenas-mini-r.webp",
      "alt_text": "TrueNAS Mini R 12-bay rackmount server front view",
      "source_name": "TrueNAS official product image",
      "original_url": "https://www.truenas.com/wp-content/uploads/2023/02/Mini_R_Drives_Front_1000_comp.png",
      "licence": "iXsystems Terms of Use: personal, non-commercial use only; reproduction/distribution/public display prohibited; no express image licence",
      "licence_evidence_url": "https://www.truenas.com/terms/",
      "permission_reference": "Owner decision: editorial / nominative identification use only, no endorsement implied; remove immediately if the brand objects.",
      "commercial_use_allowed": false,
      "attribution_required": false
    },
    "pricePosition": "flagship"
  }
];
