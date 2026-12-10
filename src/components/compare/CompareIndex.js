"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { useCompare } from "./CompareContext";

/**
 * CompareIndex — the /compare landing page (client-side: it reads
 * the tray from localStorage). With two or more products it offers
 * the shareable comparison link; with one it says what is missing;
 * with none it explains how comparing works.
 * @returns {import("react").ReactElement}
 */
export default function CompareIndex() {
  const { items, compareHref, remove, clear } = useCompare();

  if (items.length === 0) {
    return (
      <EmptyState
        title="Nothing to compare yet"
        description="Add products to the comparison tray from any product card or product page — up to four products from the same category — then come back here. The comparison link is shareable, so anyone opening it sees the same comparison."
        action={
          <Link
            href="/categories"
            className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
          >
            Browse categories
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.slug}
            className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3"
          >
            {item.imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.imageSrc}
                alt=""
                className="h-12 w-12 shrink-0 rounded-md border border-line object-contain"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-dashed border-line bg-surface text-xs text-muted">
                No image
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">
                {item.brandName ? `${item.brandName} ` : ""}
                {item.name}
                {item.model ? (
                  <span className="font-normal text-muted"> {item.model}</span>
                ) : null}
              </p>
              <Link
                href={`/products/${item.slug}`}
                className="text-sm text-brand hover:underline"
              >
                View product
              </Link>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => remove(item.slug)}
              aria-label={`Remove ${item.name} from the comparison`}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {compareHref ? (
          <Button href={compareHref}>Compare now</Button>
        ) : (
          <p className="text-sm text-muted">
            Add one more product from the same category to compare.
          </p>
        )}
        <Button variant="ghost" onClick={clear}>
          Clear the tray
        </Button>
      </div>
      <p className="mt-4 text-sm text-muted">
        Products are compared within one category — a camera against
        a lens, a dock against a hub. If the products are from
        different categories, the comparison page will explain why
        instead of showing a meaningless table.
      </p>
    </div>
  );
}
