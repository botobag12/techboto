/**
 * EmptyState — shown when a list or section has nothing to display.
 * Never invents content to fill the gap; it says plainly that there
 * is nothing here (yet) and offers the next step.
 * @param {object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {import("react").ReactNode} [props.action]
 * @returns {import("react").ReactElement}
 */
export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-surface px-6 py-10 text-center">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
