"use client";

import Button from "@/components/ui/Button";
import {
  MAX_COMPARE_PRODUCTS,
  MIN_COMPARE_PRODUCTS,
} from "@/lib/compare/tray";
import { useCompare } from "./CompareContext";

/**
 * CompareTray — the fixed bar at the bottom of every page, showing
 * the products in the comparison tray. A spacer div of the same
 * height sits in the page flow (between the main content and the
 * footer) so the fixed bar never covers page content. The bar only
 * renders once something is in the tray; "Compare now" needs at
 * least two products and links to the shareable compare URL.
 * @returns {import("react").ReactElement|null}
 */
export default function CompareTray() {
  const { items, remove, clear, compareHref, count } = useCompare();

  if (items.length === 0) return null;

  return (
    <>
      <div className="h-[76px] shrink-0" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white shadow-[0_-2px_12px_rgba(15,45,92,0.12)]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <p className="shrink-0 text-sm font-semibold text-ink">
            Compare{" "}
            <span className="font-normal text-muted">
              {count} of {MAX_COMPARE_PRODUCTS}
            </span>
          </p>

          <ul className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {items.map((item) => (
              <li
                key={item.slug}
                className="flex shrink-0 items-center gap-2 rounded-md border border-line bg-surface py-1 pl-1 pr-2"
              >
                {item.imageSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageSrc}
                    alt=""
                    className="h-8 w-8 rounded-sm object-contain"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white text-[10px] text-muted">
                    No image
                  </span>
                )}
                <span className="max-w-32 truncate text-sm text-ink">
                  {item.brandName ? `${item.brandName} ` : ""}
                  {item.name}
                </span>
                <button
                  type="button"
                  onClick={() => remove(item.slug)}
                  aria-label={`Remove ${item.name} from the comparison`}
                  className="rounded-sm px-1 text-lg leading-none text-muted hover:text-ink"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>

          <Button variant="ghost" size="sm" onClick={clear}>
            Clear
          </Button>
          {compareHref ? (
            <Button href={compareHref} size="sm">
              Compare now
            </Button>
          ) : (
            <span className="shrink-0 text-sm text-muted">
              Add {MIN_COMPARE_PRODUCTS - count} more to compare
            </span>
          )}
        </div>
      </div>
    </>
  );
}
