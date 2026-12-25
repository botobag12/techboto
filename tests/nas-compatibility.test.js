import test from "node:test";
import assert from "node:assert/strict";
import {
  NAS_STORAGE_PRODUCT_TYPES,
  evaluateNasStorageCompatibility,
  getNasStorageWorkflow,
  missingNasCompatibilityAnswers,
  parseDriveDescriptor,
} from "../src/lib/compatibility/nas-storage.js";
import { sanitiseDeviceSpecs } from "../src/lib/compatibility/workflows.js";
import {
  compareNasStorageProfiles,
  nasPriceIndicator,
} from "../src/lib/compare/nas-storage.js";

/** Seed-shaped NAS (spec keys/values as recorded in supabase/seed). */
const nas = {
  title: "Example NAS",
  slug: "example-nas",
  productTypeSlug: "nas-device",
  specifications: [
    { label: "Drive bays", value: "4" },
    { label: "Supported drive types", value: "3.5-inch SATA HDD, 2.5-inch SATA SSD, M.2 2280 NVMe SSD" },
    { label: "Drive interface", value: "SATA + NVMe" },
    { label: "Max raw capacity", value: "96 TB" },
    { label: "Supported RAID", value: "Synology Hybrid RAID, Basic, JBOD, RAID 0, RAID 1, RAID 5, RAID 6, RAID 10" },
    { label: "Network ports", value: "2 x 2.5GbE RJ-45" },
    { label: "Max network speed", value: "2.5 GbE" },
    { label: "PCIe slots", value: "1" },
    { label: "CPU model", value: "Intel Celeron N5095" },
    { label: "USB ports", value: "2 x USB-A 3.2 Gen 1 (5 Gbps)" },
  ],
};

const nasAnswers = {
  drive_interface: "SATA",
  drive_form_factor: "3.5-inch HDD",
  drive_count: 4,
  capacity_needed_tb: 64,
  raid_mode: "RAID 5",
  raid_requirement: "Required",
  network_speed_gbps: 2.5,
  network_requirement: "Required",
};

const feature = (result, key) => result.featureResults.find((f) => f.featureKey === key);

test("all NAS types have a workflow with only relevant fields", () => {
  assert.deepEqual(NAS_STORAGE_PRODUCT_TYPES, [
    "nas-device", "nas-hard-drive", "internal-hdd", "sata-ssd", "nvme-ssd",
    "storage-expansion-unit", "home-server", "network-card",
    "backup-system", "external-hdd",
  ]);
  for (const type of NAS_STORAGE_PRODUCT_TYPES) {
    const workflow = getNasStorageWorkflow(type);
    assert.equal(workflow.categorySlug, "nas-storage", type);
    assert.equal(workflow.productTypeSlug, type, type);
    assert.ok(workflow.fields.length >= 3, type);
  }
  const keys = (type) => getNasStorageWorkflow(type).fields.map((f) => f.key);
  // A network card is never asked about RAID/capacity/transcoding.
  for (const irrelevant of ["raid_mode", "capacity_needed_tb", "transcoding_requirement", "drive_count"]) {
    assert.ok(!keys("network-card").includes(irrelevant), irrelevant);
  }
  // An external HDD is never asked about Docker/VM/ECC/surveillance.
  for (const irrelevant of ["docker_requirement", "vm_requirement", "ecc_requirement", "surveillance_requirement"]) {
    assert.ok(!keys("external-hdd").includes(irrelevant), irrelevant);
  }
  // Drives are asked about bay fit/workload, not network/RAID modes.
  assert.ok(keys("nas-hard-drive").includes("intended_use"));
  assert.ok(!keys("nas-hard-drive").includes("network_speed_gbps"));
  assert.ok(keys("nvme-ssd").includes("host_pcie_generation"));
  assert.ok(keys("nas-device").includes("transcoding_requirement"));
  assert.ok(keys("home-server").includes("vm_requirement"));
  assert.ok(keys("storage-expansion-unit").includes("host_connection"));
});

test("workflow answers survive the existing sanitiser unchanged", () => {
  for (const type of NAS_STORAGE_PRODUCT_TYPES) {
    const workflow = getNasStorageWorkflow(type);
    const answers = {};
    for (const field of workflow.fields) {
      if (field.type === "select") answers[field.key] = field.options[0];
      else if (field.type === "number") answers[field.key] = field.min ?? 1;
      else if (field.type === "boolean") answers[field.key] = true;
      else if (field.type === "multiselect") answers[field.key] = [field.options[0]];
    }
    assert.deepEqual(sanitiseDeviceSpecs(answers, workflow), answers, type);
  }
});

test("seed-shaped NAS with matching drives/RAID/network is compatible", () => {
  const result = evaluateNasStorageCompatibility(nas, nasAnswers);
  assert.equal(result.overallStatus, "compatible", JSON.stringify(result.featureResults));
  assert.equal(result.fitScore, 100);
  assert.ok(result.answersUsed.some((a) => a.key === "raid_mode" && a.value === "RAID 5"));
  assert.equal(result.answersUsed.length, Object.keys(nasAnswers).length);
});

test("missing mandatory answers and missing evidence stay Unknown", () => {
  assert.equal(evaluateNasStorageCompatibility(nas, {}).overallStatus, "unknown");
  const workflow = getNasStorageWorkflow("nas-device");
  assert.deepEqual(
    missingNasCompatibilityAnswers(workflow, {}).map((f) => f.key),
    ["drive_interface", "drive_form_factor", "drive_count", "capacity_needed_tb"],
  );
  // No capacity recorded: mandatory capacity check cannot pass.
  const bare = { ...nas, specifications: nas.specifications.filter((s) => !/capacity/i.test(s.label)) };
  const result = evaluateNasStorageCompatibility(bare, nasAnswers);
  assert.equal(feature(result, "capacity").status, "unknown");
  assert.equal(result.overallStatus, "unknown");
});

test("explicit mismatches are incompatible", () => {
  // SAS drive in a SATA+NVMe NAS.
  assert.equal(evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, drive_interface: "SAS",
  }).overallStatus, "incompatible");
  // Capacity beyond the recorded maximum.
  assert.equal(evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, capacity_needed_tb: 200,
  }).overallStatus, "incompatible");
  // RAID level not recorded, marked required.
  const noRaid6 = {
    ...nas,
    specifications: nas.specifications.map((s) =>
      s.label === "Supported RAID" ? { ...s, value: "RAID 0, RAID 1, RAID 5" } : s),
  };
  assert.equal(evaluateNasStorageCompatibility(noRaid6, {
    ...nasAnswers, raid_mode: "RAID 6",
  }).overallStatus, "incompatible");
  // RAID 6 with only two drives is impossible on any product.
  assert.equal(feature(evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, raid_mode: "RAID 6", drive_count: 2,
  }), "raid").status, "incompatible");
});

test("recorded workarounds are Conditional, not passes or failures", () => {
  // 10 GbE wanted, 2.5 GbE built in, but a PCIe slot is recorded.
  const faster = evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, network_speed_gbps: 10,
  });
  assert.equal(feature(faster, "network_speed").status, "conditional");
  assert.equal(faster.overallStatus, "conditional");
  // Same need with no expansion slot recorded: incompatible.
  const noSlot = {
    ...nas,
    specifications: nas.specifications.map((s) =>
      s.label === "PCIe slots" ? { ...s, value: "0" } : s),
  };
  assert.equal(evaluateNasStorageCompatibility(noSlot, {
    ...nasAnswers, network_speed_gbps: 10,
  }).overallStatus, "incompatible");
  // Vendor hybrid RAID instead of the exact level asked for.
  const hybridOnly = {
    ...nas,
    specifications: nas.specifications.map((s) =>
      s.label === "Supported RAID" ? { ...s, value: "Synology Hybrid RAID, Basic, JBOD" } : s),
  };
  assert.equal(feature(evaluateNasStorageCompatibility(hybridOnly, nasAnswers), "raid").status, "conditional");
  // 2.5-inch HDD where only 3.5-inch HDD / 2.5-inch SSD are listed.
  assert.equal(feature(evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, drive_form_factor: "2.5-inch HDD",
  }), "drive_fit").status, "conditional");
  // More drives than bays, with an expansion path recorded.
  assert.equal(feature(evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, drive_count: 8,
  }), "drive_bays").status, "conditional");
});

test("USB speed is never counted as network speed", () => {
  const usbOnly = {
    ...nas,
    specifications: nas.specifications.filter((s) => !/network/i.test(s.label)),
  };
  const result = evaluateNasStorageCompatibility(usbOnly, {
    ...nasAnswers, network_speed_gbps: 10,
  });
  assert.equal(feature(result, "network_speed").status, "unknown");
  assert.equal(result.overallStatus, "unknown");
});

test("transcoding/Docker/VM/ECC/surveillance need recorded evidence", () => {
  // CPU model alone proves nothing: Preferred -> Conditional overall,
  // Required -> Unknown overall.
  const preferred = evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, transcoding_requirement: "Preferred",
  });
  assert.equal(feature(preferred, "transcoding").status, "unknown");
  assert.equal(feature(preferred, "transcoding").isMandatory, false);
  assert.equal(preferred.overallStatus, "conditional");

  const required = evaluateNasStorageCompatibility(nas, {
    ...nasAnswers, transcoding_requirement: "Required",
  });
  assert.equal(required.overallStatus, "unknown");

  const evidenced = {
    ...nas,
    specifications: [
      ...nas.specifications,
      { label: "Transcoding", value: "Hardware transcoding up to 4K" },
      { label: "Containers", value: "Docker support" },
      { label: "Virtualisation", value: "Virtual machines supported" },
      { label: "Memory", value: "16 GB ECC DDR4" },
      { label: "Surveillance", value: "Surveillance Station, 2 camera licences included" },
      { label: "Filesystem", value: "Btrfs, ext4" },
    ],
  };
  const full = evaluateNasStorageCompatibility(evidenced, {
    ...nasAnswers,
    transcoding_requirement: "Required",
    docker_requirement: "Required",
    vm_requirement: "Required",
    ecc_requirement: "Required",
    surveillance_requirement: "Required",
    filesystem: "Btrfs",
    filesystem_requirement: "Required",
    expansion_requirement: "Required",
  });
  assert.equal(full.overallStatus, "compatible", JSON.stringify(full.featureResults));

  const denied = {
    ...nas,
    compatibilityNotes: "No hardware transcoding. Docker not supported. ECC not supported.",
  };
  assert.equal(evaluateNasStorageCompatibility(denied, {
    ...nasAnswers, transcoding_requirement: "Required",
  }).overallStatus, "incompatible");
  // Filesystem list without the wanted filesystem is an explicit mismatch.
  assert.equal(feature(evaluateNasStorageCompatibility(evidenced, {
    ...nasAnswers, filesystem: "ZFS / OpenZFS", filesystem_requirement: "Required",
  }), "filesystem").status, "incompatible");
});

test("legacy nas-storage answer keys still evaluate and are reported used", () => {
  const result = evaluateNasStorageCompatibility(nas, {
    supported_drive_types: "3.5-inch SATA HDD",
    max_raw_capacity_tb: 64,
    supported_raid: "RAID 5",
    max_network_speed_gbps: 2.5,
    drive_count: 4,
  });
  assert.equal(feature(result, "drive_fit").status, "compatible");
  assert.equal(feature(result, "capacity").status, "compatible");
  assert.ok(result.answersUsed.some((a) => a.key === "supported_drive_types"));
  assert.deepEqual(
    missingNasCompatibilityAnswers(getNasStorageWorkflow("nas-device"), {
      supported_drive_types: "3.5-inch SATA HDD", max_raw_capacity_tb: 64, drive_count: 4,
    }),
    [],
  );
});

test("seed spec rows ({key, value}) evaluate like profile specifications", () => {
  const seedShaped = {
    title: "Seed NAS",
    slug: "seed-nas",
    productTypeSlug: "nas-device",
    specs: [
      { key: "drive_bays", value: 4 },
      { key: "supported_drive_types", value: ["3.5-inch SATA HDD", "M.2 2280 NVMe SSD"] },
      { key: "drive_interface", value: "SATA + NVMe" },
      { key: "max_raw_capacity_tb", value: 96 },
      { key: "supported_raid", value: ["RAID 0", "RAID 1", "RAID 5"] },
      { key: "max_network_speed_gbps", value: 2.5 },
      { key: "pcie_slots", value: 0 },
    ],
  };
  assert.equal(evaluateNasStorageCompatibility(seedShaped, nasAnswers).overallStatus, "compatible");
  assert.deepEqual(parseDriveDescriptor("M.2 2280 NVMe SSD"), {
    interface: "NVMe", form: "M.2 2280", kind: "SSD", raw: "M.2 2280 NVMe SSD",
  });
});

test("home server uses the same deterministic checks", () => {
  const server = { ...nas, title: "Example Server", productTypeSlug: "home-server" };
  assert.equal(evaluateNasStorageCompatibility(server, nasAnswers).overallStatus, "compatible");
  assert.equal(evaluateNasStorageCompatibility(server, {
    ...nasAnswers, vm_requirement: "Required",
  }).overallStatus, "unknown");
});

test("hard drives: bay fit, capacity and SMR/RAID workload rule", () => {
  const cmr = {
    title: "NAS Drive 8TB", slug: "nas-drive", productTypeSlug: "nas-hard-drive",
    specifications: [
      { label: "Interface", value: "SATA" },
      { label: "Form factor", value: "3.5-inch HDD" },
      { label: "Capacity", value: "8 TB" },
      { label: "Recording technology", value: "CMR, NAS-grade" },
    ],
  };
  const answers = {
    drive_interface: "SATA", drive_form_factor: "3.5-inch HDD",
    capacity_needed_tb: 8, intended_use: "NAS RAID array", workload_requirement: "Required",
  };
  assert.equal(evaluateNasStorageCompatibility(cmr, answers).overallStatus, "compatible");
  // 2.5-inch bay cannot take a 3.5-inch drive.
  assert.equal(evaluateNasStorageCompatibility(cmr, {
    ...answers, drive_form_factor: "2.5-inch HDD",
  }).overallStatus, "incompatible");
  // Explicit SMR in a RAID array is incompatible; for archive it is fine.
  const smr = {
    ...cmr,
    specifications: cmr.specifications.map((s) =>
      s.label === "Recording technology" ? { ...s, value: "SMR" } : s),
  };
  assert.equal(evaluateNasStorageCompatibility(smr, answers).overallStatus, "incompatible");
  assert.equal(evaluateNasStorageCompatibility(smr, {
    ...answers, intended_use: "Backup / archive",
  }).overallStatus, "compatible");
  // Unrecorded recording technology: Required -> Unknown, Preferred -> Conditional.
  const unrecorded = {
    ...cmr,
    specifications: cmr.specifications.filter((s) => s.label !== "Recording technology"),
  };
  assert.equal(evaluateNasStorageCompatibility(unrecorded, answers).overallStatus, "unknown");
  assert.equal(evaluateNasStorageCompatibility(unrecorded, {
    ...answers, workload_requirement: "Preferred",
  }).overallStatus, "conditional");
});

test("SSDs: interface/form fit, PCIe generation workaround, endurance", () => {
  const nvme = {
    title: "NVMe SSD 2TB", slug: "nvme-ssd", productTypeSlug: "nvme-ssd",
    specifications: [
      { label: "Interface", value: "NVMe PCIe 4.0 x4" },
      { label: "Form factor", value: "M.2 2280" },
      { label: "Capacity", value: "2 TB" },
      { label: "Endurance", value: "1200 TBW" },
    ],
  };
  const answers = {
    drive_interface: "NVMe", drive_form_factor: "M.2 2280",
    host_pcie_generation: "PCIe 4.0", capacity_needed_tb: 2,
    ssd_role: "SSD cache", ssd_role_requirement: "Required", min_endurance_tbw: 600,
  };
  assert.equal(evaluateNasStorageCompatibility(nvme, answers).overallStatus, "compatible");
  // Gen4 drive in a Gen3 slot: Conditional (works slower).
  const slower = evaluateNasStorageCompatibility(nvme, {
    ...answers, host_pcie_generation: "PCIe 3.0",
  });
  assert.equal(feature(slower, "pcie_generation").status, "conditional");
  assert.equal(slower.overallStatus, "conditional");
  // SATA slot cannot take an NVMe drive; 2280 cannot fit a 2230 slot.
  assert.equal(evaluateNasStorageCompatibility(nvme, {
    ...answers, drive_interface: "SATA",
  }).overallStatus, "incompatible");
  assert.equal(evaluateNasStorageCompatibility(nvme, {
    ...answers, drive_form_factor: "M.2 2230",
  }).overallStatus, "incompatible");
  // Endurance below the stated minimum is incompatible.
  assert.equal(evaluateNasStorageCompatibility(nvme, {
    ...answers, min_endurance_tbw: 3000,
  }).overallStatus, "incompatible");

  const sataSsd = {
    title: "SATA SSD 1TB", slug: "sata-ssd", productTypeSlug: "sata-ssd",
    specifications: [
      { label: "Interface", value: "SATA" },
      { label: "Form factor", value: "2.5-inch SSD" },
      { label: "Capacity", value: "1 TB" },
    ],
  };
  assert.equal(evaluateNasStorageCompatibility(sataSsd, {
    drive_interface: "SATA", drive_form_factor: "3.5-inch HDD", capacity_needed_tb: 1,
  }).overallStatus, "conditional"); // adapter tray workaround
});

test("expansion unit: host connection plus drive fit", () => {
  const unit = {
    title: "Expansion Unit", slug: "expansion", productTypeSlug: "storage-expansion-unit",
    specifications: [
      { label: "Host connection", value: "USB-C expansion port" },
      { label: "Drive bays", value: "5" },
      { label: "Supported drive types", value: "3.5-inch SATA HDD, 2.5-inch SATA SSD" },
      { label: "Max raw capacity", value: "100 TB" },
      { label: "Supported RAID", value: "RAID 0, RAID 1, RAID 5, RAID 6" },
    ],
  };
  const answers = {
    host_connection: "USB-C", drive_interface: "SATA",
    drive_form_factor: "3.5-inch HDD", drive_count: 5, capacity_needed_tb: 80,
  };
  assert.equal(evaluateNasStorageCompatibility(unit, answers).overallStatus, "compatible");
  assert.equal(evaluateNasStorageCompatibility(unit, {
    ...answers, host_connection: "eSATA",
  }).overallStatus, "incompatible");
});

test("network card: slot lanes, port type, speed and OS evidence", () => {
  const card = {
    title: "10GbE Card", slug: "nic", productTypeSlug: "network-card",
    specifications: [
      { label: "Interface", value: "PCIe 3.0 x4" },
      { label: "Ports", value: "1 x 10GbE RJ45" },
      { label: "Max network speed", value: "10 GbE" },
      { label: "Bracket", value: "Low-profile and full-height brackets included" },
      { label: "Operating system", value: "Windows, Linux, TrueNAS" },
    ],
  };
  const answers = {
    host_slot: "PCIe x8", network_speed_gbps: 10, network_requirement: "Required",
    port_type: "RJ45 (copper)", bracket: "Low-profile", bracket_requirement: "Required",
    operating_system: "TrueNAS", os_requirement: "Required",
  };
  assert.equal(evaluateNasStorageCompatibility(card, answers).overallStatus, "compatible");
  // x4 card in a closed x1 slot does not fit; open-ended is Conditional.
  assert.equal(evaluateNasStorageCompatibility(card, {
    ...answers, host_slot: "PCIe x1",
  }).overallStatus, "incompatible");
  const openEnded = evaluateNasStorageCompatibility(card, {
    ...answers, host_slot: "PCIe x4 (open-ended)", network_speed_gbps: 2.5,
  });
  assert.equal(feature(openEnded, "host_slot").status, "compatible"); // x4 card, x4 slot
  const x8Card = {
    ...card,
    specifications: card.specifications.map((s) =>
      s.label === "Interface" ? { ...s, value: "PCIe 3.0 x8" } : s),
  };
  assert.equal(feature(evaluateNasStorageCompatibility(x8Card, {
    ...answers, host_slot: "PCIe x4 (open-ended)",
  }), "host_slot").status, "conditional");
  // SFP+ wanted, RJ45 recorded: explicit mismatch.
  assert.equal(evaluateNasStorageCompatibility(card, {
    ...answers, port_type: "SFP+",
  }).overallStatus, "incompatible");
  // Unlisted OS in a recorded OS list is incompatible when required.
  assert.equal(evaluateNasStorageCompatibility(card, {
    ...answers, operating_system: "Synology DSM",
  }).overallStatus, "incompatible");
});

test("backup system and external HDD: connection, filesystem, encryption, power", () => {
  const external = {
    title: "Portable Drive 5TB", slug: "portable", productTypeSlug: "external-hdd",
    specifications: [
      { label: "Host connection", value: "USB-C" },
      { label: "Capacity", value: "5 TB" },
      { label: "Filesystem", value: "exFAT, NTFS" },
      { label: "Operating system", value: "Windows, macOS" },
      { label: "Encryption", value: "AES-256 hardware encryption" },
      { label: "Power", value: "Bus-powered via USB" },
    ],
  };
  const answers = {
    host_connection: "USB-C", capacity_needed_tb: 4,
    filesystem: "exFAT", filesystem_requirement: "Required",
    operating_system: "macOS", os_requirement: "Required",
    encryption_requirement: "Required", bus_powered_requirement: "Required",
  };
  assert.equal(evaluateNasStorageCompatibility(external, answers).overallStatus, "compatible");
  // Thunderbolt host accepts the USB-C drive; USB-A host needs an adapter.
  assert.equal(evaluateNasStorageCompatibility(external, {
    ...answers, host_connection: "Thunderbolt",
  }).overallStatus, "compatible");
  assert.equal(evaluateNasStorageCompatibility(external, {
    ...answers, host_connection: "USB-A",
  }).overallStatus, "conditional");
  assert.equal(evaluateNasStorageCompatibility(external, {
    ...answers, filesystem: "APFS",
  }).overallStatus, "incompatible");

  const backup = {
    title: "Backup Box", slug: "backup-box", productTypeSlug: "backup-system",
    specifications: [
      { label: "Host connection", value: "Ethernet RJ45" },
      { label: "Capacity", value: "16 TB" },
      { label: "Supported RAID", value: "RAID 1" },
    ],
  };
  assert.equal(evaluateNasStorageCompatibility(backup, {
    host_connection: "Ethernet", capacity_needed_tb: 12,
    raid_mode: "RAID 1", raid_requirement: "Required",
    encryption_requirement: "Preferred",
  }).overallStatus, "conditional"); // encryption unrecorded, only preferred
});

/* ------------------------------------------------------------------ */
/* Compare                                                             */
/* ------------------------------------------------------------------ */

const nasA = {
  ...nas, title: "NAS A", slug: "nas-a", price_position: "cheaper",
  verdict: { stance: "recommended" },
  specifications: [
    ...nas.specifications,
    { label: "Noise level", value: "20.5 dB" },
    { label: "Warranty years", value: "3" },
  ],
};
const nasB = {
  title: "NAS B", slug: "nas-b", productTypeSlug: "nas-device",
  price_position: "more_expensive", price: 999, amount: 999, currency: "USD",
  verdict: { stance: "neutral" },
  specifications: [
    { label: "Drive bays", value: "6" },
    { label: "Supported drive types", value: "3.5-inch SATA HDD" },
    { label: "Drive interface", value: "SATA" },
    { label: "Max raw capacity", value: "108 TB" },
    { label: "Supported RAID", value: "RAID 0, RAID 1, RAID 5, RAID 6, RAID 10" },
    { label: "Max network speed", value: "10 GbE" },
    { label: "Noise level", value: "22 dB" },
  ],
};

test("compare: same type only, Our pick named, missing is null", () => {
  const result = compareNasStorageProfiles([nasA, nasB]);
  assert.equal(result.comparable, true);
  assert.equal(result.typeSlug, "nas-device");
  assert.equal(result.pick.slug, "nas-a"); // verdict stance first
  assert.ok(result.pickReasons.length > 0);
  const warranty = result.rows.find((row) => row.key === "warranty_years");
  assert.equal(warranty.values[1], null); // Not specified, counts for nobody
  assert.deepEqual(warranty.leaderSlugs, []);
  // Leaders only where every product records the value.
  assert.deepEqual(result.rows.find((row) => row.key === "drive_bays").leaderSlugs, ["nas-b"]);
  assert.deepEqual(result.rows.find((row) => row.key === "noise_level_db").leaderSlugs, ["nas-a"]);
  assert.deepEqual(result.rows.find((row) => row.key === "max_network_speed_gbps").leaderSlugs, ["nas-b"]);

  assert.equal(compareNasStorageProfiles([nasA]).comparable, false);
  assert.equal(compareNasStorageProfiles([
    nasA, { ...nasB, productTypeSlug: "nas-hard-drive" },
  ]).comparable, false);
  assert.equal(compareNasStorageProfiles([
    { ...nasA, productTypeSlug: "nas-hard-drive" },
    { ...nasB, productTypeSlug: "internal-hdd" },
  ]).comparable, false);
  assert.equal(compareNasStorageProfiles([
    nasA, { ...nasB, productTypeSlug: "smart-sensor" },
  ]).comparable, false);
});

test("compare: price indicator from price_position only, exact price never leaks", () => {
  const result = compareNasStorageProfiles([nasA, nasB]);
  assert.equal(result.priceIndicators[0].label, "Lower priced than similar products");
  assert.equal(result.priceIndicators[1].label, "Higher priced than similar products");
  assert.ok(!JSON.stringify(result).includes("999"), "exact price must not appear");
  assert.equal(nasPriceIndicator({ price: 123, amount: 123 }).label, "Not specified");
  assert.equal(nasPriceIndicator({ price_position: "similar" }).hasIndicator, true);
  // Price never decides the pick: cheaper-but-weaker still loses on stance/leads.
  const cheapWeak = {
    ...nasB, slug: "nas-c", title: "NAS C", price_position: "cheaper",
    verdict: { stance: "not-recommended" },
  };
  assert.equal(compareNasStorageProfiles([nasA, cheapWeak]).pick.slug, "nas-a");
});

test("compare: deterministic pick on recorded leads when stances tie", () => {
  const a = { ...nasA, verdict: { stance: "neutral" }, price_position: null };
  const b = { ...nasB, verdict: { stance: "neutral" }, price_position: null };
  const first = compareNasStorageProfiles([a, b]);
  const second = compareNasStorageProfiles([b, a]);
  assert.equal(first.pick.slug, second.pick.slug);
  assert.ok(first.pickReasons.some((reason) => /leads on recorded|most complete/.test(reason)));
  assert.equal(first.summary.priceIndicatorsRecorded, 0);
});
