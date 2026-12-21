/**
 * Discovery adapters for free sources.
 *
 * Adapters only *read* and hand raw records to normalize.js. They
 * never write to Supabase/Sanity and never publish. Fetching is
 * opt-in per source (config.enabledDiscoverySources), host-allowlisted,
 * paced by the caller, and stops on 429/403 instead of retrying
 * around a provider limit. Parsers are pure and unit-tested with
 * fixtures — no live calls in tests.
 */
import {
  enabledDiscoverySources,
  getDiscoverySource,
  isAllowedDiscoveryHost,
} from "./config.js";
import { normalizeCandidate, slugify } from "./normalize.js";

export const DISCOVERY_USER_AGENT =
  "TechBotoDirectoryDiscovery/1.0 (+https://www.techboto.com)";

/**
 * Guarded JSON fetch for an enabled source.
 * @param {object} input
 * @param {string} input.sourceId
 * @param {string} input.url must be https on an allowlisted host,
 *   unless input.operatorConfiguredHost names the exact host an
 *   operator verified (Matter DCL endpoint).
 * @param {string} [input.enabledRaw] DIRECTORY_DISCOVERY_SOURCES value
 * @param {Function} [input.fetchImpl] injectable for tests
 * @param {number} [input.timeoutMs]
 */
export async function fetchDiscoveryJson({
  sourceId,
  url,
  enabledRaw = process.env.DIRECTORY_DISCOVERY_SOURCES,
  operatorConfiguredHost = null,
  fetchImpl = fetch,
  timeoutMs = 15_000,
}) {
  const source = getDiscoverySource(sourceId);
  if (!source) throw new Error(`unknown discovery source: ${sourceId}`);
  if (!enabledDiscoverySources(enabledRaw).includes(sourceId)) {
    throw new Error(`discovery source not enabled: ${sourceId}`);
  }
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") throw new Error("discovery URL must be https");
  const hostOk =
    isAllowedDiscoveryHost(parsed.hostname) ||
    (operatorConfiguredHost && parsed.hostname === operatorConfiguredHost);
  if (!hostOk) throw new Error(`discovery host not allowlisted: ${parsed.hostname}`);

  const response = await fetchImpl(parsed.toString(), {
    headers: {
      "user-agent": DISCOVERY_USER_AGENT,
      accept: "application/json",
    },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "error",
  });
  if (response.status === 429 || response.status === 403) {
    // Hard stop: respect the provider limit, never retry around it.
    const retryAfter = response.headers?.get?.("retry-after") ?? null;
    const error = new Error(
      `discovery source ${sourceId} rate-limited/blocked (${response.status})`,
    );
    error.code = "provider_rate_limit_stop";
    error.retryAfter = retryAfter;
    throw error;
  }
  if (!response.ok) {
    throw new Error(`discovery source ${sourceId} HTTP ${response.status}`);
  }
  return response.json();
}

function accessedToday(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Wikidata entity search URL (wbsearchentities). */
export function wikidataSearchUrl(query, limit = 10) {
  const url = new URL("https://www.wikidata.org/w/api.php");
  url.searchParams.set("action", "wbsearchentities");
  url.searchParams.set("search", String(query).slice(0, 120));
  url.searchParams.set("language", "en");
  url.searchParams.set("uselang", "en");
  url.searchParams.set("type", "item");
  url.searchParams.set("limit", String(Math.min(50, Math.max(1, limit))));
  url.searchParams.set("format", "json");
  return url.toString();
}

/** Parse wbsearchentities output into brand candidates (identity hints). */
export function parseWikidataSearch(json, now = new Date()) {
  const rows = Array.isArray(json?.search) ? json.search : [];
  return rows
    .filter((row) => row?.id && row?.label)
    .map((row) =>
      normalizeCandidate({
        sourceId: "wikidata",
        entityType: "brand",
        name: row.label,
        summary: row.description ?? null,
        externalIds: [{ system: "wikidata", value: row.id }],
        sources: [
          {
            sourceId: "wikidata",
            url: `https://www.wikidata.org/wiki/${row.id}`,
            title: row.label,
            accessedAt: accessedToday(now),
            official: false,
          },
        ],
      }),
    );
}

/**
 * SPARQL for smart-home-relevant companies is intentionally not
 * hard-coded to a fragile class tree: operators run a reviewed query
 * and feed bindings here. Expected binding names: item, itemLabel,
 * website, inception, headquartersLabel, countryCode.
 */
export function parseWikidataSparql(json, now = new Date()) {
  const bindings = Array.isArray(json?.results?.bindings)
    ? json.results.bindings
    : [];
  return bindings
    .filter((b) => b?.itemLabel?.value)
    .map((b) => {
      const qid = String(b.item?.value ?? "").split("/").pop();
      const year = Number.parseInt(String(b.inception?.value ?? "").slice(0, 4), 10);
      return normalizeCandidate({
        sourceId: "wikidata",
        entityType: "brand",
        name: b.itemLabel.value,
        headquarters: b.headquartersLabel?.value ?? null,
        foundationYear: Number.isInteger(year) ? year : null,
        officialWebsiteUrl: b.website?.value ?? null,
        countries: b.countryCode?.value ? [b.countryCode.value] : [],
        externalIds: qid ? [{ system: "wikidata", value: qid }] : [],
        sources: [
          {
            sourceId: "wikidata",
            url: b.item?.value ?? null,
            title: b.itemLabel.value,
            accessedAt: accessedToday(now),
            official: false,
          },
        ],
      });
    });
}

/** Open Products Facts barcode lookup URL (identity hint only). */
export function openProductsFactsUrl(barcode) {
  const code = String(barcode).replace(/\D/g, "");
  if (!/^\d{8,14}$/.test(code)) throw new Error("invalid barcode");
  return `https://world.openproductsfacts.org/api/v2/product/${code}.json`;
}

export function parseOpenProductsFacts(json, now = new Date()) {
  const product = json?.product;
  if (!product?.product_name) return [];
  const brandName = String(product.brands ?? "").split(",")[0]?.trim() || null;
  return [
    normalizeCandidate({
      sourceId: "open-products-facts",
      entityType: "product",
      name: product.product_name,
      brandName,
      model: product.code ?? null,
      countries: (product.countries_tags ?? []).map((tag) =>
        String(tag).replace(/^en:/, "").slice(0, 2),
      ),
      externalIds: product.code
        ? [{ system: "barcode", value: String(product.code) }]
        : [],
      sources: [
        {
          sourceId: "open-products-facts",
          url: product.code
            ? `https://world.openproductsfacts.org/product/${product.code}`
            : null,
          title: product.product_name,
          accessedAt: accessedToday(now),
          official: false,
        },
      ],
    }),
  ];
}

/** Home Assistant integration manifest -> brand existence hint. */
export function parseHomeAssistantManifest(manifest, now = new Date()) {
  if (!manifest?.domain || !manifest?.name) return [];
  return [
    normalizeCandidate({
      sourceId: "home-assistant-manifests",
      entityType: "brand",
      name: manifest.name,
      slug: slugify(manifest.name),
      ecosystems: ["home-assistant"],
      externalIds: [
        { system: "home-assistant-domain", value: String(manifest.domain) },
      ],
      sources: [
        {
          sourceId: "home-assistant-manifests",
          url: manifest.documentation ?? null,
          title: manifest.name,
          accessedAt: accessedToday(now),
          official: false,
        },
      ],
    }),
  ];
}

/**
 * Zigbee2MQTT supported-device record -> product candidate.
 * Expected shape: { vendor, model, description?, zigbeeModel? }.
 * Identity hint only: Zigbee2MQTT support is not a manufacturer
 * compatibility claim.
 */
export function parseZigbee2MqttDevice(record, now = new Date()) {
  if (!record?.vendor || !record?.model) return [];
  return [
    normalizeCandidate({
      sourceId: "zigbee2mqtt-devices",
      entityType: "product",
      name: record.description
        ? `${record.vendor} ${record.model} ${record.description}`.trim()
        : `${record.vendor} ${record.model}`,
      brandName: record.vendor,
      model: record.model,
      ecosystems: ["zigbee", "home-assistant"],
      externalIds: record.zigbeeModel
        ? [{ system: "zigbee-model", value: String(record.zigbeeModel) }]
        : [],
      sources: [
        {
          sourceId: "zigbee2mqtt-devices",
          url:
            record.sourceUrl ??
            `https://www.zigbee2mqtt.io/devices/${encodeURIComponent(record.model)}.html`,
          title: `${record.vendor} ${record.model}`,
          accessedAt: accessedToday(now),
          official: false,
        },
      ],
    }),
  ];
}

/**
 * Matter DCL record (shape normalised by the operator's verified
 * endpoint reader) -> product candidate. Certification facts are
 * provenance, not a compatibility verdict: ecosystem support still
 * needs verified specs + deterministic rules before any claim.
 */
export function parseMatterDclRecord(record, now = new Date()) {
  if (!record?.productName || !record?.vendorName) return [];
  const vid = record.vendorId != null ? String(record.vendorId) : null;
  const pid = record.productId != null ? String(record.productId) : null;
  return [
    normalizeCandidate({
      sourceId: "matter-dcl",
      entityType: "product",
      name: record.productName,
      brandName: record.vendorName,
      model: record.partNumber ?? pid,
      ecosystems: ["matter"],
      externalIds: [
        ...(vid && pid ? [{ system: "matter-vid-pid", value: `${vid}:${pid}` }] : []),
        ...(record.certificateId
          ? [{ system: "csa-certificate", value: String(record.certificateId) }]
          : []),
      ],
      sources: [
        {
          sourceId: "matter-dcl",
          url: record.sourceUrl ?? null,
          title: record.productName,
          accessedAt: accessedToday(now),
          official: true,
        },
      ],
    }),
  ];
}
