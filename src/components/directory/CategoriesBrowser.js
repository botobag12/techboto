"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site-config";
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import {
  buildListingHref,
  parseListingFilters,
} from "@/lib/directory/listing-filters";

/**
 * Category search for /categories. The server renders every
 * category into the ISR shell (SEO content and internal links);
 * this component reads the shareable ?q= filter in the browser
 * and narrows the grid client-side — the taxonomy is small and
 * static, so no API round trip is needed and repeat visits serve
 * the cached shell instead of a dynamic render.
 * @param {object} props
 * @param {Array<[string, string, string]>} props.types
 *   [slug, name, description] rows.
 * @returns {import("react").ReactElement}
 */
export default function CategoriesBrowser({ types }) {
  const [q, setQ] = useState("");

  useEffect(() => {
    const fromUrl = () => {
      const params = Object.fromEntries(
        new URLSearchParams(window.location.search),
      );
      setQ(parseListingFilters(params).q);
    };
    fromUrl();
    window.addEventListener("popstate", fromUrl);
    return () => window.removeEventListener("popstate", fromUrl);
  }, []);

  function navigate(nextQ) {
    setQ(nextQ);
    const href = nextQ
      ? `/categories?q=${encodeURIComponent(nextQ)}`
      : "/categories";
    window.history.pushState(null, "", href);
  }

  const needle = q.toLowerCase();
  const shown = types.filter(
    ([slug, name, description]) =>
      !needle || `${slug} ${name} ${description}`.toLowerCase().includes(needle),
  );
  const empty = parseListingFilters({});

  return (
    <div>
      <form
        method="get"
        action="/categories"
        className="mt-6 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-sm sm:flex-row"
        aria-label="Search categories"
        onSubmit={(event) => {
          event.preventDefault();
          const params = Object.fromEntries(
            new FormData(event.currentTarget),
          );
          navigate(parseListingFilters(params).q);
        }}
      >
        <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-muted">
          Search categories
          <input
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            placeholder={SITE.key === "nas-storage" ? "e.g. NAS, NVMe, RAID" : "e.g. locks, lighting, cameras"}
            inputMode="search"
            className="w-full rounded-md border border-line px-3 py-2 text-base text-ink"
          />
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="btn-primary px-5 py-2">Search</button>
          {q ? (
            <Link
              href="/categories"
              className="btn-secondary px-4 py-2"
              onClick={(event) => {
                event.preventDefault();
                navigate("");
              }}
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>
      {shown.length ? (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {shown.map(([slug, name, description]) => (
            <Link
              key={slug}
              href={buildListingHref("/products", empty, { type: slug })}
              className="rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand hover:shadow-md"
            >
              <p className="eyebrow">{SITE.name}</p>
              <h2 className="mt-2 text-lg font-bold text-ink">{name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              <p className="mt-4 text-sm font-medium text-brand">
                Browse {name.toLowerCase()} →
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No categories match"
            description={`Try another word, or browse all ${SITE.name.toLowerCase()} products with filters.`}
          />
        </div>
      )}
    </div>
  );
}
