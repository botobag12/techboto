"use client";

import Button from "@/components/ui/Button";
import { MAX_COMPARE_PRODUCTS } from "@/lib/compare/tray";
import { useCompare } from "./CompareContext";

/**
 * CompareToggle — the "Add to compare" button on product cards and
 * the product detail page. Shows the product's tray state: add,
 * in the tray already (toggle to remove), or the tray is full.
 * @param {object} props
 * @param {import("@/lib/products/queries").Product} props.product
 * @param {"sm"|"md"} [props.size]
 * @returns {import("react").ReactElement}
 */
export default function CompareToggle({ product, size = "sm" }) {
  const { add, remove, contains, isFull, count } = useCompare();
  const inTray = contains(product.slug);

  if (inTray) {
    return (
      <Button
        variant="secondary"
        size={size}
        onClick={() => remove(product.slug)}
        aria-pressed="true"
        aria-label={`Remove ${product.name} from the comparison`}
      >
        In compare
      </Button>
    );
  }

  return (
    <Button
      variant="secondary"
      size={size}
      disabled={isFull}
      onClick={() => add(product)}
      aria-pressed="false"
      aria-label={
        isFull
          ? `Comparison tray is full (${count} of ${MAX_COMPARE_PRODUCTS} products)`
          : `Add ${product.name} to the comparison`
      }
      title={
        isFull
          ? "The comparison tray is full — remove a product first"
          : undefined
      }
    >
      {isFull ? "Compare full" : "Add to compare"}
    </Button>
  );
}
