/**
 * DeviceSpecFields — the workflow questions, shared by the full
 * compatibility checker and the product-page modal.
 *
 * Renders the fields of one category workflow (see
 * src/lib/compatibility/workflows.js): select, multiselect,
 * number and boolean inputs, each with its label, required mark
 * and help text. A field left blank — or answered "I don't know"
 * — removes the answer, so the engine reports that feature as
 * Unknown rather than guessing. The question definitions live in
 * workflows.js; this component only renders them.
 * @param {object} props
 * @param {import("@/lib/compatibility/workflows").CategoryWorkflow} props.workflow
 * @param {Record<string, unknown>} props.deviceSpecs Current
 *   answers, keyed by field key.
 * @param {(key: string, value: unknown) => void} props.onChange
 *   Called with the new value (or undefined to clear the answer).
 * @param {string} [props.idPrefix] Prefixed to every input id and
 *   radio group name, so two checkers on one page never share an
 *   id. Defaults to "field-".
 * @returns {import("react").ReactElement}
 */
export default function DeviceSpecFields({
  workflow,
  deviceSpecs,
  onChange,
  idPrefix = "field-",
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {workflow.fields.map((field) => (
        <div
          key={field.key}
          className="rounded-lg border border-line bg-white p-4 shadow-sm"
        >
          <label
            htmlFor={`${idPrefix}${field.key}`}
            className="block text-sm font-semibold text-ink"
          >
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {field.help ? (
            <p className="mt-1 text-xs text-muted">{field.help}</p>
          ) : null}
          <div className="mt-2">
            {field.type === "select" ? (
              <select
                id={`${idPrefix}${field.key}`}
                value={deviceSpecs[field.key] ?? ""}
                onChange={(event) =>
                  onChange(field.key, event.target.value || undefined)
                }
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="">I don&apos;t know</option>
                {field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : null}
            {field.type === "multiselect" ? (
              <fieldset>
                <legend className="sr-only">{field.label}</legend>
                <div className="flex flex-wrap gap-2">
                  {field.options?.map((option) => {
                    const checked = (
                      deviceSpecs[field.key] ?? []
                    ).includes(option);
                    return (
                      <label
                        key={option}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${
                          checked
                            ? "border-brand bg-brand-soft text-brand"
                            : "border-line bg-white text-ink"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={(event) => {
                            const current =
                              deviceSpecs[field.key] ?? [];
                            const next = event.target.checked
                              ? [...current, option]
                              : current.filter((item) => item !== option);
                            onChange(
                              field.key,
                              next.length > 0 ? next : undefined,
                            );
                          }}
                        />
                        {option}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
            {field.type === "number" ? (
              <div className="flex items-center gap-2">
                <input
                  id={`${idPrefix}${field.key}`}
                  type="number"
                  min={field.min}
                  max={field.max}
                  value={deviceSpecs[field.key] ?? ""}
                  onChange={(event) =>
                    onChange(
                      field.key,
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                    )
                  }
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink"
                />
                {field.unit ? (
                  <span className="text-sm text-muted">{field.unit}</span>
                ) : null}
              </div>
            ) : null}
            {field.type === "boolean" ? (
              <fieldset>
                <legend className="sr-only">{field.label}</legend>
                <div className="flex gap-2">
                  {[
                    { value: true, label: "Yes" },
                    { value: false, label: "No" },
                    { value: undefined, label: "I don't know" },
                  ].map((choice) => {
                    const active =
                      deviceSpecs[field.key] === choice.value ||
                      (choice.value === undefined &&
                        deviceSpecs[field.key] === undefined);
                    return (
                      <label
                        key={choice.label}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${
                          active
                            ? "border-brand bg-brand-soft text-brand"
                            : "border-line bg-white text-ink"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`${idPrefix}${field.key}`}
                          className="sr-only"
                          checked={active}
                          onChange={() => onChange(field.key, choice.value)}
                        />
                        {choice.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
