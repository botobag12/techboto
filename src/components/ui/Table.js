/**
 * Table — an accessible data table in a horizontally scrollable
 * container (the first column sticks on narrow screens). Numbers use
 * tabular numerals so comparable values align.
 * @param {object} props
 * @param {string[]} props.headers Column headings.
 * @param {import("react").ReactNode[][]} props.rows Rows of cells, one array per row.
 * @param {string} [props.caption] Accessible table caption.
 * @returns {import("react").ReactElement}
 */
export default function Table({ headers, rows, caption }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line shadow-sm">
      <table className="w-full border-collapse bg-white text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-line bg-surface">
            {headers.map((header, i) => (
              <th
                key={i}
                scope="col"
                className="sticky left-0 bg-surface px-4 py-3 font-semibold text-ink"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-line last:border-b-0 odd:bg-white even:bg-surface/50"
            >              {row.map((cell, j) => (
                <td key={j} className="tnum px-4 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
