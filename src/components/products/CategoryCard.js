import Link from "next/link";
import { categoryImage } from "@/lib/categories/images";

/**
 * CategoryCard — one category in a listing grid, with its thumbnail
 * image on top. The thumbnail is a generic editorial photo (see
 * src/lib/categories/images.js), never a product photograph. The
 * whole card links to the category page; type chips (when given) are
 * plain links to the filtered category view.
 * @param {object} props
 * @param {import("@/lib/products/queries").Category} props.category
 * @param {import("@/lib/products/queries").ProductType[]} [props.types]
 * @returns {import("react").ReactElement}
 */
export default function CategoryCard({ category, types = [] }) {
  const image = categoryImage(category.slug);
  const browseLabel = `Browse ${category.short_name || category.name}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md">
      <Link
        href={`/categories/${category.slug}`}
        className="flex h-full flex-col"
        aria-label={browseLabel}
      >
        {image ? (
          <div className="overflow-hidden border-b border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.src}
              alt={image.alt}
              className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </div>
        ) : null}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-lg font-semibold text-ink group-hover:text-brand">
            {category.name}
          </h3>
          {category.description ? (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
              {category.description}
            </p>
          ) : null}
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
            {browseLabel}
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </span>
        </div>
      </Link>
      {types.length > 0 ? (
        <div className="border-t border-line bg-surface px-5 py-3">
          <ul className="flex flex-wrap gap-2">
            {types.map((type) => (
              <li key={type.id}>
                <Link
                  href={`/categories/${category.slug}?type=${type.slug}`}
                  className="inline-flex rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  {type.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
