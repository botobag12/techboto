import Link from "next/link";
import Badge from "@/components/ui/Badge";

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
          const source = listing.sources?.[0];
          return (
            <Link
              key={`${listing.entityType}-${listing.slug}`}
              href={listing.href}
              className="rounded-xl border border-dashed border-line bg-surface p-5 shadow-sm transition hover:border-brand hover:shadow-md"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-xl font-bold text-brand"
              >
                {listing.name.charAt(0).toUpperCase()}
              </span>
              <p className="eyebrow mt-4">
                Basic listing — detailed profile coming soon
              </p>
              <h3 className="mt-1 text-lg font-bold">{listing.name}</h3>
              {listing.brandName && listing.entityType === "product" ? (
                <p className="mt-1 text-sm font-medium text-muted">
                  {listing.brandName}
                  {listing.model ? ` · ${listing.model}` : ""}
                </p>
              ) : null}
              {listing.summary ? (
                <p className="mt-2 line-clamp-3 text-sm text-muted">
                  {listing.summary}
                </p>
              ) : null}
              <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted">
                <Badge>Basic listing</Badge>
                {source ? (
                  <span>
                    Source: {source.title || "official website"}
                    {source.official ? " (official)" : ""}
                  </span>
                ) : null}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
