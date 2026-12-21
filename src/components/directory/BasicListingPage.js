import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Badge from "@/components/ui/Badge";

/**
 * Shared page body for a human-approved basic listing (brand or
 * product), Menu Atlas model: clearly labelled as basic,
 * source-labelled, honest that the detailed profile is still
 * coming, and linking out to the official site in a new tab.
 * The route owns metadata (noindex, follow) and the
 * detailed-profile redirect; this component only renders the
 * approved basic facts it is given — nothing invented, no prices,
 * no compatibility verdict, no listing totals.
 *
 * @param {object} props
 * @param {object} props.listing normalised basic listing:
 *   { entityType, name, summary, brandName, model,
 *     productTypeSlug, ecosystems, countries,
 *     officialWebsiteUrl, sources }
 * @returns {import("react").ReactElement}
 */
export default function BasicListingPage({ listing }) {
  const isBrand = listing.entityType === "brand";
  const directoryHref = isBrand ? "/brands" : "/products";
  const directoryLabel = isBrand ? "Brands" : "Products";
  const facts = [
    !isBrand && listing.brandName ? ["Brand", listing.brandName] : null,
    !isBrand && listing.model ? ["Model", listing.model] : null,
    !isBrand && listing.productTypeSlug
      ? ["Type", listing.productTypeSlug.replace(/-/g, " ")]
      : null,
    listing.ecosystems?.length ? ["Ecosystems", listing.ecosystems.join(", ")] : null,
    listing.countries?.length
      ? [isBrand ? "Countries served" : "Countries available", listing.countries.join(", ")]
      : null,
  ].filter(Boolean);
  const sources = listing.sources ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: directoryLabel, href: directoryHref },
          { label: listing.name },
        ]}
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge tone="navy">Basic listing</Badge>
        <Badge>Detailed profile coming soon</Badge>
      </div>

      <h1 className="mt-3 text-3xl font-bold text-ink">{listing.name}</h1>

      <p className="mt-4 text-base leading-relaxed text-muted">
        {listing.summary ||
          `A basic listing for ${listing.name}. We have confirmed this ${
            isBrand ? "brand" : "product"
          } exists from the sources below, but we have not yet researched it in depth.`}
      </p>

      <section
        aria-label="About this basic listing"
        className="mt-8 rounded-lg border border-line bg-surface p-5"
      >
        <h2 className="text-lg font-semibold text-ink">Detailed profile coming soon</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This is a basic listing, not a full TechBoto profile.{" "}
          {isBrand
            ? "History, headquarters and verified products will be added once our detailed brand profile is researched and checked."
            : "Verified specifications, sources for every fact and a compatibility check will be added once our detailed product profile is researched and checked. Until then we make no compatibility claim for this product."}{" "}
          In the meantime, the official link and sources below are the places to confirm details.
        </p>
        {listing.officialWebsiteUrl ? (
          <p className="mt-4">
            <a
              href={listing.officialWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-brand hover:underline"
            >
              Visit the official {isBrand ? "website" : "product page"} (opens in a new tab) →
            </a>
          </p>
        ) : null}
      </section>

      {facts.length > 0 ? (
        <section aria-label="Known details" className="mt-8">
          <h2 className="text-lg font-semibold text-ink">Known details</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {facts.map(([label, value]) => (
              <div key={label} className="flex gap-4 py-3 text-sm">
                <dt className="w-44 shrink-0 font-medium text-ink">{label}</dt>
                <dd className="capitalize text-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section aria-label="Sources" className="mt-8">
        <h2 className="text-lg font-semibold text-ink">Sources</h2>
        {sources.length > 0 ? (
          <ul className="mt-3 space-y-2 text-sm">
            {sources.map((source) => (
              <li key={source.url} className="flex flex-wrap items-center gap-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-brand hover:underline"
                >
                  {source.title || source.url}
                </a>
                {source.official ? <Badge tone="navy">Official source</Badge> : null}
                {source.accessedAt ? (
                  <span className="text-muted">Checked {String(source.accessedAt).slice(0, 10)}</span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">
            Sources for this listing will be added with the detailed profile.
          </p>
        )}
        <p className="mt-4 text-sm text-muted">
          TechBoto is independent. Official links go to the manufacturer&apos;s own site.
        </p>
      </section>

      <p className="mt-10 border-t border-line pt-5 text-sm">
        <Link href={directoryHref} className="font-medium text-brand hover:underline">
          Browse all {directoryLabel.toLowerCase()} with detailed profiles →
        </Link>
      </p>
    </div>
  );
}
