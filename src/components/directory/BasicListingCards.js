import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { brandLogoImage } from "@/lib/products/media";

/**
 * Approved basic listings shown inside the /brands and /products
 * indexes (and the homepage brand strip) so a human-approved basic
 * listing is actually visible before its detailed profile exists.
 * Every card is labelled "Basic listing — detailed profile coming
 * soon", links to its noindex /basic/ detail page, and names its
 * source. Callers pass listings already de-duplicated against
 * detailed/catalogue slugs (mergeBasicListings), so a graduated
 * brand/product never appears twice. An empty list renders nothing:
 * the section appears only once approved basic listings exist.
 * @param {object} props
 * @param {object[]} props.listings basicListingSummary entries
 * @param {string} props.heading Section heading.
 * @param {string} [props.description] Section intro line.
 * @returns {import("react").ReactElement|null}
 */
export default function BasicListingCards({ listings, heading, description }) {
  if (!listings?.length) return null;
  return (
    <section aria-label={heading} className="mt-12">
      <h2 className="text-2xl font-bold text-ink">{heading}</h2>
      {description ? (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {listings.map((listing) => {
          // Image-dominant card language (owner direction
          // 2026-12-22): name plus ONE line only — brand/model for
          // products, else the summary's first line. The basic
          // label stays; source and full summary live on the
          // basic detail page.
          const line =
            listing.entityType === "product" && listing.brandName
              ? `${listing.brandName}${listing.model ? ` · ${listing.model}` : ""}`
              : listing.summary || null;
          // Brand basics show the real logo when a confirmed logo
          // media row was merged in; otherwise the honest initial
          // tile. Product basics have no image data yet.
          const logo =
            listing.entityType === "brand" ? brandLogoImage(listing) : null;
          return (
            <Link
              key={`${listing.entityType}-${listing.slug}`}
              href={listing.href}
              className="rounded-xl border border-dashed border-line bg-surface p-3 shadow-sm transition hover:border-brand hover:shadow-md"
            >
              {logo ? (
                <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-white p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo.src}
                    alt=""
                    loading="lazy"
                    className="max-h-full max-w-full object-contain"
                  />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="flex aspect-square w-full items-center justify-center rounded-lg bg-productImage text-5xl font-bold text-brand"
                >
                  {listing.name.charAt(0).toUpperCase()}
                </span>
              )}
              <h3 className="mt-3 line-clamp-2 min-h-10 text-base font-semibold leading-snug text-ink">
                {listing.name}
              </h3>
              {line ? (
                <p className="mt-1 truncate text-sm text-muted" title={line}>
                  {line}
                </p>
              ) : null}
              <p className="mt-2 truncate text-xs text-muted" title="Basic listing — detailed profile coming soon">
                <Badge>Basic listing</Badge>{" "}
                <span className="align-middle">Detailed profile coming soon</span>
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
