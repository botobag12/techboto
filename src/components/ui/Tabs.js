"use client";

import { useState } from "react";

/**
 * Tabs — accessible tab list. `items` is an array of
 * `{ id, label, content }`; only the active panel is rendered.
 * @param {object} props
 * @param {{id: string, label: string, content: import("react").ReactNode}[]} props.items
 * @param {string} [props.defaultActiveId] Defaults to the first item.
 * @returns {import("react").ReactElement}
 */
export default function Tabs({ items, defaultActiveId }) {
  const [activeId, setActiveId] = useState(
    defaultActiveId || (items[0] && items[0].id),
  );
  const active = items.find((item) => item.id === activeId) || items[0];

  return (
    <div>
      <div role="tablist" aria-label="Sections" className="flex flex-wrap gap-1 border-b border-line">
        {items.map((item) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`panel-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={[
                "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
                selected
                  ? "border-brand text-brand"
                  : "border-transparent text-muted hover:text-ink",
              ].join(" ")}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`panel-${active.id}`}
        aria-labelledby={`tab-${active.id}`}
        className="py-4"
      >
        {active.content}
      </div>
    </div>
  );
}
