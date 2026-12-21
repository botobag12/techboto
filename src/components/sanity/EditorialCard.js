import Card from "@/components/ui/Card";
import { sanityImageUrl } from "@/lib/sanity/images";
import { formatPublishedDate, postCategoryLabel } from "@/lib/sanity/urls";

/**
 * EditorialCard — one blog post or guide in a listing grid. Follows
 * the ProductCard visual language: bordered card, optional image on
 * top, eyebrow-style category label, title, excerpt and date. The
 * whole card links to the article.
 * @param {object} props
 * @param {object} props.item A post or guide (title, slug, excerpt, publishedAt, featuredImage).
 * @param {string} props.href The article URL (/blog/<slug> or /guides/<slug>).
 * @param {string} [props.categoryLabel] Category label shown above the title.
 * @returns {import("react").ReactElement}
 */
export default function EditorialCard({ item, href, categoryLabel }) {
  const imageSrc = sanityImageUrl(item.featuredImage, { width: 800 });
  const date = formatPublishedDate(item.publishedAt);
  const label =
    categoryLabel || (item.category ? postCategoryLabel(item.category) : null);

  return (
    <Card href={href}>
      {imageSrc ? (
        <div className="mb-4 overflow-hidden rounded-lg border border-line bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={item.featuredImage?.alt || item.title}
            className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        </div>
      ) : null}
      {imageSrc && (item.featuredImage?.isIllustrative || item.featuredImage?.credit) ? (
        <p className="mb-3 text-xs leading-relaxed text-muted">
          {item.featuredImage.isIllustrative ? (
            <span className="font-semibold text-ink">
              Illustrative image — not a product photograph
              {item.featuredImage.credit ? " · " : ""}
            </span>
          ) : null}
          {item.featuredImage.credit || null}
        </p>
      ) : null}
      {label ? (
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
          {label}
        </p>
      ) : null}
      <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-ink">
        {item.title}
      </h3>
      {item.excerpt ? (
        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted">
          {item.excerpt}
        </p>
      ) : null}
      {date ? (
        <p className="mt-3 text-xs font-medium text-muted">{date}</p>
      ) : null}
    </Card>
  );
}
