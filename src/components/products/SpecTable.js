import Table from "@/components/ui/Table";

/**
 * SpecTable — specification definitions and values for one product,
 * grouped by area. Values are pre-formatted strings keyed by the
 * definition key; a missing or unconfirmed value renders as "No data"
 * — never guessed (PROJECT_REQUIREMENTS.md §8).
 * @param {object} props
 * @param {import("@/lib/products/queries").SpecificationDefinition[]} props.definitions
 * @param {{[key: string]: string|null|undefined}} [props.values]
 * @returns {import("react").ReactElement}
 */
export default function SpecTable({ definitions, values = {} }) {
  const groups = new Map();
  for (const definition of definitions) {
    const area = definition.area || "General";
    if (!groups.has(area)) groups.set(area, []);
    groups.get(area).push(definition);
  }

  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([area, defs]) => (
        <section key={area}>
          <h3 className="mb-3 border-l-4 border-brand pl-3 text-base font-semibold text-ink">{area}</h3>
          <Table
            caption={`${area} specifications`}
            headers={["Specification", "Value"]}
            rows={defs.map((definition) => {
              const label = definition.unit
                ? `${definition.label} (${definition.unit})`
                : definition.label;
              const value = values[definition.key];
              const cell =
                value === null || value === undefined || value === "" ? (
                  <span className="text-muted">No data</span>
                ) : (
                  value
                );
              return [label, cell];
            })}
          />
        </section>
      ))}
    </div>
  );
}
