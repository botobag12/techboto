import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";

/**
 * NoProductsYet — the standard empty state for a product listing with
 * nothing to show. Says plainly that no products are listed yet and
 * why: products are added from official manufacturer sources as they
 * are verified, so the section fills in over time. Never renders a
 * placeholder product.
 * @param {object} props
 * @param {string} [props.categoryName]
 * @returns {import("react").ReactElement}
 */
export default function NoProductsYet({ categoryName }) {
  return (
    <EmptyState
      title={
        categoryName
          ? `No products in ${categoryName} yet`
          : "No products yet"
      }
      description="Products are added from official manufacturer sources as they are verified, so this section fills in over time. Nothing here is a placeholder — when a product appears, its specifications are traced to the source."
      action={
        <Link
          href="/categories"
          className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
        >
          Browse all categories
        </Link>
      }
    />
  );
}
