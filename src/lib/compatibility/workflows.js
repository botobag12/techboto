/**
 * Compatibility workflows (Phase 6) — what the checker asks the
 * user, per category (COMPATIBILITY_ENGINE.md §7).
 *
 * This is data, not hard-coded UI: the compatibility form renders
 * the workflow for the selected product's category. Every field key
 * is a spec key from specification_definitions, so the answers slot
 * straight into the engine's device specs. Options are the values
 * that actually appear in the product data (checked against the
 * seed on 2026-12-10) plus the honest "no" cases — for example a
 * Linux laptop is offered as an operating system even though no
 * dock in the catalogue lists Linux support, so the checker says
 * so instead of hiding the option.
 *
 * `required` marks the questions that complete the check. It is
 * display metadata, not a blocker: a question left blank (or
 * answered "I don't know") leaves the device value absent, and
 * the engine reports that feature as Unknown rather than guessing.
 * Fields whose rule carries `optional: true` are skipped entirely
 * when left blank.
 */

/**
 * @typedef {object} WorkflowField
 * @property {string} key Spec key, shared with the rule's
 *   feature_key and the device spec.
 * @property {string} label The question, in plain language.
 * @property {"select"|"multiselect"|"number"|"boolean"} type
 * @property {string[]} [options] For select / multiselect.
 * @property {number} [min] For number fields.
 * @property {number} [max] For number fields.
 * @property {string} [unit] Shown next to a number field.
 * @property {boolean} required Answer this for a complete check.
 * @property {string} [help] Extra guidance shown under the field.
 */

/**
 * @typedef {object} CategoryWorkflow
 * @property {string} categorySlug
 * @property {string} title
 * @property {string} intro What this check covers, in one line.
 * @property {WorkflowField[]} fields
 */

/** @type {Record<string, CategoryWorkflow>} */
export const COMPATIBILITY_WORKFLOWS = {
  "computer-accessories": {
    categorySlug: "computer-accessories",
    title: "Computer accessories",
    intro:
      "Tell us about your computer and we will check the connection, power, displays and operating system.",
    fields: [
      {
        key: "host_connection",
        label: "Your computer's host port",
        type: "select",
        options: ["USB-C", "USB-A", "Thunderbolt 3", "Thunderbolt 4"],
        required: true,
        help: "The port you will plug the hub or dock into.",
      },
      {
        key: "thunderbolt_version",
        label: "Thunderbolt support",
        type: "select",
        options: ["None", "Thunderbolt 3", "Thunderbolt 4"],
        required: true,
        help: "Check your laptop's specifications — most USB-C laptops list Thunderbolt 3 or 4, or none.",
      },
      {
        key: "power_delivery_w",
        label: "Power delivery your laptop needs",
        type: "number",
        min: 0,
        max: 240,
        unit: "W",
        required: true,
        help: "The wattage of your laptop's charger is a good guide — a 65 W laptop needs at least 65 W.",
      },
      {
        key: "max_displays",
        label: "External displays you use",
        type: "number",
        min: 0,
        max: 4,
        required: true,
        help: "Count the monitors you want to plug in, not counting the laptop's own screen.",
      },
      {
        key: "max_display_resolution",
        label: "Display resolution you need",
        type: "select",
        options: ["1080p", "1440p", "4K", "5K", "8K"],
        required: true,
      },
      {
        key: "os_support",
        label: "Your operating system",
        type: "select",
        options: ["Windows", "macOS", "ChromeOS", "iPadOS", "Linux"],
        required: true,
        help: "Pick the system the hub or dock will be used with.",
      },
      {
        key: "ethernet_speed",
        label: "Ethernet speed you need",
        type: "select",
        options: ["None", "1 GbE", "2.5 GbE", "10 GbE"],
        required: false,
        help: "Leave this blank if you do not use a wired connection.",
      },
    ],
  },

  "nas-storage": {
    categorySlug: "nas-storage",
    title: "NAS and storage",
    intro:
      "Tell us about the drives you own and the storage you need and we will check the interface, capacity, RAID and network speed.",
    fields: [
      {
        key: "drive_interface",
        label: "Drive interface you use",
        type: "select",
        options: ["SATA", "NVMe", "SAS"],
        required: true,
        help: "Most home drives are SATA; M.2 sticks are usually NVMe.",
      },
      {
        key: "supported_drive_types",
        label: "Drive type you own",
        type: "select",
        options: [
          "2.5-inch SATA HDD",
          "2.5-inch SATA SSD",
          "3.5-inch SATA HDD",
          "M.2 2280 NVMe SSD",
        ],
        required: true,
      },
      {
        key: "max_raw_capacity_tb",
        label: "Storage capacity you need",
        type: "number",
        min: 1,
        max: 500,
        unit: "TB",
        required: true,
        help: "Total raw capacity across all bays, before RAID.",
      },
      {
        key: "supported_raid",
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
        ],
        required: false,
        help: "Leave this blank if you have no RAID requirement. Note that some makers use their own RAID names — the product page lists them in full.",
      },
      {
        key: "max_network_speed_gbps",
        label: "Network speed you need",
        type: "number",
        min: 0,
        max: 100,
        unit: "GbE",
        required: false,
        help: "Leave this blank if your network speed does not matter to you.",
      },
    ],
  },

  photography: {
    categorySlug: "photography",
    title: "Photography",
    intro:
      "Tell us about the lenses and memory cards you already own and we will check the mount, card slots, sensor and battery.",
    fields: [
      {
        key: "lens_mount",
        label: "Your lens mount",
        type: "select",
        options: [
          "Canon RF",
          "Canon EF",
          "Nikon Z",
          "Nikon F",
          "Sony E",
          "Sony A",
          "Fujifilm X",
          "Fujifilm G",
          "Micro Four Thirds",
          "Leica L",
          "Hasselblad XCD",
          "Pentax K",
        ],
        required: true,
        help: "The mount your lenses use. A camera with a different mount will not fit them without an adapter.",
      },
      {
        key: "memory_card_slots",
        label: "Memory card you use",
        type: "select",
        options: [
          "CFexpress Type A",
          "CFexpress Type B",
          "SD (UHS-II)",
          "XQD",
        ],
        required: true,
      },
      {
        key: "sensor_size",
        label: "Sensor size you need",
        type: "select",
        options: [
          "1-inch",
          "Micro Four Thirds",
          "APS-C",
          "Full-frame",
          "Medium format",
        ],
        required: true,
        help: "A larger sensor than you asked for is fine — the check only fails when the sensor is smaller.",
      },
      {
        key: "battery_life_shots",
        label: "Shots per charge you need",
        type: "number",
        min: 0,
        max: 2000,
        unit: "shots",
        required: false,
        help: "Leave this blank if battery life does not decide the purchase for you.",
      },
    ],
  },

  "smart-home": {
    categorySlug: "smart-home",
    title: "Smart home",
    intro:
      "Tell us about the protocols and hub your home already uses and we will check whether this product can talk to them.",
    fields: [
      {
        key: "protocols",
        label: "Protocols your home uses",
        type: "multiselect",
        options: ["Matter", "Zigbee", "Z-Wave", "Thread", "Wi-Fi", "Bluetooth"],
        required: true,
        help: "Tick every protocol your hub or devices already speak. The product must share at least one with your home.",
      },
      {
        key: "matter_support",
        label: "Do you need Matter support?",
        type: "boolean",
        required: false,
        help: "Answer Yes only if Matter is a requirement for you — otherwise this check is skipped.",
      },
      {
        key: "has_hub",
        label: "Do you already have a smart home hub?",
        type: "boolean",
        required: false,
        help: "Some products need a hub to work. If you do not have one yet, the result will say so.",
      },
    ],
  },

  "assistive-technology": {
    categorySlug: "assistive-technology",
    title: "Assistive technology",
    intro:
      "Tell us how you need to connect and what you depend on, and we will check the connection, operating system and the functions you need.",
    fields: [
      {
        key: "connection_type",
        label: "How will you connect it?",
        type: "select",
        options: ["USB", "USB-C", "Bluetooth", "Wi-Fi", "3.5mm", "Switch interface"],
        required: true,
        help: "The connection your setup can provide.",
      },
      {
        key: "os_support",
        label: "Your operating system",
        type: "select",
        options: [
          "Windows",
          "Windows 10",
          "Windows 11",
          "Windows 11 Pro",
          "macOS",
          "iOS",
          "Android",
          "ChromeOS",
        ],
        required: true,
      },
      {
        key: "switch_access",
        label: "Do you need switch access?",
        type: "boolean",
        required: false,
        help: "Answer Yes only if switch access is a requirement — otherwise this check is skipped.",
      },
      {
        key: "eye_tracking",
        label: "Do you need eye tracking?",
        type: "boolean",
        required: false,
        help: "Answer Yes only if eye tracking is a requirement — otherwise this check is skipped.",
      },
      {
        key: "battery_life_hours",
        label: "Battery life you need",
        type: "number",
        min: 0,
        max: 48,
        unit: "hours",
        required: false,
        help: "Leave this blank if battery life does not decide the purchase for you.",
      },
    ],
  },
};

/**
 * The workflow for a category slug, or null when the category has
 * no workflow yet (the checker then has no questions to ask and
 * every check for that category is Unknown).
 * @param {string} categorySlug
 * @returns {CategoryWorkflow|null}
 */
export function getWorkflowForCategory(categorySlug) {
  return categorySlug === "smart-home" ? COMPATIBILITY_WORKFLOWS[categorySlug] : null;
}

/**
 * Keep only answers the workflow asks for, only values it allows.
 * Anything else is dropped and reports Unknown, never a guess.
 */
export function sanitiseDeviceSpecs(deviceSpecs, workflow) {
  if (!workflow) return {};
  const clean = {};
  for (const field of workflow.fields) {
    const value = deviceSpecs?.[field.key];
    if (value === undefined || value === null || value === "") continue;
    if (field.type === "select" && typeof value === "string" && field.options?.includes(value)) clean[field.key] = value;
    else if (field.type === "multiselect" && Array.isArray(value)) {
      const valid = value.filter((item) => typeof item === "string" && field.options?.includes(item));
      if (valid.length) clean[field.key] = valid;
    } else if (field.type === "number" && typeof value === "number" && Number.isFinite(value)
      && (field.min === undefined || value >= field.min) && (field.max === undefined || value <= field.max)) clean[field.key] = value;
    else if (field.type === "boolean" && typeof value === "boolean") clean[field.key] = value;
  }
  return clean;
}
