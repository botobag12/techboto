"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * SearchBar — submits to /search?q=…. A plain form submit keeps it
 * working without JavaScript; with JavaScript it navigates client-side.
 * @param {object} props
 * @param {string} [props.placeholder]
 * @param {string} [props.defaultValue]
 * @param {boolean} [props.autoFocus]
 * @param {string} [props.id] Input id — pass a distinct one when a page
 *   renders a second search bar alongside the header's, so ids stay unique.
 * @returns {import("react").ReactElement}
 */
export default function SearchBar({
  placeholder = "Search products, brands and guides…",
  defaultValue = "",
  autoFocus = false,
  id = "site-search",
}) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  const onSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <form role="search" onSubmit={onSubmit} className="flex w-full gap-2">
      <label htmlFor={id} className="sr-only">
        Search TechBoto
      </label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full rounded-md border border-line bg-white px-4 py-2.5 text-base text-ink shadow-sm placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
      <button
        type="submit"
        className="shrink-0 rounded-md bg-brand px-4 py-2.5 font-medium text-white shadow-sm hover:bg-brand-dark"
      >
        Search
      </button>
    </form>
  );
}
