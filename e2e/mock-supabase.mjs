// Mock Supabase (PostgREST + Auth) for e2e — canned responses
// standing in for the live database, so the compatibility modal
// can be tested end to end in the sandbox (which has no Supabase
// keys). This is test infrastructure, not product data: the rows
// below are the real Anker 565 USB-C Hub (with its real specs and
// the real v1 dock rules from supabase/seed/) plus the 10 starter
// laptops from supabase/seed/device-profiles.sql, served so the
// product page and the check API behave as they do live.
//
// Run via e2e/run-mock-dev.sh (which starts this server, then the
// Next dev server against it) or directly:
//   node e2e/mock-supabase.mjs
// The server listens on http://localhost:54321 and ignores auth
// headers — any apikey is accepted.
//
// What it answers:
//   GET /auth/v1/user → 401 (no session), which the session-refresh
//     proxy ignores, exactly as it does live with no session.
//   GET|HEAD /rest/v1/<table> → the canned rows for that table,
//     honouring the single-object Accept header (406 + PGRST116
//     when a maybeSingle finds no row) and Content-Range counts
//     for HEAD requests. Query filters are honoured only for the
//     products slug filter; everything else returns the canned
//     rows for the table, because the mock holds one product's
//     worth of data.
// If the seed data changes, update the fixtures below to match.

import http from "node:http";

export const MOCK_PORT = 54321;

const CATEGORY_ID = "8c722a1c-00e4-4824-a807-211040a47410";
const TYPE_ID = "aec82c6f-1879-4f36-84a1-5602e21f348e";
const ANKER_PRODUCT_ID = "11111111-1111-4111-8111-111111111111";
const TS4_PRODUCT_ID = "22222222-2222-4222-8222-222222222222";
const PRIME_PRODUCT_ID = "33333333-3333-4333-8333-333333333333";
const ADMIN_ID = "44444444-4444-4334-8344-444444444444";

const category = {
  id: CATEGORY_ID,
  name: "Computer Accessories and Connectivity",
  slug: "computer-accessories",
  short_name: "Computer Accessories",
  description:
    "USB-C hubs, Thunderbolt docks, chargers, cables, adapters and connectivity accessories.",
  icon_key: "usb",
  sort_order: 20,
  is_active: true,
};

const productType = {
  id: TYPE_ID,
  category_id: CATEGORY_ID,
  name: "USB-C hub",
  slug: "usb-c-hub",
  description: "USB-C hubs and multi-port adapters.",
  segment: null,
  sort_order: 10,
  is_active: true,
};

/**
 * @param {string} id
 * @param {string} name
 * @param {string} slug
 * @param {string} model
 * @param {string} tagline
 * @param {string} brandName
 * @param {string} brandSlug
 * @param {string} imageFile
 * @returns {object}
 */
function productRow(id, name, slug, model, tagline, brandName, brandSlug, imageFile) {
  return {
    id,
    category_id: CATEGORY_ID,
    product_type_id: TYPE_ID,
    brand_id: `brand-${brandSlug}`,
    name,
    model,
    slug,
    tagline,
    description: tagline,
    release_date: null,
    status: "published",
    verification_status: "verified",
    price_position: null,
    brands: { name: brandName, slug: brandSlug },
    primary_media: {
      storage_path: `products/${slug}/${imageFile}`,
      alt_text: `${name} product photo`,
      caption: null,
      attribution_required: false,
      attribution_text: null,
    },
  };
}

const products = [
  productRow(
    ANKER_PRODUCT_ID,
    "Anker 565 USB-C Hub (11-in-1)",
    "anker-565-usb-c-hub",
    "A8388",
    "Eleven-port USB-C hub with dual 4K display outputs and 85W laptop charging.",
    "Anker",
    "anker",
    "anker-565-usb-c-hub.webp",
  ),
  productRow(
    TS4_PRODUCT_ID,
    "CalDigit TS4 Thunderbolt Station 4",
    "caldigit-ts4-thunderbolt-station-4",
    "TS4",
    "Thunderbolt 4 dock with 98W laptop charging.",
    "CalDigit",
    "caldigit",
    "caldigit-ts4-thunderbolt-station-4.webp",
  ),
  productRow(
    PRIME_PRODUCT_ID,
    "Anker Prime Thunderbolt 5 Docking Station (14-in-1)",
    "anker-prime-tb5-docking-station",
    "A83B5",
    "Thunderbolt 5 dock with dual display outputs.",
    "Anker",
    "anker",
    "anker-prime-tb5-docking-station.webp",
  ),
];

/**
 * @param {string} key
 * @param {string} label
 * @param {string} dataType
 * @param {string[]} [enumValues]
 * @param {boolean} [isKey]
 * @returns {object}
 */
function definition(key, label, dataType, enumValues = null, isKey = false) {
  return {
    id: `def-${key}`,
    product_type_id: TYPE_ID,
    key,
    label,
    area: "Connectivity",
    data_type: dataType,
    unit: null,
    enum_values: enumValues,
    list_element_type: dataType === "list" ? "text" : null,
    is_comparable: true,
    is_key_spec: isKey,
    higher_is_better: null,
    difference_threshold_pct: null,
    display_order: 10,
    help_text: null,
  };
}

const definitions = [
  definition("host_connection", "Host connection", "enum", [
    "USB-C",
    "USB-C (Thunderbolt 3)",
    "USB-C (Thunderbolt 4)",
    "USB-A",
    "USB-C / USB-A",
  ], true),
  definition("usb_standard", "USB standard", "text"),
  definition("thunderbolt_version", "Thunderbolt version", "enum", [
    "None",
    "Thunderbolt 3",
    "Thunderbolt 4",
  ]),
  definition("display_outputs", "Display outputs", "list"),
  definition("max_displays", "Maximum displays", "number", null, true),
  definition("max_display_resolution", "Maximum display resolution", "enum", [
    "1080p",
    "1440p",
    "4K",
    "5K",
    "8K",
  ], true),
  definition("power_delivery_w", "Power delivery", "number", null, true),
  definition("usb_a_ports", "USB-A ports", "number"),
  definition("usb_c_ports", "USB-C ports", "number"),
  definition("ethernet_speed", "Ethernet speed", "enum", [
    "None",
    "1 GbE",
    "2.5 GbE",
    "10 GbE",
  ]),
  definition("sd_card_reader", "SD card reader", "boolean"),
  definition("os_support", "Operating system support", "list"),
  definition("requires_driver", "Requires a driver", "boolean"),
];

/**
 * @param {string} key
 * @param {unknown} value
 * @returns {object}
 */
function specRow(key, value) {
  const def = definitions.find((item) => item.key === key);
  const row = {
    id: `spec-${key}`,
    product_id: ANKER_PRODUCT_ID,
    spec_definition_id: def.id,
    value_text: null,
    value_number: null,
    value_boolean: null,
    value_json: null,
    value_display: null,
    is_verified: true,
  };
  if (def.data_type === "number") row.value_number = value;
  else if (def.data_type === "boolean") row.value_boolean = value;
  else if (def.data_type === "list") row.value_json = value;
  else row.value_text = value;
  return row;
}

const specs = [
  specRow("host_connection", "USB-C"),
  specRow("usb_standard", "USB 3.2 Gen 2 (10 Gbps)"),
  specRow("thunderbolt_version", "None"),
  specRow("display_outputs", ["HDMI", "DisplayPort"]),
  specRow("max_displays", 2),
  specRow("max_display_resolution", "4K"),
  specRow("power_delivery_w", 85),
  specRow("usb_a_ports", 3),
  specRow("usb_c_ports", 1),
  specRow("ethernet_speed", "1 GbE"),
  specRow("sd_card_reader", true),
  specRow("os_support", ["Windows", "macOS", "ChromeOS"]),
  specRow("requires_driver", false),
];

const sources = [
  {
    id: "source-1",
    product_id: ANKER_PRODUCT_ID,
    source_type: "manufacturer_website",
    title: "Anker 565 USB-C Hub (11-in-1) product page",
    url: "https://www.anker.com/products/a8388",
    publisher: "Anker",
    accessed_at: "2026-12-10",
    notes: null,
  },
];

// The 7 v1 computer-accessories rules, copied from
// supabase/seed/compatibility-rules.sql. If that seed changes,
// refresh these rows to match.
const rules = [
  {
    id: "3e63debc-3a76-5540-b773-aa921edff77b",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "host_connection",
    feature_label: "Host connection",
    rule_type: "exact_match",
    expected_value: {
      accepts: {
        "USB-C": ["USB-C", "Thunderbolt 3", "Thunderbolt 4"],
        "USB-A": ["USB-A"],
        "USB-C / USB-A": ["USB-C", "USB-A", "Thunderbolt 3", "Thunderbolt 4"],
        "USB-C (Thunderbolt 3)": ["Thunderbolt 3", "Thunderbolt 4"],
        "USB-C (Thunderbolt 4)": ["Thunderbolt 4", "Thunderbolt 3"],
      },
    },
    is_mandatory: true,
    weight: 2,
    pass_text: "This product connects to your computer over {device}.",
    fail_text:
      "This product needs a {product} host connection, and your computer has {device}. It will not connect.",
    unknown_text:
      "We could not check the host connection — either the product does not list one, or your computer's port was not given.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "7a4dba2e-6e94-5997-910f-ab89829678c7",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "thunderbolt_version",
    feature_label: "Thunderbolt version",
    rule_type: "exact_match",
    expected_value: {
      accepts: {
        None: ["None", "Thunderbolt 3", "Thunderbolt 4"],
        "Thunderbolt 3": ["Thunderbolt 3", "Thunderbolt 4"],
        "Thunderbolt 4": ["Thunderbolt 4", "Thunderbolt 3"],
      },
    },
    is_mandatory: true,
    weight: 2,
    pass_text:
      "This product's Thunderbolt support is compatible with your computer.",
    fail_text:
      "This product needs {product}, but your computer has no Thunderbolt support, so it will not connect.",
    unknown_text:
      "We could not check Thunderbolt support — the product or your computer does not list a Thunderbolt version.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "b36d0716-8ecb-53c2-94de-1ce1a0274373",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "power_delivery_w",
    feature_label: "Power delivery",
    rule_type: "numeric_min",
    expected_value: {},
    is_mandatory: true,
    weight: 2,
    pass_text:
      "This product delivers {product} W, which covers the {device} W your laptop needs.",
    fail_text:
      "This product delivers {product} W, but your laptop needs {device} W. It may charge slowly or not at all.",
    unknown_text:
      "We could not check power delivery — the product does not list a wattage, or the power your laptop needs was not given.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "481ff891-2241-59a0-aa98-54eac97712f2",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "max_displays",
    feature_label: "External displays",
    rule_type: "numeric_min",
    expected_value: {},
    is_mandatory: true,
    weight: 1,
    pass_text:
      "This product supports {product} external display(s); you need {device}.",
    fail_text:
      "This product supports {product} external display(s), but you need {device}.",
    unknown_text:
      "We could not check display support — the product does not list a maximum, or the number of displays was not given.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "610dc05c-778c-57aa-a200-f2775e7fbc4c",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "max_display_resolution",
    feature_label: "Display resolution",
    rule_type: "exact_match",
    expected_value: { ordered_values: ["1080p", "1440p", "4K", "5K", "8K"] },
    is_mandatory: true,
    weight: 1,
    pass_text: "This product supports up to {product}; you need {device}.",
    fail_text:
      "This product supports up to {product}, but you need {device}.",
    unknown_text: "We could not check display resolution.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "42141ec2-2350-555a-bcad-8463c3824dc1",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "os_support",
    feature_label: "Operating system",
    rule_type: "set_includes",
    expected_value: {},
    is_mandatory: true,
    weight: 2,
    pass_text: "This product supports {device}.",
    fail_text:
      "This product does not list {device} among its supported operating systems.",
    unknown_text:
      "We could not check operating-system support — the product does not list supported systems, or your operating system was not given.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
  {
    id: "5f9b5a05-3ef3-54ff-aa4a-6c4ea62546b8",
    category_id: CATEGORY_ID,
    product_type_id: null,
    feature_key: "ethernet_speed",
    feature_label: "Ethernet speed",
    rule_type: "exact_match",
    expected_value: {
      ordered_values: ["None", "1 GbE", "2.5 GbE", "10 GbE"],
    },
    is_mandatory: false,
    weight: 1,
    pass_text: "This product has {product} Ethernet; you need {device}.",
    fail_text:
      "This product has {product} Ethernet, but you need {device}.",
    unknown_text: "We could not check Ethernet speed.",
    conditional_text: null,
    version: 1,
    status: "active",
  },
];

// The 10 starter laptops from supabase/seed/device-profiles.sql,
// with the owner's user id replaced by the mock admin id.
const profiles = [
  {
    id: "670f8bd0-7cfe-51fd-b660-102bb10b821c",
    user_id: ADMIN_ID,
    name: "MacBook Air 13-inch (M4, 2025)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 30,
      max_displays: 2,
      max_display_resolution: "5K",
      os_support: "macOS",
      ethernet_speed: "None",
    },
  },
  {
    id: "59ded3ee-addf-59c2-a1ef-c8d58f8d0133",
    user_id: ADMIN_ID,
    name: "MacBook Pro 14-inch (M4, 2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 70,
      max_displays: 2,
      max_display_resolution: "5K",
      os_support: "macOS",
      ethernet_speed: "None",
    },
  },
  {
    id: "65d39c99-d9bc-57c1-8c49-19682421f12f",
    user_id: ADMIN_ID,
    name: "MacBook Pro 16-inch (M3 Pro, 2023)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 140,
      max_displays: 2,
      max_display_resolution: "5K",
      os_support: "macOS",
      ethernet_speed: "None",
    },
  },
  {
    id: "ab38a6de-6b13-57cc-a2c6-a1b448c3161b",
    user_id: ADMIN_ID,
    name: "Surface Laptop 7 13.8-inch (Snapdragon X, 2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "USB-C",
      thunderbolt_version: "None",
      power_delivery_w: 39,
      max_displays: 2,
      max_display_resolution: "4K",
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "4d95ec78-9884-55df-a31c-c7636b63e0ef",
    user_id: ADMIN_ID,
    name: "Dell XPS 13 9350 (2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 60,
      max_displays: 2,
      max_display_resolution: "4K",
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "b77caf13-dfb4-5a05-b0a2-93e76abe673a",
    user_id: ADMIN_ID,
    name: "Lenovo ThinkPad X1 Carbon Gen 12 (2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 65,
      max_displays: 3,
      max_display_resolution: "4K",
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "ce940dfd-f57e-51ce-a486-91609496b91a",
    user_id: ADMIN_ID,
    name: "HP Spectre x360 14 (2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 65,
      max_displays: 2,
      max_display_resolution: "4K",
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "e95575b3-e22b-571d-a262-704590d9bfa5",
    user_id: ADMIN_ID,
    name: "ASUS Zenbook 14 OLED UX3405",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 65,
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "8963950f-012d-52f3-9926-a0682f8acb5b",
    user_id: ADMIN_ID,
    name: "Samsung Galaxy Book4 Pro 14-inch (2024)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 65,
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
  {
    id: "1e81d486-1605-59a3-856e-d684a8c2f253",
    user_id: ADMIN_ID,
    name: "Framework Laptop 13 Pro (Intel Core Ultra Series 3, 2026)",
    category_id: CATEGORY_ID,
    specs: {
      host_connection: "Thunderbolt 4",
      thunderbolt_version: "Thunderbolt 4",
      power_delivery_w: 100,
      os_support: "Windows",
      ethernet_speed: "None",
    },
  },
];

const tables = {
  categories: [category],
  product_types: [productType],
  products,
  specification_definitions: definitions,
  product_specifications: specs,
  product_sources: sources,
  product_media: [
    {
      id: "media-1",
      product_id: ANKER_PRODUCT_ID,
      media_type: "image",
      storage_path: "products/anker-565-usb-c-hub/anker-565-usb-c-hub.webp",
      original_url: "https://www.anker.com/products/a8388",
      alt_text: "Anker 565 USB-C Hub (11-in-1) product photo",
      caption: null,
      source_name: "Anker",
      licence: "Manufacturer media use",
      attribution_required: false,
      attribution_text: null,
      licence_verified_at: null,
      is_ai_generated: false,
      sort_order: 0,
      is_primary: true,
      licence_evidence_url: null,
      permission_reference: null,
      commercial_use_allowed: true,
    },
  ],
  product_relationships: [],
  compatibility_rules: rules,
  user_accounts: [{ id: ADMIN_ID, display_name: "Owner", role: "admin" }],
  device_profiles: profiles,
};

/**
 * @param {import("node:http").IncomingMessage} req
 * @returns {object[]} Rows for the requested table.
 */
function rowsFor(req) {
  const url = new URL(req.url, "http://localhost");
  const table = url.pathname.replace("/rest/v1/", "");
  const rows = tables[table] ?? [];
  if (table === "products") {
    const slug = url.searchParams.get("slug");
    if (slug && slug.startsWith("eq.")) {
      return rows.filter((row) => row.slug === slug.slice(3));
    }
  }
  return rows;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Auth: no session, so getUser fails — the session-refresh
  // proxy ignores the result, exactly as it does live.
  if (url.pathname.startsWith("/auth/v1/")) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ msg: "Invalid JWT" }));
    return;
  }

  if (!url.pathname.startsWith("/rest/v1/")) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Not found" }));
    return;
  }

  const rows = rowsFor(req);
  const wantsSingle =
    (req.headers.accept ?? "").includes("application/vnd.pgrst.object+json");

  if (req.method === "HEAD") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Content-Range": `*/${rows.length}`,
    });
    res.end();
    return;
  }

  if (wantsSingle) {
    if (rows.length === 0) {
      res.writeHead(406, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          code: "PGRST116",
          message: "JSON object requested, multiple (or no) rows returned",
        }),
      );
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(rows[0]));
    return;
  }

  res.writeHead(200, {
    "Content-Type": "application/json",
    "Content-Range": `0-${Math.max(0, rows.length - 1)}/${rows.length}`,
  });
  res.end(JSON.stringify(rows));
});

server.listen(MOCK_PORT, "127.0.0.1", () => {
  console.log(`Mock Supabase listening on http://127.0.0.1:${MOCK_PORT}`);
});
