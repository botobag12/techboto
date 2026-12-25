/**
 * Enhanced NAS brand profiles for all 20 detailed brands (Batch 1 +
 * Batch 2), approved by Rahat 2026-12-24. Text describes only the range
 * included in this catalogue, from official manufacturer sources
 * checked 2026-12-24. No invented founding years, headquarters,
 * market-share or endorsement claims: unverified brand facts stay out.
 * Batch 2 brand descriptions live with their batch data; this file
 * adds verdict, strengths, considerations, compatibility notes, body
 * text, FAQs and sources for every brand.
 */

export const NAS_BRAND_PROFILES = {
  "synology": {
    "description": "Synology is a Taiwanese manufacturer of network-attached storage devices and data-management software, represented here by DiskStation, RackStation and FlashStation NAS models plus DX expansion units. Its DiskStation Manager software, app ecosystem and long support reputation make it the default recommendation for many homes and small businesses, balanced against premium pricing and drive-compatibility policies that must be checked per model.",
    "verdict": {
      "headline": "The safest all-round NAS ecosystem for most buyers.",
      "recommendation": "We recommend Synology when software polish, apps, backup tools and long-term support matter most, and checking the exact model's drive compatibility list before buying drives.",
      "bestFor": "Homes and small businesses wanting polished NAS software and apps.",
      "notFor": "Buyers wanting the cheapest bays per pound or unrestricted drive choice."
    },
    "strengths": [
      "DiskStation Manager software and broad app ecosystem",
      "Strong backup, sync and surveillance tools",
      "Wide model range from 1-bay to rackmount and all-flash",
      "DX expansion units for growing capacity"
    ],
    "considerations": [
      "Premium pricing versus TerraMaster, UGREEN and ORICO",
      "Drive compatibility policies vary by model; check before buying",
      "Some models limit third-party drive features"
    ],
    "compatibilityNotes": "Check each model's official drive compatibility list before buying HDDs or SSDs; use CMR drives for RAID pools. Expansion units, cache SSDs and network upgrades are model-specific, so verify slots and ports in the product profile. RAID is not backup: use Hyper Backup or equivalent to a separate target.",
    "body": [
      "Synology's catalogue here spans home DiskStation models, business RackStation units, all-flash FlashStation systems and DX expansion enclosures, so bay count, CPU class and network speed vary widely by model. Compare the exact profile rather than assuming brand-level features.",
      "The buying decision is usually software-led: DiskStation Manager, its backup and sync applications, and Synology's support lifecycle are the reasons to pay the premium. Where those do not matter, value brands offer more bays for the money."
    ],
    "faqs": [
      {
        "question": "Are Synology NAS models sold with drives?",
        "answer": "Most are sold diskless; populated bundles exist for some models. Confirm the exact listing and check drive compatibility before ordering drives."
      },
      {
        "question": "Can I use any hard drive in a Synology NAS?",
        "answer": "Use CMR NAS drives and check the model's official compatibility list; some models restrict features or warnings with unlisted drives."
      },
      {
        "question": "Is RAID on a Synology NAS a backup?",
        "answer": "No. RAID protects against drive failure only. Back up to a separate device or cloud target and test restores."
      }
    ],
    "sources": [
      {
        "title": "Synology official website",
        "publisher": "synology",
        "url": "https://www.synology.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "qnap": {
    "description": "QNAP is a Taiwanese manufacturer of network-attached storage, networking and surveillance products, represented here by QTS and QuTS hero NAS models, all-flash TBS systems and TR/TL expansion enclosures. The range emphasises hardware choice, expansion slots, fast networking and virtualisation, balanced against a more complex software experience than Synology's.",
    "verdict": {
      "headline": "Maximum hardware choice and expansion for technical users.",
      "recommendation": "We recommend QNAP when PCIe expansion, fast networking, virtualisation or all-flash options decide the purchase, and allowing time to learn QTS or QuTS hero.",
      "bestFor": "Technical users, creators and businesses wanting expandable NAS hardware.",
      "notFor": "Buyers wanting the simplest possible setup and app experience."
    },
    "strengths": [
      "Very wide hardware range including all-flash TBS models",
      "PCIe expansion, fast networking and virtualisation options",
      "QTS and QuTS hero (ZFS) operating-system choice",
      "TR/TL expansion enclosures for capacity growth"
    ],
    "considerations": [
      "Software is more complex than Synology DSM",
      "Model range is confusing; compare exact profiles carefully",
      "Security hygiene and updates need active management"
    ],
    "compatibilityNotes": "Check per-model drive, SSD cache and expansion-card compatibility on QNAP's official lists. QuTS hero models use ZFS and benefit from ECC memory where supported. Keep firmware updated, disable unused remote services, and back up separately from RAID.",
    "body": [
      "QNAP's catalogue here covers home and business QTS models, QuTS hero ZFS systems, all-flash TBS units and TR/TL direct-attached expansion enclosures, so two QNAP products can serve entirely different jobs.",
      "Choose QNAP for hardware flexibility: network speed, PCIe slots, Thunderbolt on some models and virtualisation headroom. Choose it knowingly, because the software rewards technical confidence."
    ],
    "faqs": [
      {
        "question": "What is the difference between QTS and QuTS hero?",
        "answer": "QTS is QNAP's mainstream NAS operating system; QuTS hero is built on ZFS with data-integrity features and higher memory expectations. Check which system each model runs in its profile."
      },
      {
        "question": "Are QNAP NAS models sold with drives?",
        "answer": "Mostly diskless, with populated options on some models. Confirm the listing and drive compatibility before ordering."
      },
      {
        "question": "Can QNAP expansion enclosures work alone?",
        "answer": "TR and TL units are direct-attached expansion for a host NAS or computer, not standalone network NAS devices. Check host compatibility in the profile."
      }
    ],
    "sources": [
      {
        "title": "QNAP official website",
        "publisher": "qnap",
        "url": "https://www.qnap.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "asustor": {
    "description": "ASUSTOR, a subsidiary of ASUS, is a Taiwanese manufacturer of network-attached storage devices represented here by home, creator and business NAS models including all-flash FS systems. The range emphasises value hardware, fast networking on newer models and ADM software with Docker support, balanced against a smaller app ecosystem than Synology and QNAP.",
    "verdict": {
      "headline": "Strong value hardware with a growing software ecosystem.",
      "recommendation": "We recommend ASUSTOR when bay count, network speed and price matter most and its ADM app catalogue covers your needs.",
      "bestFor": "Value-focused homes and creators wanting fast networking and Docker.",
      "notFor": "Buyers dependent on Synology- or QNAP-specific applications."
    },
    "strengths": [
      "Competitive hardware pricing per bay",
      "Fast networking on current models",
      "ADM software with Docker support",
      "All-flash FS models for silent fast storage"
    ],
    "considerations": [
      "Smaller app ecosystem than Synology/QNAP",
      "Model generations overlap; compare exact profiles",
      "Check drive compatibility and support lifecycle per model"
    ],
    "compatibilityNotes": "Use CMR drives for RAID pools and check ASUSTOR's compatibility guidance per model. Docker and virtualisation depend on CPU and memory, so compare exact profiles. Back up separately from RAID.",
    "body": [
      "ASUSTOR's catalogue here spans entry home models, creator-focused systems with fast networking and all-flash FS units for silent operation.",
      "The brand's appeal is hardware value from an ASUS subsidiary. The check before buying is software: confirm ADM apps, backup tools and remote-access features cover your workflow."
    ],
    "faqs": [
      {
        "question": "Is ASUSTOR part of ASUS?",
        "answer": "Yes, ASUSTOR is a subsidiary of ASUS, focused on network-attached storage."
      },
      {
        "question": "Can ASUSTOR NAS models run Docker?",
        "answer": "Many models support Docker through ADM; capability depends on CPU and memory, so check the exact product profile."
      },
      {
        "question": "Are ASUSTOR models sold with drives?",
        "answer": "Typically diskless unless a bundle is stated. Confirm the listing before ordering drives."
      }
    ],
    "sources": [
      {
        "title": "ASUSTOR official website",
        "publisher": "asustor",
        "url": "https://www.asustor.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "terramaster": {
    "description": "TerraMaster is a Chinese manufacturer of network-attached storage and direct-attached storage devices, represented here by home and business NAS models, all-flash systems and DAS enclosures. The range emphasises aggressive hardware value, fast networking and flexible operating-system choices on x86 models, balanced against TOS software polish and support depth versus Synology and QNAP.",
    "verdict": {
      "headline": "Aggressive hardware value; check the software fits your needs.",
      "recommendation": "We recommend TerraMaster when bays, CPU and network speed per pound decide the purchase, including installing an alternative OS on suitable x86 models.",
      "bestFor": "Value-focused buyers and homelab users wanting strong hardware.",
      "notFor": "Buyers wanting the most polished vendor software and support."
    },
    "strengths": [
      "Strong hardware specifications for the price",
      "Fast networking and x86 models with OS flexibility",
      "All-flash and DAS options in the same range",
      "Wide bay-count choice"
    ],
    "considerations": [
      "TOS software is less polished than DSM/QTS",
      "Support and documentation depth vary by region",
      "Verify drive compatibility and warranty route before buying"
    ],
    "compatibilityNotes": "Use CMR drives in RAID pools. On x86 models, alternative NAS operating systems may be installed where TerraMaster permits, but support then rests with you. Back up separately from RAID and keep firmware updated.",
    "body": [
      "TerraMaster's catalogue here covers entry ARM models, x86 home and business systems, all-flash units and direct-attached enclosures.",
      "Buy TerraMaster for hardware value and flexibility. The pre-purchase check is software and support: confirm TOS features, apps and regional warranty cover your needs."
    ],
    "faqs": [
      {
        "question": "Can I install another operating system on a TerraMaster NAS?",
        "answer": "Suitable x86 models are commonly used with alternative NAS systems, but support and warranty implications are yours to verify with TerraMaster first."
      },
      {
        "question": "Are TerraMaster models sold with drives?",
        "answer": "Typically diskless unless a bundle is stated. Confirm the exact listing."
      },
      {
        "question": "Is TerraMaster good for media serving?",
        "answer": "Capable x86 models handle media duties well; check CPU, transcoding and app support in the exact profile."
      }
    ],
    "sources": [
      {
        "title": "TerraMaster official website",
        "publisher": "terramaster",
        "url": "https://www.terra-master.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "ugreen": {
    "description": "UGREEN is a Chinese manufacturer of consumer electronics and network-attached storage devices, represented here by its NASync home and creator NAS range. The models emphasise modern hardware, fast networking and a clean app experience for home users, balanced against a younger NAS software ecosystem and support track record than Synology and QNAP.",
    "verdict": {
      "headline": "Modern home NAS hardware with a clean, simple experience.",
      "recommendation": "We recommend UGREEN for homes wanting current hardware and straightforward apps, while checking that its younger software ecosystem covers backup, sync and media needs.",
      "bestFor": "Homes and creators wanting modern, simple NAS hardware.",
      "notFor": "Buyers needing mature business apps, virtualisation depth or long support history."
    },
    "strengths": [
      "Modern CPUs and fast networking across the range",
      "Clean home-focused app experience",
      "All-flash and multi-bay options",
      "Strong value versus established NAS brands"
    ],
    "considerations": [
      "NAS software ecosystem is younger than Synology/QNAP",
      "Long-term support track record is still being proven",
      "Verify app, backup and remote-access features before buying"
    ],
    "compatibilityNotes": "Use CMR drives for RAID pools and check UGREEN's drive guidance per model. Confirm backup destinations, sync clients and media apps cover your devices. RAID is not backup.",
    "body": [
      "UGREEN's NASync catalogue here spans compact home models to multi-bay creator systems and all-flash units, with networking and CPU performance that outclass older entry NAS hardware.",
      "The decision is ecosystem maturity: hardware is modern and pricing is keen, so verify software features and support expectations against Synology and QNAP before committing irreplaceable data."
    ],
    "faqs": [
      {
        "question": "Is UGREEN new to NAS?",
        "answer": "UGREEN is established in consumer electronics and newer in NAS, which is why software maturity and support should be checked alongside the strong hardware."
      },
      {
        "question": "Are UGREEN NAS models sold with drives?",
        "answer": "Typically diskless unless a bundle is stated. Confirm the exact listing."
      },
      {
        "question": "Can UGREEN NAS models run Docker?",
        "answer": "Docker support depends on model and software version; check the exact product profile and UGREEN documentation."
      }
    ],
    "sources": [
      {
        "title": "UGREEN official website",
        "publisher": "ugreen",
        "url": "https://www.ugreen.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "buffalo": {
    "description": "Buffalo is a Japanese manufacturer of populated, pre-configured NAS appliances: LinkStation models for the home and TeraStation systems for SMB and enterprise use. Drives are included with RAID pre-configured and replacement drives follow Buffalo's OP-series route. The operating system is closed, with no root access, third-party apps, Docker or VM hosting, so these are simple file-storage appliances rather than app servers.",
    "verdict": {
      "headline": "Populated, pre-configured simplicity with a closed system.",
      "recommendation": "We recommend Buffalo when included drives and zero drive-selection effort matter most, and never when apps, Docker or virtualisation are required.",
      "bestFor": "Homes and offices wanting simple populated file storage.",
      "notFor": "Anyone wanting apps, Docker, VMs or drive choice."
    },
    "strengths": [
      "Populated and pre-configured: no drive shopping",
      "LinkStation home and TeraStation business ranges",
      "RAID pre-configured on multi-bay models",
      "Simple file, media and backup duties"
    ],
    "considerations": [
      "Closed OS: no root, third-party apps, Docker or VMs",
      "Replacement drives follow Buffalo OP-series route",
      "Regional range availability must be verified"
    ],
    "compatibilityNotes": "Buffalo systems are populated; do not treat them as empty enclosures. Use Buffalo OP-series replacement drives. Closed-OS limits mean media serving is direct-play and app hosting belongs on another device. Back up separately from RAID.",
    "body": [
      "Buffalo's catalogue here covers single and dual-bay LinkStation home models and TeraStation desktop and rackmount systems for business use.",
      "Buy Buffalo for appliance simplicity with drives included. The trade-off is explicit: a closed operating system with no app-server ambitions."
    ],
    "faqs": [
      {
        "question": "Do Buffalo NAS models include drives?",
        "answer": "Yes. Buffalo sells these models populated with drives pre-installed and RAID pre-configured in the capacity variants recorded in each profile."
      },
      {
        "question": "Can I run Docker or my own apps on a Buffalo NAS?",
        "answer": "No. The closed operating system provides no root access, third-party apps, Docker or VM hosting."
      },
      {
        "question": "What replacement drives should I use?",
        "answer": "Buffalo OP-series drives are the practical supported route; check the exact model guidance."
      }
    ],
    "sources": [
      {
        "title": "Buffalo Americas official website",
        "publisher": "buffalo",
        "url": "https://buffaloamericas.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "western-digital": {
    "description": "Western Digital's storage range here spans My Cloud home enclosures, CMR WD Red Plus and Red Pro NAS hard drives, and My Book desktop USB storage. Plain WD Red is SMR and must not be treated as equivalent to Red Plus or Red Pro for RAID. My Cloud enclosures are ageing, with planned software support to December 2027 for My Cloud Home models, so drive purchases and enclosure purchases need different thinking.",
    "verdict": {
      "headline": "Excellent NAS drives; ageing enclosures need caution.",
      "recommendation": "We recommend WD Red Plus and Red Pro CMR drives for RAID pools, and treating My Cloud enclosures as ageing products whose support horizon must be checked before buying.",
      "bestFor": "NAS builders choosing CMR drives, and simple desktop backup buyers.",
      "notFor": "Anyone treating plain WD Red SMR as a RAID drive, or expecting long My Cloud software support."
    },
    "strengths": [
      "WD Red Plus/Pro CMR drives built for RAID and always-on use",
      "My Book desktop USB storage for backup rotation",
      "Wide capacity choice across drive families"
    ],
    "considerations": [
      "Plain WD Red is SMR: avoid in RAID pools",
      "My Cloud enclosures are ageing with finite support horizon",
      "Enclosure software is basic versus Synology/QNAP"
    ],
    "compatibilityNotes": "Choose Red Plus or Red Pro CMR drives for NAS RAID; never mix plain SMR Red drives into parity arrays. Check My Cloud support dates before buying an enclosure. Back up separately from any single enclosure.",
    "body": [
      "Western Digital appears here in three roles: NAS hard-drive maker, My Cloud enclosure maker and My Book desktop-storage maker. The right choice differs by role.",
      "For drives, the Red Plus and Red Pro CMR families are the RAID-safe options. For enclosures, check age and support horizon first."
    ],
    "faqs": [
      {
        "question": "What is the difference between WD Red, Red Plus and Red Pro?",
        "answer": "Plain WD Red uses SMR recording on many capacities and is unsuitable for RAID rebuilds; Red Plus and Red Pro are CMR drives designed for NAS RAID use."
      },
      {
        "question": "Are My Cloud enclosures still supported?",
        "answer": "Support is finite and model-dependent, with planned software support to December 2027 for My Cloud Home models recorded in this catalogue. Check the exact model before buying."
      },
      {
        "question": "Can My Book drives be used as NAS backup?",
        "answer": "Yes, as a USB backup target where the NAS vendor supports it, rotated or kept separate from the primary array."
      }
    ],
    "sources": [
      {
        "title": "Western Digital official website",
        "publisher": "western-digital",
        "url": "https://www.westerndigital.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "seagate": {
    "description": "Seagate's range here covers IronWolf CMR NAS hard drives and IronWolf SATA and NVMe SSDs for NAS cache, tiered and all-flash roles. No current Seagate NAS enclosure is included in this batch; drive compatibility remains subject to each NAS vendor's list. IronWolf Pro models add enterprise-class workload ratings for heavier arrays.",
    "verdict": {
      "headline": "NAS drives and SSDs for other vendors' enclosures.",
      "recommendation": "We recommend IronWolf CMR drives for RAID pools and IronWolf SSDs for cache or all-flash tiers, always checking the NAS vendor's compatibility list for the exact model and capacity.",
      "bestFor": "NAS builders choosing drives, cache SSDs and all-flash pools.",
      "notFor": "Anyone looking for a Seagate NAS enclosure in this catalogue."
    },
    "strengths": [
      "IronWolf CMR HDDs designed for RAID and always-on use",
      "IronWolf Pro enterprise-class workload ratings",
      "SATA and NVMe SSDs for cache and all-flash roles"
    ],
    "considerations": [
      "Compatibility is decided by each NAS vendor's list",
      "Capacity variants differ in recording technology on some families; verify CMR",
      "No Seagate NAS enclosure is included here"
    ],
    "compatibilityNotes": "Verify CMR recording technology and NAS-vendor compatibility for the exact capacity before buying. Match drive class to workload: IronWolf for home and small business, IronWolf Pro for heavier arrays. SSD cache roles depend on NAS vendor support.",
    "body": [
      "Seagate appears here purely as a drive maker: IronWolf hard drives for capacity pools and IronWolf SSDs for cache, tiering and all-flash systems.",
      "The pre-purchase check is always the NAS vendor's compatibility list for your exact enclosure, model and capacity."
    ],
    "faqs": [
      {
        "question": "Are IronWolf drives CMR?",
        "answer": "IronWolf and IronWolf Pro NAS hard drives are CMR families; still verify the exact capacity and your NAS vendor's compatibility list before buying."
      },
      {
        "question": "What is IronWolf Pro for?",
        "answer": "Heavier workloads and larger arrays, with enterprise-class ratings above standard IronWolf models."
      },
      {
        "question": "Does Seagate sell a NAS enclosure here?",
        "answer": "No current Seagate NAS enclosure is included in this catalogue; Seagate entries are drives and SSDs."
      }
    ],
    "sources": [
      {
        "title": "Seagate official website",
        "publisher": "seagate",
        "url": "https://www.seagate.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "netgear": {
    "description": "NETGEAR is a networking manufacturer represented here by multi-gigabit and 10GbE switches for NAS networking only. NETGEAR has no current NAS in this catalogue: ReadyNAS and ReadyDATA storage is officially end-of-life, so its role is the switch that lets NAS devices and workstations use their fast network ports.",
    "verdict": {
      "headline": "The switch that unlocks your NAS network speed.",
      "recommendation": "We recommend NETGEAR multi-gigabit and 10GbE switches when NAS and workstation ports outrun a Gigabit switch, checking port speeds, PoE needs and management features per model.",
      "bestFor": "Homes and offices upgrading NAS networking beyond Gigabit.",
      "notFor": "Anyone looking for a current NETGEAR NAS appliance."
    },
    "strengths": [
      "Multi-gigabit and 10GbE switch range for storage networking",
      "Models for home desks through to rack installations",
      "PoE options on suitable models for access points and cameras"
    ],
    "considerations": [
      "No current NETGEAR NAS: ReadyNAS is end-of-life",
      "10GbE over copper needs suitable cabling and adapters",
      "Managed features vary widely by model"
    ],
    "compatibilityNotes": "Match switch port speeds to NAS and workstation adapters, and check cabling category for 10GbE copper runs. PoE budgets matter where access points or cameras share the switch. A faster switch cannot speed up a Gigabit NAS port.",
    "body": [
      "NETGEAR's catalogue here is switches only, from compact multi-gigabit desktop models to 10GbE rack units for storage networks.",
      "Buy the switch after checking the slowest link: NAS port, workstation adapter and cabling must all support the speed you expect."
    ],
    "faqs": [
      {
        "question": "Does NETGEAR still sell NAS devices?",
        "answer": "ReadyNAS and ReadyDATA storage is officially end-of-life; NETGEAR entries here are networking switches for use with other vendors' NAS devices."
      },
      {
        "question": "Do I need a 10GbE switch for a 2.5GbE NAS?",
        "answer": "A multi-gigabit switch with 2.5GbE ports is enough for 2.5GbE devices; 10GbE switches matter when NAS or workstations have 10GbE ports."
      },
      {
        "question": "What cabling does 10GbE need?",
        "answer": "Copper 10GbE needs suitable category cabling over the run length, or SFP+ fibre/DAC where the switch supports it. Check the exact model."
      }
    ],
    "sources": [
      {
        "title": "NETGEAR official website",
        "publisher": "netgear",
        "url": "https://www.netgear.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "truenas": {
    "description": "TrueNAS (iXsystems) builds OpenZFS home-server and NAS appliances, represented here by the Mini X, Mini X+ and Mini R with ECC memory, hot-swap SATA bays, Docker apps and KVM virtual machines. Cache is SATA SSD L2ARC/SLOG and no NVMe bay is evidenced on the Mini range, so these suit users who value ZFS data integrity and open software over app-store polish.",
    "verdict": {
      "headline": "OpenZFS integrity in a supported appliance.",
      "recommendation": "We recommend TrueNAS Mini models when ZFS snapshots, ECC memory and open software matter most, and you are comfortable with a more technical management model.",
      "bestFor": "Technical users and small teams wanting ZFS integrity and VMs.",
      "notFor": "Buyers wanting the simplest app-store NAS experience or NVMe cache bays."
    },
    "strengths": [
      "OpenZFS with snapshots and data-integrity checks",
      "ECC memory across the Mini range",
      "Docker apps and KVM virtual machines",
      "Hot-swap SATA bays"
    ],
    "considerations": [
      "More technical management than Synology DSM",
      "No NVMe bay evidenced on Mini models; cache is SATA SSD",
      "Regional availability and support routes vary"
    ],
    "compatibilityNotes": "Plan ZFS pools carefully: vdev layout, ECC memory and snapshot policy decide data safety. Use CMR drives, size RAM for your workload, and replicate or back up snapshots to a separate system. RAID-Z is not backup.",
    "body": [
      "TrueNAS Mini appliances bring the open-source TrueNAS platform into supported hardware with ECC memory and hot-swap bays.",
      "Choose TrueNAS for ZFS integrity, snapshots and virtualisation openness. The trade-off is a more technical operating model than consumer NAS software."
    ],
    "faqs": [
      {
        "question": "What operating system do TrueNAS Mini models run?",
        "answer": "TrueNAS, the OpenZFS-based platform from iXsystems, with Docker apps and KVM virtual machines."
      },
      {
        "question": "Do TrueNAS Mini models have NVMe bays?",
        "answer": "No NVMe bay is evidenced on the Mini range in this catalogue; cache roles use SATA SSDs for L2ARC/SLOG."
      },
      {
        "question": "Is ZFS RAID-Z a backup?",
        "answer": "No. Snapshots and RAID-Z protect against some failures, but a separate replicated or backed-up copy is still required."
      }
    ],
    "sources": [
      {
        "title": "TrueNAS official website",
        "publisher": "truenas",
        "url": "https://www.truenas.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "zima": {
    "description": null,
    "verdict": {
      "headline": "Homelab flexibility with open operating-system choices.",
      "recommendation": "We recommend Zima hardware for users who want Docker, VMs and OS choice in compact form factors, and who will manage drives, RAID and backups themselves.",
      "bestFor": "Homelab users consolidating storage and self-hosted services.",
      "notFor": "Sealed-appliance buyers wanting vendor-managed simplicity."
    },
    "strengths": [
      "ZimaCube 2 expansion: SATA, NVMe, Thunderbolt and PCIe",
      "Fanless ZimaBoard models for silent services",
      "ZimaOS plus mainstream alternative OS support"
    ],
    "considerations": [
      "You manage RAID, drive choice and backups",
      "Board models need external drive mounting",
      "App support depends on your chosen OS"
    ],
    "compatibilityNotes": "Use CMR drives for RAID pools, check SSD and PCIe card compatibility, and keep backups separate from the Zima device. Network speed depends on switch and client adapters matching the board or cube ports.",
    "body": [
      "Zima's range spans the ZimaCube 2 flagship NAS, the fanless ZimaBoard 2 server board and the entry ZimaBoard SE starter platform.",
      "The common thread is openness: ZimaOS for simplicity, or mainstream server operating systems where you prefer control."
    ],
    "faqs": [
      {
        "question": "Does Zima hardware include drives?",
        "answer": "Configurations vary; check the exact listing and budget for drives and, on board models, mounting or enclosures."
      },
      {
        "question": "Can I install another operating system?",
        "answer": "Zima lists mainstream alternatives for its boards, including Linux, Proxmox, TrueNAS and Unraid on suitable models. Check the exact profile."
      },
      {
        "question": "Is ZimaOS required?",
        "answer": "No. ZimaOS is the included simple option; alternative systems are supported on the platform."
      }
    ],
    "sources": [
      {
        "title": "Zima official website",
        "publisher": "zima",
        "url": "https://www.zimaspace.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "aoostar": {
    "description": null,
    "verdict": {
      "headline": "Enthusiast 11-bay hardware for self-managed servers.",
      "recommendation": "We recommend AOOSTAR's WTR MAX for experienced homelab users who will run their own NAS OS and software RAID and who verify specification conflicts before buying memory.",
      "bestFor": "High-capacity home labs needing many drives and 10GbE.",
      "notFor": "Buyers wanting vendor NAS software or hardware RAID."
    },
    "strengths": [
      "11 drive positions: 6 SATA plus 5 NVMe",
      "Dual 10GbE SFP+ plus dual 2.5GbE",
      "USB4 and OCuLink expansion"
    ],
    "considerations": [
      "Software RAID only",
      "Official RAM ceiling conflict must be verified",
      "Enthusiast support model; check regional warranty"
    ],
    "compatibilityNotes": "Software RAID is defined by your installed OS, such as TrueNAS or Unraid. Use CMR drives, plan SFP+ transceivers or DAC cables for 10GbE, and back up separately.",
    "body": [
      "AOOSTAR is represented by a single flagship: the WTR MAX 11-bay home-server NAS in Intel and AMD versions.",
      "It is hardware for people who build their own stack. The checks are OS choice, RAID design, cooling and the official RAM-ceiling conflict recorded in the profile."
    ],
    "faqs": [
      {
        "question": "Does the WTR MAX have hardware RAID?",
        "answer": "No. AOOSTAR confirms only software RAID is supported, defined by your installed operating system."
      },
      {
        "question": "How much RAM does the WTR MAX support?",
        "answer": "AOOSTAR's specification and Q&A conflict on the Intel model; the profile records the safe confirmed figure and flags the conflict."
      },
      {
        "question": "Are drives included?",
        "answer": "Barebone and configured bundles vary; confirm the exact listing."
      }
    ],
    "sources": [
      {
        "title": "AOOSTAR official website",
        "publisher": "aoostar",
        "url": "https://aoostar.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "beelink": {
    "description": null,
    "verdict": {
      "headline": "Mini PC expertise applied to compact home storage.",
      "recommendation": "We recommend Beelink ME models where compact size matters and you will install your own NAS software, checking CPU-board configuration and regional pre-order status before ordering.",
      "bestFor": "Compact all-flash and hybrid home storage.",
      "notFor": "Buyers wanting included NAS software or many HDD bays."
    },
    "strengths": [
      "ME mini all-flash cube with six M.2 slots",
      "ME Pro modular hybrid with board options",
      "Compact metal chassis and modern networking"
    ],
    "considerations": [
      "Ships with Windows, not a NAS OS",
      "ME Pro specification depends on CPU board",
      "Regional availability can be pre-order based"
    ],
    "compatibilityNotes": "Check SSD compatibility lists, per-slot PCIe lane limits and board-specific networking before buying drives. Install a NAS OS you can maintain and back up separately from any RAID pool.",
    "body": [
      "Beelink's ME range covers the all-flash ME mini and the modular ME Pro hybrid NAS.",
      "Both are mini-PC-first designs: compact, quiet and flexible, with NAS software left to the buyer."
    ],
    "faqs": [
      {
        "question": "Do Beelink ME models include NAS software?",
        "answer": "They ship with Windows; NAS software is bring-your-own, so plan installation and maintenance."
      },
      {
        "question": "Why does the ME Pro specification vary?",
        "answer": "CPU-board options change M.2 count, networking and memory. The profile records it as one product with board options."
      },
      {
        "question": "Is the ME Pro in stock?",
        "answer": "Some regional listings have been pre-order based. Confirm shipping status with the regional Beelink store."
      }
    ],
    "sources": [
      {
        "title": "Beelink official website",
        "publisher": "beelink",
        "url": "https://www.bee-link.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "minisforum": {
    "description": null,
    "verdict": {
      "headline": "High-performance AI NAS hardware for self-hosters.",
      "recommendation": "We recommend MINISFORUM N5 models when CPU performance, multi-gigabit networking and bay count matter, choosing Air, Pro or MAX by ECC, compute and memory needs.",
      "bestFor": "Self-hosters and small teams wanting powerful NAS hardware.",
      "notFor": "Budget-first or sealed-appliance buyers."
    },
    "strengths": [
      "N5 Air, Pro and MAX performance tiers",
      "10GbE networking across the N5 range",
      "Fanless all-flash S5-304 option",
      "MinisCloud OS with Windows/Linux options"
    ],
    "considerations": [
      "Barebone configurations need RAM, drives and OS planning",
      "MAX memory is onboard and not expandable",
      "Premium pricing at the flagship tier"
    ],
    "compatibilityNotes": "Check ECC support per model, barebone contents, and drive compatibility before ordering. Match switch ports to 10GbE networking and back up separately from RAID.",
    "body": [
      "MINISFORUM's NAS range spans the N5 Air, ECC-capable N5 Pro, flagship N5 MAX and fanless all-flash AI NAS S5-304.",
      "These are performance-first machines for apps, media, virtualisation and local AI alongside storage, rather than minimal file servers."
    ],
    "faqs": [
      {
        "question": "Which N5 model should I choose?",
        "answer": "Air for value and bays, Pro for ECC and U.2 support, MAX for maximum compute and unified memory. Compare the exact profiles."
      },
      {
        "question": "Are MINISFORUM NAS models sold barebone?",
        "answer": "Some configurations are barebone without RAM or SSD. Confirm contents before ordering."
      },
      {
        "question": "What is MinisCloud OS?",
        "answer": "MINISFORUM's NAS operating system, with Windows and Linux options on suitable models."
      }
    ],
    "sources": [
      {
        "title": "MINISFORUM official store",
        "publisher": "minisforum",
        "url": "https://store.minisforum.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "gmktec": {
    "description": null,
    "verdict": {
      "headline": "Mini PC hardware for DIY storage, without NAS software.",
      "recommendation": "We recommend GMKtec NucBox models only for users comfortable installing and managing their own NAS operating system and software RAID.",
      "bestFor": "Budget homelabs wanting dual 2.5GbE mini PCs.",
      "notFor": "Anyone expecting included NAS software or vendor RAID."
    },
    "strengths": [
      "NucBox G9 four-NVMe all-flash design",
      "Dual 2.5GbE networking on both models",
      "Compact mini PC form factors"
    ],
    "considerations": [
      "No vendor NAS OS and no vendor RAID",
      "No internal HDD bays",
      "Older CPU platform on the G11 Plus"
    ],
    "compatibilityNotes": "Redundancy and file services come from your installed OS. Check SSD slot limits, use software RAID deliberately, and keep independent backups.",
    "body": [
      "GMKtec is represented by the NucBox G9 NAS mini PC and the dual-LAN NucBox G11 Plus home-server base.",
      "We record the limits plainly: no vendor NAS operating system and no vendor RAID on these models."
    ],
    "faqs": [
      {
        "question": "Does the NucBox G9 include NAS software?",
        "answer": "No vendor NAS OS or vendor RAID is provided; install and manage your own storage software."
      },
      {
        "question": "Can the G11 Plus work as a NAS?",
        "answer": "Yes as a home-server base with NVMe storage or external DAS, with software you install yourself."
      },
      {
        "question": "Are drives included?",
        "answer": "Configurations vary by listing; confirm RAM, SSD and OS contents before ordering."
      }
    ],
    "sources": [
      {
        "title": "GMKtec official website",
        "publisher": "gmktec",
        "url": "https://www.gmktec.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "owc": {
    "description": null,
    "verdict": {
      "headline": "Professional direct-attached RAID and docking storage.",
      "recommendation": "We recommend OWC enclosures for workstation storage where Thunderbolt or USB performance, SoftRAID levels and build quality matter, and a NAS where network sharing is required.",
      "bestFor": "Creators and professionals with single-workstation storage workflows.",
      "notFor": "Multi-user network sharing or home NAS app duties."
    },
    "strengths": [
      "ThunderBay, ThunderBlade and Express RAID families",
      "SoftRAID parity levels and health monitoring",
      "Docks and drive docks for ingest workflows"
    ],
    "considerations": [
      "Direct-attached only: no NAS file services",
      "RAID usually depends on SoftRAID software and edition",
      "Professional pricing class"
    ],
    "compatibilityNotes": "Check host interface first: Thunderbolt models need Thunderbolt hosts. Verify SoftRAID edition RAID levels, use CMR drives for HDD arrays, and back up separately from the array.",
    "body": [
      "OWC's catalogue here spans ThunderBay HDD arrays, ThunderBlade NVMe shuttles, Express DIY NVMe enclosures, Mercury Elite Pro USB arrays, storage docks and open drive docks.",
      "The unifying theme is workstation storage: fast, direct-attached and managed through SoftRAID, with the Mercury Elite Pro Dual as the hardware-RAID exception."
    ],
    "faqs": [
      {
        "question": "Is OWC storage a NAS?",
        "answer": "No. These are direct-attached enclosures and docks for one host at a time, with no Ethernet file services."
      },
      {
        "question": "What is SoftRAID?",
        "answer": "OWC's software RAID application providing parity levels and drive health monitoring; available levels depend on edition."
      },
      {
        "question": "Are OWC enclosures sold with drives?",
        "answer": "Both configured and enclosure-only options exist on many models. Confirm the exact listing."
      }
    ],
    "sources": [
      {
        "title": "OWC official website",
        "publisher": "owc",
        "url": "https://www.owc.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "lacie": {
    "description": null,
    "verdict": {
      "headline": "Populated creative-professional storage, drives included.",
      "recommendation": "We recommend LaCie when included enterprise-class drives, hardware RAID and design-led enclosures suit a creative desk, confirming current stock on Seagate's regional pages first.",
      "bestFor": "Photographers, editors and DITs wanting populated RAID storage.",
      "notFor": "Empty-enclosure buyers, network sharing or budget-led purchases."
    },
    "strengths": [
      "Populated IronWolf Pro and enterprise-class drives",
      "Hardware RAID with LaCie RAID Manager",
      "Thunderbolt 5 flagship 8big Pro5",
      "Card-reader dock models for ingest workflows"
    ],
    "considerations": [
      "No empty enclosures or Ethernet models",
      "Some models showed out of stock regionally when checked",
      "Premium pricing class"
    ],
    "compatibilityNotes": "Check host interface per model: Thunderbolt models need Thunderbolt hosts and the 2big RAID is USB. Switch factory RAID 0 to a redundant level where needed and back up separately.",
    "body": [
      "LaCie's catalogue here covers the 8big Pro5 array, 2big Dock and 2big RAID dual-disk models, 1big Dock variants and the d2 Professional single drive.",
      "Every model is populated, so the decision is capacity variant, interface and RAID level rather than drive selection."
    ],
    "faqs": [
      {
        "question": "Are LaCie models sold without drives?",
        "answer": "No empty-enclosure versions are included here; LaCie models are populated in capacity variants."
      },
      {
        "question": "Does LaCie make a NAS in this range?",
        "answer": "No Ethernet models are included; these are direct-attached desktop storage products."
      },
      {
        "question": "Is the 1big Dock SSD Pro still available?",
        "answer": "Seagate's regional page showed it out of stock when checked, so availability is labelled honestly in the profile."
      }
    ],
    "sources": [
      {
        "title": "LaCie creative-pro range (Seagate)",
        "publisher": "lacie",
        "url": "https://www.seagate.com/products/creative-pro/",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "sabrent": {
    "description": null,
    "verdict": {
      "headline": "Verified enclosures only, no catalogue padding.",
      "recommendation": "We recommend Sabrent's EC-T3DN for Thunderbolt hosts wanting a compact dual-NVMe enclosure with software RAID, accepting its mains adapter and USB incompatibility.",
      "bestFor": "Thunderbolt users wanting tool-free dual-NVMe storage.",
      "notFor": "USB-only hosts or bus-powered portability seekers."
    },
    "strengths": [
      "Tool-free dual-NVMe Thunderbolt enclosure",
      "Aluminium construction with health monitoring",
      "Software RAID support"
    ],
    "considerations": [
      "Thunderbolt host required; no USB operation",
      "Mains adapter required",
      "Wider Sabrent dock lines are deferred until official URLs are captured"
    ],
    "compatibilityNotes": "Confirm Thunderbolt host compatibility and software RAID plans in your operating system before buying SSDs. Keep independent backups of shuttle data.",
    "body": [
      "Sabrent is represented by a single verified model, the EC-T3DN dual-NVMe Thunderbolt enclosure.",
      "Wider Sabrent dock lines exist but are only marketplace-verified in research, so they are deferred rather than padded into the catalogue."
    ],
    "faqs": [
      {
        "question": "Why is only one Sabrent product listed?",
        "answer": "Only the EC-T3DN is verified on sabrent.com in this batch; other lines await official product URLs."
      },
      {
        "question": "Does the EC-T3DN work over USB?",
        "answer": "No. Sabrent states it works only with Thunderbolt 3 hosts and needs its power adapter."
      },
      {
        "question": "Does it have hardware RAID?",
        "answer": "No. Software RAID is supported through Sabrent RAID Assistant or operating-system tools."
      }
    ],
    "sources": [
      {
        "title": "Sabrent official website",
        "publisher": "sabrent",
        "url": "https://sabrent.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "orico": {
    "description": null,
    "verdict": {
      "headline": "Value NAS and DAS hardware across two wide families.",
      "recommendation": "We recommend ORICO where bay count and price matter most, verifying exact RAID modes, app features and regional warranty on official pages before committing irreplaceable data.",
      "bestFor": "Value-focused homes, creators and small teams.",
      "notFor": "Buyers needing mature app ecosystems or fully verified specification tables."
    },
    "strengths": [
      "MetaBox, MetaCube, MetaHome and CyberData NAS models",
      "Wide 97/98 Pro/99 series DAS enclosure range",
      "All-flash and Thunderbolt DAS options",
      "Keen pricing per bay"
    ],
    "considerations": [
      "RAID modes are image/manual-only on some DAS models",
      "NAS app ecosystems are smaller than Synology/QNAP",
      "Regional support and warranty must be verified"
    ],
    "compatibilityNotes": "Record RAID modes only from official text or manuals, use CMR drives in parity pools, and check NAS app and remote-access features for your country. Back up separately from RAID.",
    "body": [
      "ORICO's catalogue here combines six NAS models across MetaHome, MetaBox, MetaCube and CyberData families with eighteen multi-bay DAS enclosures.",
      "Value is the appeal and verification is the discipline: exact RAID modes, capacities and app features must be confirmed on official pages because some details live only in product imagery."
    ],
    "faqs": [
      {
        "question": "Are ORICO RAID modes verified?",
        "answer": "Modes are recorded only where ORICO states them in specification text; otherwise the profile says not specified rather than copying retailers."
      },
      {
        "question": "Which ORICO NAS should I choose?",
        "answer": "CS200-Pro for mirrored media with NVMe, HS500-Pro for five-bay parity value, TS models for simple bulk storage. Compare exact profiles."
      },
      {
        "question": "Are ORICO enclosures sold with drives?",
        "answer": "DAS enclosures are typically diskless and NAS models diskless unless bundled. Confirm the exact listing."
      }
    ],
    "sources": [
      {
        "title": "ORICO official website",
        "publisher": "orico",
        "url": "https://www.orico.cc",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  },
  "yottamaster": {
    "description": null,
    "verdict": {
      "headline": "Value DAS enclosures with verification caveats stated plainly.",
      "recommendation": "We recommend Yottamaster enclosures for value workstation capacity where you will confirm RAID modes and capacities in the official manual before ordering.",
      "bestFor": "Budget workstation storage and backup rotation.",
      "notFor": "Network sharing or buyers needing fully verified specification tables."
    },
    "strengths": [
      "4-bay and 5-bay Defender/Y-Focus range",
      "RAID and non-RAID variants",
      "USB-C daisy-chain models"
    ],
    "considerations": [
      "Official copy contains internal errors on some models",
      "Direct-attached only: no NAS services",
      "Capacities and RAID modes need manual verification"
    ],
    "compatibilityNotes": "Confirm exact RAID modes and per-bay capacities in Yottamaster's official manual, use matched CMR drives, and keep independent backups. Unverified fields stay blank in these profiles.",
    "body": [
      "Yottamaster's catalogue here covers nine Defender and Y-Focus enclosures: 4-bay and 5-bay, USB 3.0 and USB-C, RAID and non-RAID variants.",
      "Pricing is keen and the hardware concept is straightforward, but official copy errors mean verification before purchase is part of the recommendation."
    ],
    "faqs": [
      {
        "question": "Why are some Yottamaster specifications blank?",
        "answer": "Official copy contains internal errors on some models, so unverified capacities and RAID modes stay blank rather than being copied from retailers."
      },
      {
        "question": "Which models have RAID?",
        "answer": "Models with R in the name are the RAID variants in this range; confirm exact modes in the official manual."
      },
      {
        "question": "Can Yottamaster enclosures be shared on a network?",
        "answer": "No. They are direct-attached storage for one host at a time."
      }
    ],
    "sources": [
      {
        "title": "Yottamaster official store",
        "publisher": "yottamaster",
        "url": "https://yottamaster.com",
        "source_type": "manufacturer-website",
        "accessed_at": "2026-12-24",
        "official": true,
        "notes": "Official manufacturer website checked 2026-12-24. Brand text describes the range included in this catalogue and makes no invented founding, headquarters or market-share claims."
      }
    ]
  }
};
