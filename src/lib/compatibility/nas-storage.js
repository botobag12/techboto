/**
 * NAS / storage compatibility rules (deterministic, per product type).
 *
 * This mirrors the smart-home checker (./smart-home.js): every answer
 * the user gives is either used in a named feature result or reported
 * as missing, a preference is not treated as a hard requirement, and
 * the result shape is the same one the compatibility UI already
 * renders ({ overallStatus, summary, recommendation, featureResults,
 * fitScore, unknownQuestions, evaluatedRuleIds, answersUsed }).
 *
 * Hard rules, unchanged from the engine (./engine.js):
 * - Missing mandatory evidence is Unknown, never Compatible.
 * - An explicit mandatory mismatch is Incompatible.
 * - A recorded workaround (a PCIe slot for a faster network card, a
 *   vendor hybrid RAID instead of the exact level asked for, a drive
 *   adapter, a PCIe generation that still works at reduced speed) is
 *   Conditional, with the limitation stated.
 * - A capability the user marks "Preferred" is checked and reported,
 *   but missing evidence for it does not force the whole result to
 *   Unknown; marking it "Required" does.
 *
 * Evidence comes only from recorded specifications: the structured
 * spec keys used by the seed catalogue (drive_bays,
 * supported_drive_types, drive_interface, max_raw_capacity_tb,
 * supported_raid, max_network_speed_gbps, network_ports, pcie_slots,
 * max_memory_gb, usb_ports, noise_level_db, cpu_model) and explicit
 * specification / setup / compatibility text on a detailed profile.
 * Summary/description prose is not used, and a CPU model alone is
 * never treated as evidence of hardware transcoding, Docker, VM,
 * ECC, filesystem or surveillance support — when those are not
 * recorded, the answer is Unknown, not a guess.
 */
import { computeFitScore, overallStatus } from "./engine.js";

export const NAS_STORAGE_RULES_VERSION = 1;

export const NAS_STORAGE_PRODUCT_TYPES = [
  "nas-device",
  "nas-hard-drive",
  "internal-hdd",
  "sata-ssd",
  "nvme-ssd",
  "storage-expansion-unit",
  "home-server",
  "network-card",
  "backup-system",
  "external-hdd",
];

const REQUIREMENT_OPTIONS = ["Not needed", "Preferred", "Required"];
const PREFERENCE_OPTIONS = ["Preferred", "Required"];

/**
 * A capability question whose answer also states how much it matters.
 * "Required" makes missing evidence Unknown overall; "Preferred"
 * reports the gap without hiding an otherwise fitting product.
 * @param {string} key Field key.
 * @param {string} label Question label.
 * @param {string} help Guidance shown under the field.
 * @returns {object} Workflow field.
 */
function requirementField(key, label, help) {
  return { key, label, type: "select", options: REQUIREMENT_OPTIONS, required: false, help };
}

/**
 * A mandatory-vs-preference companion for a value question (RAID
 * mode, network speed, filesystem…). Left blank it defaults to a
 * preference, exactly like the smart-home ecosystem question: the
 * value is still checked, but only "Required" can force Unknown.
 * @param {string} key Field key.
 * @param {string} label Question label.
 * @returns {object} Workflow field.
 */
function strengthField(key, label) {
  return {
    key,
    label,
    type: "select",
    options: PREFERENCE_OPTIONS,
    required: false,
    help: "Required makes this a hard requirement. Preferred (or blank) means we check it and report any gap, but it will not hide a product that otherwise fits.",
  };
}

const DRIVE_INTERFACE_FIELD = {
  key: "drive_interface",
  label: "Drive interface you will install",
  type: "select",
  options: ["SATA", "NVMe", "SAS"],
  required: true,
  help: "Most home NAS drives are SATA; M.2 sticks are usually NVMe. SAS drives need a SAS backplane.",
};
const DRIVE_FORM_FIELD = {
  key: "drive_form_factor",
  label: "Drive form factor you will install",
  type: "select",
  options: [
    "3.5-inch HDD",
    "2.5-inch HDD",
    "2.5-inch SSD",
    "M.2 2230",
    "M.2 2242",
    "M.2 2260",
    "M.2 2280",
    "M.2 22110",
    "U.2 / U.3",
  ],
  required: true,
  help: "The physical size of the drive. A 2.5-inch drive sometimes fits a 3.5-inch bay with an adapter — we only say so when that is recorded.",
};
const DRIVE_COUNT_FIELD = {
  key: "drive_count",
  label: "Number of drives you will install",
  type: "number",
  min: 1,
  max: 60,
  unit: "drives",
  required: true,
};
const CAPACITY_FIELD = {
  key: "capacity_needed_tb",
  label: "Storage capacity you need",
  type: "number",
  min: 0.1,
  max: 2000,
  unit: "TB",
  required: true,
  help: "Total raw capacity before RAID. For a single drive, the capacity that drive must provide.",
};
const RAID_FIELD = {
  key: "raid_mode",
  label: "RAID mode you need",
  type: "select",
  options: [
    "Single",
    "JBOD",
    "RAID 0",
    "RAID 1",
    "RAID 5",
    "RAID 6",
    "RAID 10",
    "RAID 50",
    "RAID 60",
    "Synology Hybrid RAID",
    "TRAID",
    "ZFS mirror",
    "ZFS RAIDZ1",
    "ZFS RAIDZ2",
  ],
  required: false,
  help: "Leave blank if you have no RAID requirement. Vendor hybrid modes (SHR, TRAID, RAIDZ) are reported as a conditional alternative, not silently treated as the exact level.",
};
const NETWORK_SPEED_FIELD = {
  key: "network_speed_gbps",
  label: "Network speed you need",
  type: "number",
  min: 0.1,
  max: 100,
  unit: "GbE",
  required: false,
  help: "Leave blank if network speed does not matter. A slower built-in port with a recorded PCIe/expansion slot is Conditional, because a network card can close the gap.",
};
const FILESYSTEM_FIELD = {
  key: "filesystem",
  label: "Filesystem you need",
  type: "select",
  options: ["Btrfs", "ZFS / OpenZFS", "ext4", "XFS", "NTFS", "exFAT", "APFS", "HFS+"],
  required: false,
  help: "Leave blank if the filesystem does not matter to you.",
};
const HOST_CONNECTION_FIELD = {
  key: "host_connection",
  label: "Connection your host provides",
  type: "select",
  options: ["USB-C", "USB-A", "Thunderbolt", "eSATA", "SATA", "SAS", "Ethernet"],
  required: true,
  help: "The port on your NAS/computer this will plug into.",
};
const OS_FIELD = {
  key: "operating_system",
  label: "Operating system it must work with",
  type: "select",
  options: ["Windows", "macOS", "Linux", "Synology DSM", "QNAP QTS", "TrueNAS", "Unraid", "Proxmox"],
  required: false,
  help: "Driver/software support is only claimed when it is recorded.",
};

const NAS_FIELDS = [
  DRIVE_INTERFACE_FIELD,
  DRIVE_FORM_FIELD,
  DRIVE_COUNT_FIELD,
  CAPACITY_FIELD,
  RAID_FIELD,
  strengthField("raid_requirement", "Is that RAID mode mandatory?"),
  NETWORK_SPEED_FIELD,
  strengthField("network_requirement", "Is that network speed mandatory?"),
  requirementField("transcoding_requirement", "Hardware video transcoding (e.g. Plex/Jellyfin)?",
    "Only recorded transcoding support counts — a fast-sounding CPU model is not evidence."),
  requirementField("docker_requirement", "Docker / containers?",
    "Checked against recorded container support only."),
  requirementField("vm_requirement", "Virtual machines?",
    "Checked against recorded VM/hypervisor support only."),
  FILESYSTEM_FIELD,
  strengthField("filesystem_requirement", "Is that filesystem mandatory?"),
  requirementField("ecc_requirement", "ECC memory support?",
    "Checked against recorded ECC support only; memory size alone proves nothing."),
  requirementField("surveillance_requirement", "Surveillance / camera recording?",
    "Checked against recorded surveillance/NVR support and camera licences only."),
  requirementField("expansion_requirement", "Expansion (extra bays, PCIe or M.2 slots)?",
    "Checked against recorded expansion slots/ports only."),
];

const DRIVE_WORKLOAD_FIELDS = [
  {
    key: "intended_use",
    label: "How will this drive be used?",
    type: "select",
    options: ["NAS RAID array", "Single-drive NAS / desktop", "Surveillance recording", "Backup / archive"],
    required: false,
    help: "Workload rating matters: an explicitly SMR drive is not recommended for RAID arrays.",
  },
  strengthField("workload_requirement", "Is that workload rating mandatory?"),
];

const SSD_ROLE_FIELDS = [
  {
    key: "ssd_role",
    label: "What will this SSD be used for?",
    type: "select",
    options: ["Storage pool", "SSD cache", "Boot drive"],
    required: false,
    help: "Cache use is only claimed when cache support/endurance is recorded.",
  },
  strengthField("ssd_role_requirement", "Is that role mandatory?"),
  {
    key: "min_endurance_tbw",
    label: "Minimum endurance you need",
    type: "number",
    min: 1,
    max: 100000,
    unit: "TBW",
    required: false,
    help: "Leave blank if endurance does not decide the purchase.",
  },
];

const TYPE_WORKFLOWS = {
  "nas-device": {
    title: "NAS device",
    intro: "Tell us about the drives you will install and the jobs this NAS must do, and we will check fit, capacity, RAID, network and recorded capabilities.",
    fields: NAS_FIELDS,
  },
  "home-server": {
    title: "Home server",
    intro: "Tell us about the drives you will install and the jobs this server must do, and we will check fit, capacity, RAID, network and recorded capabilities.",
    fields: NAS_FIELDS,
  },
  "nas-hard-drive": {
    title: "NAS hard drive",
    intro: "Tell us about the bay this drive must fit and how it will be used.",
    fields: [
      { ...DRIVE_INTERFACE_FIELD, label: "Bay interface in your NAS" },
      { ...DRIVE_FORM_FIELD, label: "Bay form factor in your NAS" },
      CAPACITY_FIELD,
      ...DRIVE_WORKLOAD_FIELDS,
    ],
  },
  "internal-hdd": {
    title: "Internal hard drive",
    intro: "Tell us about the bay this drive must fit and how it will be used.",
    fields: [
      { ...DRIVE_INTERFACE_FIELD, label: "Bay interface in your computer/NAS" },
      { ...DRIVE_FORM_FIELD, label: "Bay form factor in your computer/NAS" },
      CAPACITY_FIELD,
      ...DRIVE_WORKLOAD_FIELDS,
    ],
  },
  "sata-ssd": {
    title: "SATA SSD",
    intro: "Tell us about the bay/slot this SSD must fit and the job it will do.",
    fields: [
      { ...DRIVE_INTERFACE_FIELD, label: "Bay/slot interface", options: ["SATA", "NVMe", "SAS"] },
      { ...DRIVE_FORM_FIELD, label: "Bay/slot form factor" },
      CAPACITY_FIELD,
      ...SSD_ROLE_FIELDS,
    ],
  },
  "nvme-ssd": {
    title: "NVMe SSD",
    intro: "Tell us about the slot this SSD must fit and the job it will do.",
    fields: [
      { ...DRIVE_INTERFACE_FIELD, label: "Slot interface", options: ["NVMe", "SATA", "SAS"] },
      { ...DRIVE_FORM_FIELD, label: "Slot form factor" },
      {
        key: "host_pcie_generation",
        label: "PCIe generation of your slot",
        type: "select",
        options: ["PCIe 3.0", "PCIe 4.0", "PCIe 5.0"],
        required: false,
        help: "A drive from another generation usually still works at the slower speed — that is Conditional, not a failure.",
      },
      CAPACITY_FIELD,
      ...SSD_ROLE_FIELDS,
    ],
  },
  "storage-expansion-unit": {
    title: "Storage expansion unit",
    intro: "Tell us how this expansion unit connects to your host and which drives it must hold.",
    fields: [
      HOST_CONNECTION_FIELD,
      DRIVE_INTERFACE_FIELD,
      DRIVE_FORM_FIELD,
      DRIVE_COUNT_FIELD,
      CAPACITY_FIELD,
      RAID_FIELD,
      strengthField("raid_requirement", "Is that RAID mode mandatory?"),
    ],
  },
  "network-card": {
    title: "Network card",
    intro: "Tell us about the slot, port and system this card must work with.",
    fields: [
      {
        key: "host_slot",
        label: "Slot / connection available",
        type: "select",
        options: [
          "PCIe x1",
          "PCIe x4",
          "PCIe x4 (open-ended)",
          "PCIe x8",
          "PCIe x16",
          "M.2 slot",
          "USB",
          "Thunderbolt",
        ],
        required: true,
        help: "A card needs a slot with at least as many lanes as the card, unless the slot is open-ended.",
      },
      NETWORK_SPEED_FIELD,
      strengthField("network_requirement", "Is that network speed mandatory?"),
      {
        key: "port_type",
        label: "Port type you need",
        type: "select",
        options: ["RJ45 (copper)", "SFP+", "SFP28", "QSFP+", "QSFP28"],
        required: true,
      },
      {
        key: "bracket",
        label: "Bracket height you need",
        type: "select",
        options: ["Full-height", "Low-profile"],
        required: false,
      },
      strengthField("bracket_requirement", "Is that bracket mandatory?"),
      OS_FIELD,
      strengthField("os_requirement", "Is that operating system support mandatory?"),
    ],
  },
  "backup-system": {
    title: "Backup system",
    intro: "Tell us how this backup system connects and what it must store.",
    fields: [
      HOST_CONNECTION_FIELD,
      CAPACITY_FIELD,
      RAID_FIELD,
      strengthField("raid_requirement", "Is that RAID mode mandatory?"),
      FILESYSTEM_FIELD,
      strengthField("filesystem_requirement", "Is that filesystem mandatory?"),
      OS_FIELD,
      strengthField("os_requirement", "Is that operating system support mandatory?"),
      requirementField("encryption_requirement", "Hardware encryption?",
        "Checked against recorded encryption support only."),
    ],
  },
  "external-hdd": {
    title: "External hard drive",
    intro: "Tell us how this drive connects and what it must store.",
    fields: [
      HOST_CONNECTION_FIELD,
      CAPACITY_FIELD,
      FILESYSTEM_FIELD,
      strengthField("filesystem_requirement", "Is that filesystem mandatory?"),
      OS_FIELD,
      strengthField("os_requirement", "Is that operating system support mandatory?"),
      requirementField("encryption_requirement", "Hardware encryption?",
        "Checked against recorded encryption support only."),
      requirementField("bus_powered_requirement", "Bus-powered (no separate power supply)?",
        "Checked against recorded power requirements only."),
    ],
  },
};

/**
 * Workflow (questions) for one NAS/storage product type. Unknown
 * types fall back to the NAS-device questions rather than asking
 * nothing, so a new type is never silently "compatible".
 * @param {string} productTypeSlug Product type slug.
 * @returns {object} Workflow in the existing checker shape.
 */
export function getNasStorageWorkflow(productTypeSlug) {
  const type = TYPE_WORKFLOWS[productTypeSlug] ? productTypeSlug : "nas-device";
  const workflow = TYPE_WORKFLOWS[type];
  return {
    categorySlug: "nas-storage",
    productTypeSlug: type,
    title: workflow.title,
    intro: workflow.intro,
    fields: workflow.fields,
  };
}

/* ------------------------------------------------------------------ */
/* Recorded-spec extraction                                            */
/* ------------------------------------------------------------------ */

const DIRECT_SPEC_KEYS = [
  "drive_bays", "supported_drive_types", "drive_interface",
  "max_raw_capacity_tb", "capacity_tb", "supported_raid",
  "max_network_speed_gbps", "network_ports", "pcie_slots",
  "max_memory_gb", "usb_ports", "noise_level_db", "cpu_model",
  "endurance_tbw", "warranty_years",
];

function normalizeKey(label) {
  return String(label ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

/** Recorded label variants mapped to the canonical seed spec keys. */
const SPEC_KEY_ALIASES = {
  noise_level: "noise_level_db",
  max_raw_capacity: "max_raw_capacity_tb",
  maximum_raw_capacity: "max_raw_capacity_tb",
  maximum_capacity: "max_raw_capacity_tb",
  max_network_speed: "max_network_speed_gbps",
  network_speed: "max_network_speed_gbps",
  capacity: "capacity_tb",
  storage_capacity: "capacity_tb",
  drive_capacity: "capacity_tb",
  maximum_memory: "max_memory_gb",
  max_memory: "max_memory_gb",
  memory: "memory_gb",
  warranty: "warranty_years",
  endurance: "endurance_tbw",
  read_speed: "read_speed_mbps",
  sequential_read_speed: "read_speed_mbps",
  write_speed: "write_speed_mbps",
  sequential_write_speed: "write_speed_mbps",
  power_consumption: "power_consumption_w",
  ports: "network_ports",
};

/**
 * Normalise every recorded specification shape this catalogue uses
 * into one map: seed rows ({key, value, display}), detailed-profile
 * rows ({label, value}), an object map, and direct top-level fields.
 * Values keep their recorded type (number/list/string); a display
 * string is kept alongside when the seed provides one.
 * @param {object} profile Product profile / catalogue row / seed product.
 * @returns {Map<string, {key: string, label: string, value: unknown, display: string|null}>}
 *   Recorded specs keyed by normalised spec key.
 */
export function extractNasSpecs(profile = {}) {
  const specs = new Map();
  const add = (key, label, value, display = null) => {
    const rawKey = normalizeKey(key);
    const normalized = SPEC_KEY_ALIASES[rawKey] ?? rawKey;
    if (!normalized || value === undefined || value === null || value === "") return;
    if (!specs.has(normalized)) {
      specs.set(normalized, { key: normalized, label: label ?? normalized, value, display });
    }
  };
  const addRows = (rows) => {
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        add(row.key ?? row.label, row.label ?? row.key, row.value, row.display ?? null);
      }
    } else if (rows && typeof rows === "object") {
      for (const [key, value] of Object.entries(rows)) add(key, key, value);
    }
  };
  addRows(profile.specs);
  addRows(profile.specifications);
  addRows(profile.catalogueSpecs);
  addRows(profile.structuredSpecs);
  for (const key of DIRECT_SPEC_KEYS) add(key, key, profile[key]);
  return specs;
}

/**
 * Explicit recorded text: specification labels/values, setup
 * requirements and compatibility notes. Summary/description prose is
 * deliberately excluded (it can mention alternatives and marketing
 * claims that are not specifications).
 * @param {object} profile Product profile.
 * @param {Map<string, object>} [specs] Pre-extracted specs.
 * @returns {string} Lower-cased evidence text.
 */
export function nasEvidenceText(profile = {}, specs = extractNasSpecs(profile)) {
  const parts = [];
  for (const spec of specs.values()) {
    const value = Array.isArray(spec.value) ? spec.value.join(", ") : String(spec.value);
    parts.push(`${spec.label}: ${value}${spec.display ? ` (${spec.display})` : ""}`);
  }
  if (profile.compatibilityNotes) parts.push(String(profile.compatibilityNotes));
  for (const item of profile.setupRequirements ?? []) parts.push(String(item));
  return parts.join(" \n ").toLowerCase();
}

function specText(specs, keys) {
  for (const key of keys) {
    const spec = specs.get(key);
    if (spec) {
      return Array.isArray(spec.value) ? spec.value.join(", ") : String(spec.value);
    }
  }
  return null;
}

function parseNumber(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const match = value.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
    if (match) return Number(match[1]);
  }
  return null;
}

/**
 * First recorded numeric spec among the given keys, parsing strings
 * like "72 TB" / "164 TB+" when needed. Null when not recorded.
 * @param {Map<string, object>} specs Extracted specs.
 * @param {string[]} keys Candidate spec keys, in priority order.
 * @returns {number|null} Recorded number or null.
 */
export function nasNumericSpec(specs, keys) {
  for (const key of keys) {
    const spec = specs.get(key);
    if (!spec) continue;
    const parsed = parseNumber(spec.value) ?? parseNumber(spec.display);
    if (parsed !== null) return parsed;
  }
  return null;
}

function capacityTb(specs, { maxRaw = false } = {}) {
  const direct = nasNumericSpec(specs, maxRaw
    ? ["max_raw_capacity_tb", "maximum_raw_capacity", "max_capacity_tb", "maximum_capacity", "max_storage_capacity"]
    : ["capacity_tb", "storage_capacity_tb", "capacity", "storage_capacity", "drive_capacity"]);
  if (direct !== null) {
    // A bare "capacity" recorded in GB (e.g. "8000 GB") is converted
    // at the manufacturer convention of 1000 GB = 1 TB.
    const raw = specText(specs, ["capacity", "storage_capacity", "drive_capacity"]) ?? "";
    if (!maxRaw && /\bgb\b/i.test(raw) && !/\btb\b/i.test(raw)) return direct / 1000;
    return direct;
  }
  // Labelled capacity text such as "Max capacity: 96 TB".
  for (const spec of specs.values()) {
    if (!/capacity/.test(spec.key)) continue;
    const text = `${spec.value} ${spec.display ?? ""}`;
    const tb = text.match(/(\d+(?:\.\d+)?)\s*tb\b/i);
    if (tb) return Number(tb[1]);
    const gb = text.match(/(\d+(?:\.\d+)?)\s*gb\b/i);
    if (gb) return Number(gb[1]) / 1000;
  }
  return null;
}

function networkSpeedGbps(specs, text) {
  const direct = nasNumericSpec(specs, ["max_network_speed_gbps", "network_speed_gbps", "max_network_speed"]);
  if (direct !== null) return direct;
  // Only network-labelled evidence counts: USB "10 Gbps" ports must
  // never be read as a 10 GbE network port.
  const candidates = [];
  for (const spec of specs.values()) {
    if (!/(network|ethernet|lan|nic|rj45|sfp|qsfp)/.test(spec.key)) continue;
    const value = Array.isArray(spec.value) ? spec.value.join(", ") : String(spec.value);
    for (const match of value.matchAll(/(\d+(?:\.\d+)?)\s*(?:gbe|gbps|gigabit)/gi)) {
      candidates.push(Number(match[1]));
    }
    if (/\bgigabit ethernet\b/i.test(value)) candidates.push(1);
  }
  if (candidates.length) return Math.max(...candidates);
  const labelled = text.match(/(?:network|ethernet|lan)[^.\n]{0,40}?(\d+(?:\.\d+)?)\s*(?:gbe|gbps|gigabit)/);
  return labelled ? Number(labelled[1]) : null;
}

function pcieSlotCount(specs, text) {
  const direct = nasNumericSpec(specs, ["pcie_slots", "pci_e_slots", "expansion_slots"]);
  if (direct !== null) return direct;
  if (/\bpcie\b[^.\n]{0,30}\b(?:slot|expansion)\b|\bexpansion slot\b/.test(text)) return 1;
  return null;
}

function hasExpansionEvidence(specs, text) {
  const slots = pcieSlotCount(specs, text);
  if (slots !== null && slots > 0) return true;
  return /\b(?:expansion (?:unit|port|slot|bay)|dx\d{3}|rx\d{3}|m\.2 (?:slot|nvme)|nvme slot|usb-c expansion)\b/.test(text);
}

/* ------------------------------------------------------------------ */
/* Feature-result plumbing (same shape as smart-home.js)               */
/* ------------------------------------------------------------------ */

function feature(key, label, status, mandatory, explanation, detail = "") {
  return {
    featureKey: key,
    featureLabel: label,
    status,
    isMandatory: mandatory,
    weight: mandatory ? 2 : 1,
    explanation,
    detail,
    ruleId: `nas-storage-v${NAS_STORAGE_RULES_VERSION}-${key}`,
    ruleVersion: NAS_STORAGE_RULES_VERSION,
  };
}

/**
 * Whether a requirement/strength answer makes a check mandatory.
 * @param {unknown} value Answer value.
 * @returns {boolean} True only for an explicit "Required".
 */
function isRequired(value) {
  return value === "Required" || value === true;
}

function answerLabel(value) {
  if (Array.isArray(value)) return value.join(", ");
  if (value === true) return "Yes";
  if (value === false) return "No";
  return String(value);
}

/** Legacy nas-storage workflow answer keys still accepted. */
const LEGACY_ANSWER_KEYS = {
  supported_drive_types: "Drive type you own",
  max_raw_capacity_tb: "Storage capacity you need (TB)",
  supported_raid: "RAID mode you need",
  max_network_speed_gbps: "Network speed you need (GbE)",
};

function answersUsed(workflow, answers) {
  const used = workflow.fields
    .filter((field) => answers[field.key] !== undefined && answers[field.key] !== "" &&
      !(Array.isArray(answers[field.key]) && answers[field.key].length === 0))
    .map((field) => ({
      key: field.key,
      label: field.label,
      value: answerLabel(answers[field.key]),
    }));
  for (const [key, label] of Object.entries(LEGACY_ANSWER_KEYS)) {
    if (answers[key] !== undefined && answers[key] !== "" &&
        !used.some((entry) => entry.key === key)) {
      used.push({ key, label, value: answerLabel(answers[key]) });
    }
  }
  return used;
}

/**
 * Missing required answers for a usable check (same contract as the
 * smart-home missingCompatibilityAnswers helper).
 * @param {object} workflow Workflow from getNasStorageWorkflow.
 * @param {Record<string, unknown>} [answers] Answers so far.
 * @returns {Array<object>} Missing required workflow fields.
 */
export function missingNasCompatibilityAnswers(workflow, answers = {}) {
  if (!workflow?.fields) return [];
  return workflow.fields.filter((field) => {
    if (!field.required) return false;
    // Legacy answers satisfy their modern equivalents.
    if (field.key === "capacity_needed_tb" && answers.max_raw_capacity_tb !== undefined) return false;
    if ((field.key === "drive_interface" || field.key === "drive_form_factor") &&
        answers.supported_drive_types !== undefined) return false;
    const value = answers[field.key];
    return value === undefined || value === null || value === "" ||
      (Array.isArray(value) && value.length === 0);
  });
}

/* ------------------------------------------------------------------ */
/* Drive fit                                                           */
/* ------------------------------------------------------------------ */

/**
 * Parse a recorded drive description ("3.5-inch SATA HDD",
 * "M.2 2280 NVMe SSD", "2.5-inch SATA SSD") into interface, form
 * factor and kind. Unrecorded parts stay null — never guessed.
 * @param {string} value Recorded drive description.
 * @returns {{interface: string|null, form: string|null, kind: string|null, raw: string}}
 *   Parsed descriptor.
 */
export function parseDriveDescriptor(value) {
  const raw = String(value ?? "");
  const text = raw.toLowerCase();
  const iface = /\bnvme\b/.test(text) ? "NVMe"
    : /\bsas\b/.test(text) ? "SAS"
    : /\bsata\b/.test(text) ? "SATA"
    : null;
  const m2 = text.match(/m\.2\s*(2230|2242|2260|2280|22110)/);
  const form = m2 ? `M.2 ${m2[1]}`
    : /3\.5/.test(text) ? "3.5-inch"
    : /2\.5/.test(text) ? "2.5-inch"
    : /\bu\.[23]\b/.test(text) ? "U.2 / U.3"
    : /\bm\.2\b/.test(text) ? "M.2"
    : null;
  const kind = /\bhdd\b|hard drive|hard disk/.test(text) ? "HDD"
    : /\bssd\b|solid state/.test(text) ? "SSD"
    : null;
  return { interface: iface, form, kind, raw };
}

function wantedDrive(answers) {
  if (answers.supported_drive_types && !answers.drive_interface && !answers.drive_form_factor) {
    return parseDriveDescriptor(answers.supported_drive_types);
  }
  const formAnswer = String(answers.drive_form_factor ?? "");
  const parsed = parseDriveDescriptor(`${formAnswer} ${answers.drive_interface ?? ""}`);
  return {
    interface: answers.drive_interface ?? parsed.interface,
    form: parsed.form,
    kind: parsed.kind,
    raw: `${formAnswer} ${answers.drive_interface ?? ""}`.trim(),
  };
}

function supportedDriveEntries(specs) {
  const spec = specs.get("supported_drive_types") ?? specs.get("supported_drives") ??
    specs.get("drive_types") ?? specs.get("compatible_drives");
  if (!spec) return [];
  const values = Array.isArray(spec.value) ? spec.value : String(spec.value).split(/[,;]/);
  return values.map((value) => parseDriveDescriptor(value)).filter((entry) => entry.raw.trim());
}

const M2_LENGTHS = { "M.2 2230": 30, "M.2 2242": 42, "M.2 2260": 60, "M.2 2280": 80, "M.2 22110": 110 };

/**
 * Compare one wanted drive against one recorded supported entry.
 * @returns {"compatible"|"conditional"|"incompatible"|null} Match
 *   quality, or null when the entry does not record enough to judge.
 */
function driveEntryMatch(wanted, entry, adapterRecorded) {
  if (!wanted.interface || !wanted.form) return null;
  if (entry.interface && entry.interface !== wanted.interface) {
    // A SATA drive in a recorded SAS bay is a known conditional
    // path; the reverse (SAS drive, SATA bay) never works.
    if (wanted.interface === "SATA" && entry.interface === "SAS" && entry.form === wanted.form) {
      return "conditional";
    }
    return "incompatible";
  }
  if (!entry.form) return null;
  if (entry.form === wanted.form) {
    if (entry.kind && wanted.kind && entry.kind !== wanted.kind) {
      // Same bay, different drive kind than the recorded list
      // (e.g. 2.5-inch SATA HDD where only the SSD is listed):
      // physically the bay, but not the recorded support.
      return "conditional";
    }
    return entry.interface ? "compatible" : null;
  }
  if (wanted.form === "2.5-inch" && entry.form === "3.5-inch" &&
      (!entry.interface || entry.interface === wanted.interface)) {
    // 2.5-inch drive in a 3.5-inch bay needs an adapter/tray.
    return "conditional";
  }
  if (M2_LENGTHS[wanted.form] && M2_LENGTHS[entry.form]) {
    if (M2_LENGTHS[wanted.form] < M2_LENGTHS[entry.form]) return "conditional";
    return "incompatible";
  }
  if (adapterRecorded && entry.interface === wanted.interface) return "conditional";
  return "incompatible";
}

function driveFitFeature({ name, specs, text, answers, productType }) {
  const wanted = wantedDrive(answers);
  const label = "Drive interface & form factor";
  if (!wanted.interface || !wanted.form) {
    return feature("drive_fit", label, "unknown", true,
      "Tell us the drive interface and form factor so we can check bay fit — blank is Unknown, never assumed.");
  }
  const wantedText = `${wanted.form} ${wanted.interface}${wanted.kind ? ` ${wanted.kind}` : ""}`;
  const entries = supportedDriveEntries(specs);
  const adapterRecorded = /\badapter\b|\b2\.5[^.\n]{0,30}3\.5\b/.test(text);

  if (entries.length) {
    const matches = entries.map((entry) => driveEntryMatch(wanted, entry, adapterRecorded));
    const recorded = entries.map((entry) => entry.raw).join(", ");
    if (matches.includes("compatible")) {
      return feature("drive_fit", label, "compatible", true,
        `${name} records support for ${wantedText} drives.`,
        `Product: ${recorded} · You: ${wantedText}`);
    }
    if (matches.includes("conditional")) {
      return feature("drive_fit", label, "conditional", true,
        `${name} does not list ${wantedText} exactly (recorded: ${recorded}). It may work with an adapter/tray or as an unlisted drive kind — confirm with the manufacturer before buying.`,
        `Product: ${recorded} · You: ${wantedText}`);
    }
    if (matches.every((match) => match === null)) {
      return feature("drive_fit", label, "unknown", true,
        `The recorded drive support for ${name} (${recorded}) does not state enough to judge ${wantedText} fit — Unknown.`,
        `Product: ${recorded} · You: ${wantedText}`);
    }
    return feature("drive_fit", label, "incompatible", true,
      `${name} records support for ${recorded} only — a ${wantedText} drive does not fit that recorded support.`,
      `Product: ${recorded} · You: ${wantedText}`);
  }

  // No supported-drive list: fall back to the recorded interface.
  const interfaceSpec = specText(specs, ["drive_interface", "interface", "storage_interface"]);
  const interfaces = interfaceSpec
    ? ["SATA", "NVMe", "SAS"].filter((iface) => new RegExp(`\\b${iface}\\b`, "i").test(interfaceSpec))
    : [];
  if (interfaces.length && !interfaces.includes(wanted.interface)) {
    if (wanted.interface === "SATA" && interfaces.includes("SAS")) {
      return feature("drive_fit", label, "conditional", true,
        `${name} records a SAS interface; SATA drives usually work in SAS bays, but the exact bay form factor is not recorded — confirm before buying.`,
        `Product: ${interfaceSpec} · You: ${wantedText}`);
    }
    return feature("drive_fit", label, "incompatible", true,
      `${name} records a ${interfaces.join(" + ")} drive interface, not ${wanted.interface}.`,
      `Product: ${interfaceSpec} · You: ${wantedText}`);
  }
  if (interfaces.length) {
    return feature("drive_fit", label, "unknown", true,
      `${name} records a ${interfaces.join(" + ")} interface, but the bay form factor is not recorded, so ${wantedText} fit is Unknown.`,
      `Product: ${interfaceSpec} · You: ${wantedText}`);
  }
  void productType;
  return feature("drive_fit", label, "unknown", true,
    `Drive interface/form factor support is not recorded for ${name} — Unknown, never assumed.`,
    `You: ${wantedText}`);
}

/**
 * Drive-product fit: the product is the drive, the answer is the bay.
 */
function driveProductFitFeature({ name, specs, text, answers, productType }) {
  const bay = wantedDrive(answers);
  const label = "Drive interface & form factor";
  if (!bay.interface || !bay.form) {
    return feature("drive_fit", label, "unknown", true,
      "Tell us your bay interface and form factor so we can check fit — blank is Unknown, never assumed.");
  }
  const typeInterface = productType === "sata-ssd" ? "SATA"
    : productType === "nvme-ssd" ? "NVMe" : null;
  const specDescriptor = parseDriveDescriptor(
    [specText(specs, ["drive_interface", "interface"]), specText(specs, ["form_factor", "size", "drive_type", "type"])]
      .filter(Boolean).join(" "),
  );
  const textDescriptor = parseDriveDescriptor(
    (text.match(/(?:3\.5|2\.5)[- ]inch|m\.2\s*(?:2230|2242|2260|2280|22110)|\bu\.[23]\b/g) ?? []).join(" "),
  );
  const product = {
    interface: specDescriptor.interface ?? typeInterface,
    form: specDescriptor.form ?? textDescriptor.form,
    kind: productType.includes("ssd") ? "SSD" : "HDD",
  };
  const bayText = `${bay.form} ${bay.interface}`;
  if (!product.interface || !product.form) {
    return feature("drive_fit", label, "unknown", true,
      `The ${!product.interface ? "interface" : "form factor"} of ${name} is not recorded, so fit in a ${bayText} bay is Unknown.`,
      `You: ${bayText} bay`);
  }
  const productText = `${product.form} ${product.interface} ${product.kind}`;
  if (product.interface !== bay.interface) {
    if (product.interface === "SATA" && bay.interface === "SAS" && product.form === bay.form) {
      return feature("drive_fit", label, "conditional", true,
        `${name} is a SATA drive; SATA drives usually work in SAS bays, but confirm the backplane before buying.`,
        `Product: ${productText} · You: ${bayText} bay`);
    }
    return feature("drive_fit", label, "incompatible", true,
      `${name} is a ${product.interface} drive and your bay is ${bay.interface} — they do not connect.`,
      `Product: ${productText} · You: ${bayText} bay`);
  }
  if (product.form === bay.form) {
    return feature("drive_fit", label, "compatible", true,
      `${name} (${productText}) matches your ${bayText} bay.`,
      `Product: ${productText} · You: ${bayText} bay`);
  }
  if (product.form === "2.5-inch" && bay.form === "3.5-inch") {
    return feature("drive_fit", label, "conditional", true,
      `${name} is 2.5-inch and your bay is 3.5-inch — it needs a 2.5-to-3.5-inch adapter/tray.`,
      `Product: ${productText} · You: ${bayText} bay`);
  }
  if (M2_LENGTHS[product.form] && M2_LENGTHS[bay.form]) {
    if (M2_LENGTHS[product.form] < M2_LENGTHS[bay.form]) {
      return feature("drive_fit", label, "conditional", true,
        `${name} is ${product.form} and your slot is ${bay.form} — it needs the correct standoff/adapter position.`,
        `Product: ${productText} · You: ${bayText} slot`);
    }
    return feature("drive_fit", label, "incompatible", true,
      `${name} is ${product.form}, longer than your ${bay.form} slot — it does not fit.`,
      `Product: ${productText} · You: ${bayText} slot`);
  }
  return feature("drive_fit", label, "incompatible", true,
    `${name} is ${product.form} and your bay/slot is ${bay.form} — they do not fit.`,
    `Product: ${productText} · You: ${bayText} bay`);
}

/* ------------------------------------------------------------------ */
/* Capacity, bays, RAID, network                                       */
/* ------------------------------------------------------------------ */

function capacityFeature({ name, specs, answers, maxRaw }) {
  const wanted = answers.capacity_needed_tb ?? answers.max_raw_capacity_tb;
  const label = maxRaw ? "Maximum raw capacity" : "Capacity";
  if (typeof wanted !== "number" || !Number.isFinite(wanted)) {
    return feature("capacity", label, "unknown", true,
      "Tell us the capacity you need so we can check it — blank is Unknown, never assumed.");
  }
  const recorded = capacityTb(specs, { maxRaw });
  if (recorded === null) {
    return feature("capacity", label, "unknown", true,
      `${maxRaw ? "Maximum raw capacity" : "Capacity"} is not recorded for ${name}, so ${wanted} TB is Unknown.`,
      `You: ${wanted} TB`);
  }
  if (recorded >= wanted) {
    return feature("capacity", label, "compatible", true,
      `${name} records ${recorded} TB ${maxRaw ? "maximum raw capacity" : "capacity"}, covering your ${wanted} TB need${maxRaw ? " before RAID" : ""}.`,
      `Product: ${recorded} TB · You: ${wanted} TB`);
  }
  return feature("capacity", label, "incompatible", true,
    `${name} records ${recorded} TB ${maxRaw ? "maximum raw capacity" : "capacity"}, below your ${wanted} TB need.`,
    `Product: ${recorded} TB · You: ${wanted} TB`);
}

function driveCountFeature({ name, specs, text, answers }) {
  const wanted = answers.drive_count;
  if (typeof wanted !== "number" || !Number.isFinite(wanted)) {
    return feature("drive_bays", "Drive bays", "unknown", true,
      "Tell us how many drives you will install so we can check bay count.");
  }
  const bays = nasNumericSpec(specs, ["drive_bays", "bays", "bay_count", "number_of_bays"]);
  if (bays === null) {
    return feature("drive_bays", "Drive bays", "unknown", true,
      `Drive bay count is not recorded for ${name}, so ${wanted} drives is Unknown.`,
      `You: ${wanted} drives`);
  }
  if (wanted <= bays) {
    return feature("drive_bays", "Drive bays", "compatible", true,
      `${name} records ${bays} drive bays, covering your ${wanted} drives.`,
      `Product: ${bays} bays · You: ${wanted} drives`);
  }
  if (hasExpansionEvidence(specs, text)) {
    return feature("drive_bays", "Drive bays", "conditional", true,
      `${name} records ${bays} internal bays for your ${wanted} drives — the rest need a recorded expansion unit/port, which adds cost and a separate enclosure.`,
      `Product: ${bays} bays + expansion · You: ${wanted} drives`);
  }
  return feature("drive_bays", "Drive bays", "incompatible", true,
    `${name} records ${bays} drive bays, fewer than your ${wanted} drives, with no recorded expansion path.`,
    `Product: ${bays} bays · You: ${wanted} drives`);
}

const RAID_MIN_DRIVES = {
  "RAID 0": 2, "RAID 1": 2, "RAID 5": 3, "RAID 6": 4, "RAID 10": 4,
  "RAID 50": 6, "RAID 60": 8, "ZFS mirror": 2, "ZFS RAIDZ1": 3, "ZFS RAIDZ2": 4,
};

function raidTokens(value) {
  const text = String(value ?? "").toLowerCase();
  const tokens = new Set();
  for (const match of text.matchAll(/raid\s*(0|1|5|6|10|50|60)\b/g)) tokens.add(`raid${match[1]}`);
  if (/raidz1/.test(text)) tokens.add("raidz1");
  if (/raidz2/.test(text)) tokens.add("raidz2");
  if (/raidz3/.test(text)) tokens.add("raidz3");
  if (/\bmirror\b/.test(text)) tokens.add("mirror");
  if (/synology hybrid raid|\bshr\b/.test(text)) tokens.add("shr");
  if (/\btraid\+?\b/.test(text)) tokens.add("traid");
  if (/\bjbod\b/.test(text)) tokens.add("jbod");
  if (/\bsingle\b|\bbasic\b/.test(text)) tokens.add("single");
  return tokens;
}

const RAID_WANTED_TOKENS = {
  Single: "single", JBOD: "jbod", "RAID 0": "raid0", "RAID 1": "raid1",
  "RAID 5": "raid5", "RAID 6": "raid6", "RAID 10": "raid10",
  "RAID 50": "raid50", "RAID 60": "raid60",
  "Synology Hybrid RAID": "shr", TRAID: "traid",
  "ZFS mirror": "mirror", "ZFS RAIDZ1": "raidz1", "ZFS RAIDZ2": "raidz2",
};
const RAID_HYBRID_ALTERNATIVES = {
  raid1: ["mirror", "shr", "traid"],
  raid5: ["raidz1", "shr", "traid"],
  raid6: ["raidz2", "shr", "traid"],
  raid10: ["mirror", "shr", "traid"],
  mirror: ["raid1"],
  raidz1: ["raid5"],
  raidz2: ["raid6"],
};

function raidFeature({ name, specs, answers }) {
  const wanted = answers.raid_mode ?? answers.supported_raid;
  if (!wanted) return null;
  const mandatory = isRequired(answers.raid_requirement);
  const wantedToken = RAID_WANTED_TOKENS[wanted] ?? [...raidTokens(wanted)][0];
  const minDrives = RAID_MIN_DRIVES[wanted];
  if (minDrives && typeof answers.drive_count === "number" && answers.drive_count < minDrives) {
    return feature("raid", "RAID", "incompatible", mandatory,
      `${wanted} needs at least ${minDrives} drives; you plan ${answers.drive_count}. No product can run that array with that drive count.`,
      `You: ${wanted} · ${answers.drive_count} drives`);
  }
  const spec = specs.get("supported_raid") ?? specs.get("raid") ?? specs.get("raid_levels") ??
    specs.get("supported_raid_levels");
  if (!spec) {
    return feature("raid", "RAID", "unknown", mandatory,
      `Supported RAID levels are not recorded for ${name}, so ${wanted} is Unknown.`,
      `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`);
  }
  const recordedText = Array.isArray(spec.value) ? spec.value.join(", ") : String(spec.value);
  const tokens = raidTokens(recordedText);
  if (wantedToken && tokens.has(wantedToken)) {
    return feature("raid", "RAID", "compatible", mandatory,
      `${name} records ${wanted} support.`,
      `Product: ${recordedText} · You: ${wanted}`);
  }
  const alternative = (RAID_HYBRID_ALTERNATIVES[wantedToken] ?? []).find((token) => tokens.has(token));
  if (alternative) {
    return feature("raid", "RAID", "conditional", mandatory,
      `${name} does not list ${wanted} exactly; it records ${recordedText}. The vendor/ZFS equivalent can cover the same job, but it is not the exact mode you asked for — check rebuild and expansion rules before buying.`,
      `Product: ${recordedText} · You: ${wanted}`);
  }
  return feature("raid", "RAID", "incompatible", mandatory,
    `${name} records ${recordedText} — ${wanted} is not among the recorded RAID modes.`,
    `Product: ${recordedText} · You: ${wanted}`);
}

function networkFeature({ name, specs, text, answers }) {
  const wanted = answers.network_speed_gbps ?? answers.max_network_speed_gbps;
  if (typeof wanted !== "number" || !Number.isFinite(wanted)) return null;
  const mandatory = isRequired(answers.network_requirement);
  const recorded = networkSpeedGbps(specs, text);
  if (recorded === null) {
    return feature("network_speed", "Network speed", "unknown", mandatory,
      `Network speed is not recorded for ${name}, so ${wanted} GbE is Unknown. USB port speeds are not network speeds and are never counted as such.`,
      `You: ${wanted} GbE${mandatory ? " (required)" : " (preference)"}`);
  }
  if (recorded >= wanted) {
    return feature("network_speed", "Network speed", "compatible", mandatory,
      `${name} records up to ${recorded} GbE networking, covering your ${wanted} GbE need.`,
      `Product: ${recorded} GbE · You: ${wanted} GbE`);
  }
  const slots = pcieSlotCount(specs, text);
  if (slots !== null && slots > 0) {
    return feature("network_speed", "Network speed", "conditional", mandatory,
      `${name} records ${recorded} GbE built in, below your ${wanted} GbE need, but it has a recorded PCIe/expansion slot — a compatible network card can close the gap at extra cost.`,
      `Product: ${recorded} GbE + expansion slot · You: ${wanted} GbE`);
  }
  return feature("network_speed", "Network speed", "incompatible", mandatory,
    `${name} records up to ${recorded} GbE networking, below your ${wanted} GbE need, with no recorded expansion slot for a faster card.`,
    `Product: ${recorded} GbE · You: ${wanted} GbE`);
}

/* ------------------------------------------------------------------ */
/* Recorded capabilities (transcoding, Docker, VM, ECC, …)             */
/* ------------------------------------------------------------------ */

const CAPABILITIES = {
  transcoding: {
    label: "Hardware transcoding",
    positive: /hardware transcoding|transcoding support|supports? (?:hardware )?(?:video )?transcoding|plex transcoding|jellyfin transcoding|video transcoding|transcode (?:4k|1080p|streams?)/,
    negative: /no (?:hardware )?transcoding|transcoding (?:is )?not supported|does not support (?:hardware )?transcoding|without transcoding/,
    missingNote: "A CPU model alone is not transcoding evidence.",
  },
  docker: {
    label: "Docker / containers",
    positive: /\bdocker\b|container (?:support|station|manager|runtime)|\bcontainers? supported\b/,
    negative: /no docker|docker (?:is )?not supported|does not support docker|without docker/,
  },
  vm: {
    label: "Virtual machines",
    positive: /virtual machines?|\bvm support\b|hypervisor|\bkvm\b|virtualization station|virtualisation/,
    negative: /no virtual machines?|virtual machines? (?:are )?not supported|does not support virtual machines?|without virtual machines?/,
  },
  ecc: {
    label: "ECC memory",
    positive: /\becc\b/,
    negative: /no ecc|ecc (?:is )?not supported|does not support ecc|non-ecc|without ecc/,
    missingNote: "Memory size alone is not ECC evidence.",
  },
  surveillance: {
    label: "Surveillance recording",
    positive: /surveillance|\bnvr\b|camera licen[cs]es?|ip cameras?|surveillance station/,
    negative: /no surveillance|surveillance (?:is )?not supported|does not support surveillance/,
  },
  encryption: {
    label: "Hardware encryption",
    positive: /hardware encryption|aes-?256|encryption support|encrypted (?:volume|drive|backup)/,
    negative: /no (?:hardware )?encryption|encryption (?:is )?not supported|does not support encryption/,
  },
  bus_powered: {
    label: "Bus-powered",
    positive: /bus[- ]powered|usb[- ]powered|no (?:separate )?power supply (?:required|needed)|powered (?:by|via) usb/,
    negative: /power adapter required|external power supply required|mains powered|ac adapter required|separate power supply required/,
  },
};

function capabilityFeature({ name, text, answers, answerKey, capabilityKey }) {
  const answer = answers[answerKey];
  if (answer === undefined || answer === "" || answer === "Not needed" || answer === false) {
    return null;
  }
  const mandatory = isRequired(answer);
  const capability = CAPABILITIES[capabilityKey];
  const strength = mandatory ? "required" : "preference";
  if (capability.negative.test(text)) {
    return feature(capabilityKey, capability.label, "incompatible", mandatory,
      `${name} is recorded as not supporting ${capability.label.toLowerCase()}, which you marked ${strength}.`,
      `You: ${capability.label} — ${strength}`);
  }
  if (capability.positive.test(text)) {
    return feature(capabilityKey, capability.label, "compatible", mandatory,
      `${name} records ${capability.label.toLowerCase()} support.`,
      `You: ${capability.label} — ${strength}`);
  }
  return feature(capabilityKey, capability.label, "unknown", mandatory,
    `${capability.label} support is not recorded for ${name} — Unknown, never assumed.${capability.missingNote ? ` ${capability.missingNote}` : ""}`,
    `You: ${capability.label} — ${strength}`);
}

function expansionFeature({ name, specs, text, answers }) {
  const answer = answers.expansion_requirement;
  if (answer === undefined || answer === "" || answer === "Not needed" || answer === false) {
    return null;
  }
  const mandatory = isRequired(answer);
  const strength = mandatory ? "required" : "preference";
  if (/\bno expansion\b|\bnot expandable\b|\bno expansion (?:slot|port|unit)\b/.test(text)) {
    return feature("expansion", "Expansion", "incompatible", mandatory,
      `${name} is recorded with no expansion path, which you marked ${strength}.`,
      `You: Expansion — ${strength}`);
  }
  if (hasExpansionEvidence(specs, text)) {
    const slots = pcieSlotCount(specs, text);
    return feature("expansion", "Expansion", "compatible", mandatory,
      `${name} records an expansion path${slots ? ` (${slots} PCIe slot${slots === 1 ? "" : "s"})` : ""}. Confirm the exact expansion unit/card model before buying.`,
      `You: Expansion — ${strength}`);
  }
  return feature("expansion", "Expansion", "unknown", mandatory,
    `Expansion slots/ports are not recorded for ${name} — Unknown, never assumed.`,
    `You: Expansion — ${strength}`);
}

const FILESYSTEM_PATTERNS = {
  Btrfs: /\bbtrfs\b/,
  "ZFS / OpenZFS": /\bopenzfs\b|\bzfs\b/,
  ext4: /\bext4\b/,
  XFS: /\bxfs\b/,
  NTFS: /\bntfs\b/,
  exFAT: /\bexfat\b/,
  APFS: /\bapfs\b/,
  "HFS+": /\bhfs\+?\b/,
};

function filesystemFeature({ name, specs, text, answers }) {
  const wanted = answers.filesystem;
  if (!wanted) return null;
  const mandatory = isRequired(answers.filesystem_requirement);
  const pattern = FILESYSTEM_PATTERNS[wanted];
  const listSpec = [...specs.values()].find((spec) => /file_?system|format/.test(spec.key));
  if (listSpec) {
    const recorded = Array.isArray(listSpec.value) ? listSpec.value.join(", ") : String(listSpec.value);
    if (pattern && pattern.test(recorded.toLowerCase())) {
      return feature("filesystem", "Filesystem", "compatible", mandatory,
        `${name} records ${wanted} filesystem support.`,
        `Product: ${recorded} · You: ${wanted}`);
    }
    return feature("filesystem", "Filesystem", "incompatible", mandatory,
      `${name} records filesystem support for ${recorded} — ${wanted} is not among them.`,
      `Product: ${recorded} · You: ${wanted}`);
  }
  if (pattern && new RegExp(`no ${wanted.split(" ")[0].toLowerCase()}|${wanted.split(" ")[0].toLowerCase()} (?:is )?not supported`).test(text)) {
    return feature("filesystem", "Filesystem", "incompatible", mandatory,
      `${name} is recorded as not supporting ${wanted}.`,
      `You: ${wanted}`);
  }
  if (pattern && pattern.test(text)) {
    return feature("filesystem", "Filesystem", "compatible", mandatory,
      `${name} records ${wanted} in its specifications.`,
      `You: ${wanted}`);
  }
  return feature("filesystem", "Filesystem", "unknown", mandatory,
    `Filesystem support is not recorded for ${name}, so ${wanted} is Unknown.`,
    `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`);
}

const OS_PATTERNS = {
  Windows: /\bwindows\b/,
  macOS: /\bmacos\b|\bmac os\b|\bos x\b/,
  Linux: /\blinux\b/,
  "Synology DSM": /\bsynology dsm\b|\bdsm\b/,
  "QNAP QTS": /\bqnap qts\b|\bqts\b/,
  TrueNAS: /\btruenas\b/,
  Unraid: /\bunraid\b/,
  Proxmox: /\bproxmox\b/,
};

function osFeature({ name, specs, text, answers }) {
  const wanted = answers.operating_system;
  if (!wanted) return null;
  const mandatory = isRequired(answers.os_requirement);
  const pattern = OS_PATTERNS[wanted];
  const listSpec = [...specs.values()].find((spec) =>
    /operating_system|os_support|supported_os|driver|compatibility/.test(spec.key));
  if (listSpec) {
    const recorded = Array.isArray(listSpec.value) ? listSpec.value.join(", ") : String(listSpec.value);
    if (pattern && pattern.test(recorded.toLowerCase())) {
      return feature("operating_system", "Operating system", "compatible", mandatory,
        `${name} records ${wanted} support.`,
        `Product: ${recorded} · You: ${wanted}`);
    }
    return feature("operating_system", "Operating system", "incompatible", mandatory,
      `${name} records operating-system support for ${recorded} — ${wanted} is not among them.`,
      `Product: ${recorded} · You: ${wanted}`);
  }
  if (pattern && pattern.test(text)) {
    return feature("operating_system", "Operating system", "compatible", mandatory,
      `${name} records ${wanted} in its specifications/setup notes. Confirm the exact driver/software version before buying.`,
      `You: ${wanted}`);
  }
  return feature("operating_system", "Operating system", "unknown", mandatory,
    `${wanted} support is not recorded for ${name} — Unknown, never assumed.`,
    `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`);
}

const CONNECTION_PATTERNS = {
  "USB-C": /usb-c|usb type-c/,
  "USB-A": /usb-a/,
  Thunderbolt: /thunderbolt/,
  eSATA: /esata/,
  SATA: /\bsata\b/,
  SAS: /\bsas\b/,
  Ethernet: /ethernet|\blan\b|rj45/,
};

function hostConnectionFeature({ name, text, answers }) {
  const wanted = answers.host_connection;
  if (!wanted) {
    return feature("host_connection", "Host connection", "unknown", true,
      "Tell us which connection your host provides so we can check it — blank is Unknown.");
  }
  const pattern = CONNECTION_PATTERNS[wanted];
  if (pattern && pattern.test(text)) {
    return feature("host_connection", "Host connection", "compatible", true,
      `${name} records a ${wanted} connection.`,
      `You: ${wanted}`);
  }
  // Recorded workarounds, stated as limitations rather than passes.
  if (wanted === "USB-C" && /thunderbolt/.test(text)) {
    return feature("host_connection", "Host connection", "conditional", true,
      `${name} records Thunderbolt, not plain USB-C. Many Thunderbolt devices fall back to USB-C mode, but that is not recorded here — confirm before buying.`,
      `You: ${wanted}`);
  }
  if (wanted === "Thunderbolt" && /usb-c|usb type-c/.test(text)) {
    return feature("host_connection", "Host connection", "compatible", true,
      `${name} records USB-C, which a Thunderbolt host port accepts (at USB-C speed, not Thunderbolt speed).`,
      `You: ${wanted}`);
  }
  if (wanted === "USB-C" && /usb-a|usb 3|usb 2/.test(text)) {
    return feature("host_connection", "Host connection", "conditional", true,
      `${name} records USB-A/USB host ports, not USB-C — a USB-C-to-A adapter or cable is needed.`,
      `You: ${wanted}`);
  }
  if (wanted === "USB-A" && /usb-c|usb type-c/.test(text)) {
    return feature("host_connection", "Host connection", "conditional", true,
      `${name} records USB-C, not USB-A — a USB-C-to-A adapter or cable is needed, and speed may be limited by the host port.`,
      `You: ${wanted}`);
  }
  const anyConnection = Object.values(CONNECTION_PATTERNS).some((candidate) => candidate.test(text)) ||
    /\busb\b/.test(text);
  if (anyConnection) {
    return feature("host_connection", "Host connection", "incompatible", true,
      `${name} records a different host connection — ${wanted} is not among the recorded connections.`,
      `You: ${wanted}`);
  }
  return feature("host_connection", "Host connection", "unknown", true,
    `Host connection is not recorded for ${name}, so ${wanted} is Unknown.`,
    `You: ${wanted}`);
}

/* ------------------------------------------------------------------ */
/* Drive workload / SSD role / PCIe generation                         */
/* ------------------------------------------------------------------ */

function workloadFeature({ name, text, answers }) {
  const wanted = answers.intended_use;
  if (!wanted) return null;
  const mandatory = isRequired(answers.workload_requirement);
  const smr = /\bsmr\b|shingled/.test(text);
  const cmr = /\bcmr\b|conventional magnetic/.test(text);
  const nasRated = /nas[- ]grade|designed for nas|nas drive|raid[- ]ready|for nas (?:use|systems?|arrays?)/.test(text);
  const surveillanceRated = /surveillance[- ]grade|designed for surveillance|surveillance drive|for surveillance/.test(text);
  if (wanted === "NAS RAID array") {
    if (smr && !cmr) {
      return feature("workload", "Workload rating", "incompatible", mandatory,
        `${name} is recorded as SMR (shingled). SMR drives are not recommended for NAS RAID arrays — rebuilds can be extremely slow or fail.`,
        `You: ${wanted}`);
    }
    if (cmr || nasRated) {
      return feature("workload", "Workload rating", "compatible", mandatory,
        `${name} records ${cmr ? "CMR recording" : "a NAS/RAID workload rating"}, matching RAID-array use.`,
        `You: ${wanted}`);
    }
    if (surveillanceRated) {
      return feature("workload", "Workload rating", "conditional", mandatory,
        `${name} records a surveillance workload rating, not a NAS RAID rating — confirm RAID use with the manufacturer.`,
        `You: ${wanted}`);
    }
    return feature("workload", "Workload rating", "unknown", mandatory,
      `Recording technology (CMR/SMR) and NAS workload rating are not recorded for ${name}, so RAID-array use is Unknown.`,
      `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`);
  }
  if (wanted === "Surveillance recording") {
    if (surveillanceRated) {
      return feature("workload", "Workload rating", "compatible", mandatory,
        `${name} records a surveillance workload rating.`,
        `You: ${wanted}`);
    }
    if (nasRated || cmr) {
      return feature("workload", "Workload rating", "conditional", mandatory,
        `${name} records ${nasRated ? "a NAS rating" : "CMR recording"}, not a surveillance rating — it may work, but continuous camera writing is not the recorded workload.`,
        `You: ${wanted}`);
    }
    return feature("workload", "Workload rating", "unknown", mandatory,
      `Surveillance workload rating is not recorded for ${name} — Unknown.`,
      `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`);
  }
  // Single-drive / backup / archive use is not blocked by workload
  // rating in the way RAID is; SMR is acceptable there and stated.
  return feature("workload", "Workload rating", "compatible", mandatory,
    `${wanted} use is not blocked by workload rating${smr ? " — note this drive is recorded as SMR, which suits archive/backup writes but not RAID rebuilds" : ""}.`,
    `You: ${wanted}`);
}

function enduranceTbw(specs, text) {
  const direct = nasNumericSpec(specs, ["endurance_tbw", "tbw", "endurance"]);
  if (direct !== null) return direct;
  const match = text.match(/(\d+(?:\.\d+)?)\s*tbw\b/);
  return match ? Number(match[1]) : null;
}

function ssdRoleFeature({ name, specs, text, answers }) {
  const results = [];
  const wanted = answers.ssd_role;
  if (wanted) {
    const mandatory = isRequired(answers.ssd_role_requirement);
    if (wanted === "SSD cache") {
      if (/not (?:for|suitable for) cache|cache (?:is )?not supported/.test(text)) {
        results.push(feature("ssd_role", "SSD role", "incompatible", mandatory,
          `${name} is recorded as not suitable for cache use.`, `You: ${wanted}`));
      } else if (/\bcache\b/.test(text) || enduranceTbw(specs, text) !== null || /\bdwpd\b/.test(text)) {
        results.push(feature("ssd_role", "SSD role", "compatible", mandatory,
          `${name} records ${/\bcache\b/.test(text) ? "cache use" : "an endurance rating"}, matching SSD-cache use. Confirm your NAS cache rules (often mirrored pairs) before buying.`,
          `You: ${wanted}`));
      } else {
        results.push(feature("ssd_role", "SSD role", "unknown", mandatory,
          `Cache suitability/endurance is not recorded for ${name}, so SSD-cache use is Unknown.`,
          `You: ${wanted}${mandatory ? " (required)" : " (preference)"}`));
      }
    } else {
      results.push(feature("ssd_role", "SSD role", "compatible", mandatory,
        `${wanted} use follows from the interface/form-factor fit above; no recorded restriction blocks it.`,
        `You: ${wanted}`));
    }
  }
  const minTbw = answers.min_endurance_tbw;
  if (typeof minTbw === "number" && Number.isFinite(minTbw)) {
    const recorded = enduranceTbw(specs, text);
    if (recorded === null) {
      results.push(feature("endurance", "Endurance (TBW)", "unknown", true,
        `Endurance (TBW) is not recorded for ${name}, so ${minTbw} TBW is Unknown.`,
        `You: ${minTbw} TBW`));
    } else if (recorded >= minTbw) {
      results.push(feature("endurance", "Endurance (TBW)", "compatible", true,
        `${name} records ${recorded} TBW endurance, covering your ${minTbw} TBW need.`,
        `Product: ${recorded} TBW · You: ${minTbw} TBW`));
    } else {
      results.push(feature("endurance", "Endurance (TBW)", "incompatible", true,
        `${name} records ${recorded} TBW endurance, below your ${minTbw} TBW need.`,
        `Product: ${recorded} TBW · You: ${minTbw} TBW`));
    }
  }
  return results;
}

function pcieGenerationFeature({ name, text, answers }) {
  const wanted = answers.host_pcie_generation;
  if (!wanted) return null;
  const wantedGen = Number(wanted.match(/(\d)/)?.[1]);
  const productMatch = text.match(/pcie\s*(\d)(?:\.0)?|pci express\s*(\d)|gen\s*(\d)\s*(?:x\d|nvme)/);
  const productGen = productMatch
    ? Number(productMatch[1] ?? productMatch[2] ?? productMatch[3])
    : null;
  if (!productGen) {
    return feature("pcie_generation", "PCIe generation", "unknown", false,
      `PCIe generation is not recorded for ${name}, so speed in your ${wanted} slot is Unknown.`,
      `You: ${wanted}`);
  }
  if (productGen === wantedGen) {
    return feature("pcie_generation", "PCIe generation", "compatible", false,
      `${name} records PCIe ${productGen}.0, matching your slot.`,
      `Product: PCIe ${productGen}.0 · You: ${wanted}`);
  }
  return feature("pcie_generation", "PCIe generation", "conditional", false,
    `${name} records PCIe ${productGen}.0 and your slot is ${wanted} — it should work at the slower PCIe ${Math.min(productGen, wantedGen)}.0 speed, so headline drive speeds will not be reached.`,
    `Product: PCIe ${productGen}.0 · You: ${wanted}`);
}

/* ------------------------------------------------------------------ */
/* Network card                                                        */
/* ------------------------------------------------------------------ */

function networkCardFeatures({ name, specs, text, answers }) {
  const results = [];
  const slot = answers.host_slot;
  if (!slot) {
    results.push(feature("host_slot", "Host slot", "unknown", true,
      "Tell us which slot/connection you have so we can check fit — blank is Unknown."));
  } else {
    const cardLanes = (() => {
      const match = text.match(/pcie[^\n]{0,25}?x(1|4|8|16)\b|pci express[^\n]{0,25}?x(1|4|8|16)\b/);
      return match ? Number(match[1] ?? match[2]) : null;
    })();
    const cardUsb = /\busb\b/.test(text) && cardLanes === null;
    const cardThunderbolt = /thunderbolt/.test(text) && cardLanes === null;
    const slotLanes = slot.match(/PCIe x(1|4|8|16)/) ? Number(slot.match(/PCIe x(1|4|8|16)/)[1]) : null;
    if (cardLanes !== null && slotLanes !== null) {
      if (cardLanes <= slotLanes) {
        results.push(feature("host_slot", "Host slot", "compatible", true,
          `${name} records a PCIe x${cardLanes} card, which fits your ${slot} slot.`,
          `Product: PCIe x${cardLanes} · You: ${slot}`));
      } else if (/open-ended/.test(slot)) {
        results.push(feature("host_slot", "Host slot", "conditional", true,
          `${name} records a PCIe x${cardLanes} card and your slot is ${slot} — it can fit an open-ended slot but will run at x${slotLanes} bandwidth, which may cap network speed.`,
          `Product: PCIe x${cardLanes} · You: ${slot}`));
      } else {
        results.push(feature("host_slot", "Host slot", "incompatible", true,
          `${name} records a PCIe x${cardLanes} card, which does not fit a closed ${slot} slot.`,
          `Product: PCIe x${cardLanes} · You: ${slot}`));
      }
    } else if (cardUsb && slot === "USB") {
      results.push(feature("host_slot", "Host slot", "compatible", true,
        `${name} records a USB network adapter, matching your USB connection.`,
        `You: ${slot}`));
    } else if (cardThunderbolt && slot === "Thunderbolt") {
      results.push(feature("host_slot", "Host slot", "compatible", true,
        `${name} records a Thunderbolt network adapter, matching your Thunderbolt connection.`,
        `You: ${slot}`));
    } else if ((cardUsb || cardThunderbolt) && slotLanes !== null) {
      results.push(feature("host_slot", "Host slot", "conditional", true,
        `${name} is a ${cardThunderbolt ? "Thunderbolt" : "USB"} adapter, not a PCIe card — it does not use your ${slot} slot and needs a free ${cardThunderbolt ? "Thunderbolt" : "USB"} port instead.`,
        `You: ${slot}`));
    } else if (cardLanes !== null && (slot === "USB" || slot === "Thunderbolt" || slot === "M.2 slot")) {
      results.push(feature("host_slot", "Host slot", "incompatible", true,
        `${name} records a PCIe x${cardLanes} card, which does not fit a ${slot} connection.`,
        `Product: PCIe x${cardLanes} · You: ${slot}`));
    } else {
      results.push(feature("host_slot", "Host slot", "unknown", true,
        `Card interface/slot requirement is not recorded for ${name}, so fit in ${slot} is Unknown.`,
        `You: ${slot}`));
    }
  }

  const port = answers.port_type;
  if (!port) {
    results.push(feature("port_type", "Port type", "unknown", true,
      "Tell us which port type you need so we can check it — blank is Unknown."));
  } else {
    const portPatterns = {
      "RJ45 (copper)": /rj45|copper|base-t/,
      "SFP+": /sfp\+/,
      SFP28: /sfp28/,
      "QSFP+": /qsfp\+/,
      QSFP28: /qsfp28/,
    };
    if (portPatterns[port]?.test(text)) {
      results.push(feature("port_type", "Port type", "compatible", true,
        `${name} records ${port} port(s).`, `You: ${port}`));
    } else if (port === "SFP+" && /sfp28/.test(text)) {
      results.push(feature("port_type", "Port type", "conditional", true,
        `${name} records SFP28 cages; SFP+ modules usually work in them at 10 GbE, but confirm module support before buying.`,
        `You: ${port}`));
    } else if (port === "QSFP+" && /qsfp28/.test(text)) {
      results.push(feature("port_type", "Port type", "conditional", true,
        `${name} records QSFP28 cages; QSFP+ modules/cables usually work in them at reduced speed — confirm before buying.`,
        `You: ${port}`));
    } else if (port === "RJ45 (copper)" && /sfp\+|sfp28|qsfp/.test(text)) {
      results.push(feature("port_type", "Port type", "conditional", true,
        `${name} records SFP/QSFP cages, not RJ45 — copper Ethernet needs a compatible RJ45 transceiver module, which adds cost and can limit speed/distance.`,
        `You: ${port}`));
    } else if (/rj45|sfp\+|sfp28|qsfp/.test(text)) {
      results.push(feature("port_type", "Port type", "incompatible", true,
        `${name} records a different port type — ${port} is not among the recorded ports.`,
        `You: ${port}`));
    } else {
      results.push(feature("port_type", "Port type", "unknown", true,
        `Port type is not recorded for ${name}, so ${port} is Unknown.`,
        `You: ${port}`));
    }
  }

  if (answers.bracket) {
    const mandatory = isRequired(answers.bracket_requirement);
    const lowProfile = /low[- ]profile/.test(text);
    const fullHeight = /full[- ]height/.test(text);
    const wantedLow = answers.bracket === "Low-profile";
    if ((wantedLow && lowProfile) || (!wantedLow && fullHeight)) {
      results.push(feature("bracket", "Bracket", "compatible", mandatory,
        `${name} records a ${answers.bracket.toLowerCase()} bracket.`, `You: ${answers.bracket}`));
    } else if (lowProfile || fullHeight) {
      results.push(feature("bracket", "Bracket", "incompatible", mandatory,
        `${name} records only a ${lowProfile ? "low-profile" : "full-height"} bracket, not ${answers.bracket.toLowerCase()}.`,
        `You: ${answers.bracket}`));
    } else {
      results.push(feature("bracket", "Bracket", "unknown", mandatory,
        `Bracket height is not recorded for ${name}, so ${answers.bracket} fit is Unknown.`,
        `You: ${answers.bracket}`));
    }
  }
  void specs;
  return results;
}

/* ------------------------------------------------------------------ */
/* Evaluator                                                           */
/* ------------------------------------------------------------------ */

/**
 * Product type slug from any profile shape.
 * @param {object} profile Product profile.
 * @returns {string} Type slug (falls back to nas-device).
 */
export function nasProductTypeSlug(profile = {}) {
  const slug = profile.productTypeSlug ?? profile.product_type_slug ??
    profile.product?.product_type_slug ?? profile.typeSlug ?? null;
  return NAS_STORAGE_PRODUCT_TYPES.includes(slug) ? slug : "nas-device";
}

function profileName(profile) {
  return profile.title ?? profile.name ?? profile.product?.name ?? "This product";
}

/**
 * Evaluate one NAS/storage product against user answers.
 * Deterministic; recorded specs only (see header). The result shape
 * matches evaluateSmartHomeCompatibility / evaluateCompatibility,
 * plus categorySlug/productTypeSlug/rulesVersion for routing.
 * @param {object} profile Sanity profile, catalogue row or seed-shaped product.
 * @param {Record<string, unknown>} [answers] Sanitised workflow answers
 *   (legacy nas-storage keys supported_drive_types,
 *   max_raw_capacity_tb, supported_raid and max_network_speed_gbps
 *   are also accepted).
 * @returns {object} Compatibility result.
 */
export function evaluateNasStorageCompatibility(profile = {}, answers = {}) {
  const productType = nasProductTypeSlug(profile);
  const workflow = getNasStorageWorkflow(productType);
  const name = profileName(profile);
  const specs = extractNasSpecs(profile);
  const text = nasEvidenceText(profile, specs);
  const ctx = { name, specs, text, answers, productType };
  const results = [];
  const push = (result) => { if (result) results.push(result); };
  const pushAll = (list) => { for (const result of list) push(result); };

  if (productType === "nas-device" || productType === "home-server") {
    push(driveFitFeature(ctx));
    push(driveCountFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: true }));
    push(raidFeature(ctx));
    push(networkFeature(ctx));
    push(capabilityFeature({ ...ctx, answerKey: "transcoding_requirement", capabilityKey: "transcoding" }));
    push(capabilityFeature({ ...ctx, answerKey: "docker_requirement", capabilityKey: "docker" }));
    push(capabilityFeature({ ...ctx, answerKey: "vm_requirement", capabilityKey: "vm" }));
    push(filesystemFeature(ctx));
    push(capabilityFeature({ ...ctx, answerKey: "ecc_requirement", capabilityKey: "ecc" }));
    push(capabilityFeature({ ...ctx, answerKey: "surveillance_requirement", capabilityKey: "surveillance" }));
    push(expansionFeature(ctx));
  } else if (productType === "storage-expansion-unit") {
    push(hostConnectionFeature(ctx));
    push(driveFitFeature(ctx));
    push(driveCountFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: true }));
    push(raidFeature(ctx));
  } else if (productType === "nas-hard-drive" || productType === "internal-hdd") {
    push(driveProductFitFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: false }));
    push(workloadFeature(ctx));
  } else if (productType === "sata-ssd" || productType === "nvme-ssd") {
    push(driveProductFitFeature(ctx));
    if (productType === "nvme-ssd") push(pcieGenerationFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: false }));
    pushAll(ssdRoleFeature(ctx));
  } else if (productType === "network-card") {
    pushAll(networkCardFeatures(ctx));
    push(networkFeature(ctx));
    push(osFeature(ctx));
  } else if (productType === "backup-system") {
    push(hostConnectionFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: false }));
    push(raidFeature(ctx));
    push(filesystemFeature(ctx));
    push(osFeature(ctx));
    push(capabilityFeature({ ...ctx, answerKey: "encryption_requirement", capabilityKey: "encryption" }));
  } else if (productType === "external-hdd") {
    push(hostConnectionFeature(ctx));
    push(capacityFeature({ ...ctx, maxRaw: false }));
    push(filesystemFeature(ctx));
    push(osFeature(ctx));
    push(capabilityFeature({ ...ctx, answerKey: "encryption_requirement", capabilityKey: "encryption" }));
    push(capabilityFeature({ ...ctx, answerKey: "bus_powered_requirement", capabilityKey: "bus_powered" }));
  }

  let status = overallStatus(results);
  if (status !== "incompatible" &&
      results.some((result) => result.isMandatory && result.status === "unknown")) {
    status = "unknown";
  }
  const failed = results.filter((r) => r.isMandatory && r.status === "incompatible");
  const mandatoryUnknown = results.filter((r) => r.isMandatory && r.status === "unknown");
  const summary =
    status === "incompatible" ? `${name} is not compatible with your setup: ${failed.map((r) => r.featureLabel).join(", ")}.`
    : status === "conditional" ? `${name} can work with your setup, with the limitations and checks below.`
    : status === "unknown" ? `We could not fully check ${name} — ${mandatoryUnknown.map((r) => r.featureLabel).join(", ")} still needs verified evidence.`
    : `${name} looks compatible with your setup.`;
  const recommendation =
    status === "compatible" ? "Recommended — every mandatory check we could verify passed."
    : status === "conditional" ? "Usable with the limitations below — resolve every Unknown before buying."
    : status === "incompatible" ? "Not recommended for your setup."
    : "We cannot recommend this yet — a mandatory check is Unknown.";

  return {
    overallStatus: status,
    summary,
    recommendation,
    featureResults: results,
    fitScore: computeFitScore(results),
    unknownQuestions: results.filter((r) => r.status === "unknown").map((r) => r.explanation),
    evaluatedRuleIds: results.map((r) => r.ruleId),
    answersUsed: answersUsed(workflow, answers),
    categorySlug: "nas-storage",
    productTypeSlug: productType,
    rulesVersion: NAS_STORAGE_RULES_VERSION,
  };
}
