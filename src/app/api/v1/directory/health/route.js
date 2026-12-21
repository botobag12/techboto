import {
  DISCOVERY_SOURCES,
  QUALITY_GATE,
  enabledDiscoverySources,
} from "@/lib/directory/config";

/**
 * GET /api/v1/directory/health
 * Architecture status only — no counts are published publicly.
 * Discovery is off unless an operator enabled sources by env.
 */
export async function GET() {
  return Response.json({
    directory: "smart-home",
    tiers: ["staging (private)", "basic (noindex)", "detailed (indexable)"],
    autoPublish: QUALITY_GATE.autoPublish,
    basicIndexable: QUALITY_GATE.basicIndexable,
    discovery: {
      enabledSources: enabledDiscoverySources(
        process.env.DIRECTORY_DISCOVERY_SOURCES,
      ),
      knownSources: DISCOVERY_SOURCES.map((source) => ({
        id: source.id,
        kind: source.kind,
        republish: source.republish,
      })),
    },
  });
}
