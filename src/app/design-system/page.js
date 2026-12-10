"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Tabs from "@/components/ui/Tabs";
import Modal from "@/components/ui/Modal";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import SearchBar from "@/components/layout/SearchBar";
import StatusBadge from "@/components/compatibility/StatusBadge";
import ProductCard from "@/components/products/ProductCard";
import CategoryCard from "@/components/products/CategoryCard";
import SpecTable from "@/components/products/SpecTable";
import NoProductsYet from "@/components/products/NoProductsYet";
import CategoryFilters from "@/components/products/CategoryFilters";

// Sample data for the Phase 3 components below. Design reference
// only — clearly labelled, and not a real product listing.
const SAMPLE_PRODUCT = {
  id: "sample",
  name: "Example USB-C Dock",
  model: "EX-100",
  slug: "example-usb-c-dock",
  tagline: "Sample product for the design system only — not a real listing.",
  price_position: "cheaper",
  verification_status: "verified",
  brands: { name: "Example Brand", slug: "example-brand" },
};

const SAMPLE_DEFINITIONS = [
  { key: "host", label: "Host connection", area: "Connectivity", unit: null },
  { key: "usb", label: "USB standard", area: "Connectivity", unit: null },
  { key: "power", label: "Power delivery", area: "Power", unit: "W" },
  { key: "weight", label: "Weight", area: "Physical", unit: "g" },
];

const SAMPLE_SPEC_VALUES = {
  host: "USB-C",
  usb: "USB 3.2 Gen 2",
  power: "100",
  weight: null,
};

// The five real categories (slugs, names, descriptions from the seed
// data) — design reference only; the live pages read them from
// Supabase. Thumbnails are the real category images.
const SAMPLE_CATEGORIES = [
  {
    id: "sample-photography",
    name: "Photography and Camera Equipment",
    slug: "photography",
    short_name: "Photography",
    description:
      "Cameras, lenses and photography equipment — compare specs and check compatibility with your existing kit.",
  },
  {
    id: "sample-accessories",
    name: "Computer Accessories and Connectivity",
    slug: "computer-accessories",
    short_name: "Computer Accessories",
    description:
      "USB-C hubs, Thunderbolt docks, chargers, cables, adapters and connectivity accessories.",
  },
  {
    id: "sample-nas",
    name: "NAS, Storage and Home Servers",
    slug: "nas-storage",
    short_name: "NAS & Storage",
    description:
      "NAS devices, drives, SSDs and home servers — compare bays, interfaces and RAID support.",
  },
  {
    id: "sample-assistive",
    name: "Assistive Technology",
    slug: "assistive-technology",
    short_name: "Assistive Tech",
    description:
      "Communication devices, specialist input devices and accessibility equipment.",
  },
  {
    id: "sample-smart-home",
    name: "Smart Home Technology",
    slug: "smart-home",
    short_name: "Smart Home",
    description:
      "Sensors, switches, hubs and lighting — check protocols, Matter support and ecosystem fit.",
  },
];

/**
 * Design-system showcase (development reference only).
 * Renders every Phase 1 component so the system can be checked at
 * desktop, tablet and mobile widths. Admin-only: the layout gates
 * this page behind the same admin guard as /admin, so it is never
 * publicly reachable — it contains fake sample products. Not linked
 * from the public site, and noindex/robots-disallowed.
 * @returns {import("react").ReactElement}
 */
export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Design system</h1>
      <p className="mt-2 text-muted">
        TechBoto Phase 1 components. Green, red, amber and slate appear
        only for compatibility statuses.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Buttons</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Badges</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge>Neutral</Badge>
          <Badge tone="navy">Navy</Badge>
          <Badge tone="green">Green</Badge>
          <Badge tone="red">Red</Badge>
          <Badge tone="amber">Amber</Badge>
          <Badge tone="slate">Slate</Badge>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Compatibility statuses</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status="compatible" />
          <StatusBadge status="conditional" />
          <StatusBadge status="incompatible" />
          <StatusBadge status="unknown" />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Cards</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Card
            title="Photography and Camera Equipment"
            description="Cameras, lenses and photography equipment — compare specs and check compatibility with your existing kit."
          />
          <Card
            title="Smart Home Technology"
            description="Sensors, switches, hubs and lighting — check protocols, Matter support and ecosystem fit."
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Table</h2>
        <div className="mt-4">
          <Table
            caption="Example specification comparison"
            headers={["Specification", "Camera A", "Camera B"]}
            rows={[
              ["Resolution", "24.2 MP", "33.0 MP"],
              ["Sensor size", "Full-frame", "APS-C"],
              ["Battery life (CIPA)", "470 shots", "580 shots"],
              ["Weight", "658 g", "516 g"],
            ]}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Tabs</h2>
        <div className="mt-4">
          <Tabs
            items={[
              { id: "specs", label: "Specifications", content: <p>Specification content goes here.</p> },
              { id: "sources", label: "Sources", content: <p>Source list goes here.</p> },
              { id: "media", label: "Media", content: <p>Media gallery goes here.</p> },
            ]}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Modal</h2>
        <div className="mt-4">
          <Button onClick={() => setModalOpen(true)}>Open dialog</Button>
          <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Example dialog">
            <p>
              This is the modal component. It closes on Escape, on the
              overlay click, or on the close button.
            </p>
          </Modal>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Pagination</h2>
        <div className="mt-4">
          <Pagination page={3} totalPages={12} buildHref={(p) => `/design-system?page=${p}`} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Empty state</h2>
        <div className="mt-4">
          <EmptyState
            title="No products yet"
            description="Products will appear here once the catalogue is populated."
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Breadcrumbs</h2>
        <div className="mt-4">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Categories", href: "/categories" },
              { label: "Photography" },
            ]}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Search bar</h2>
        <div className="mt-4 max-w-xl">
          <SearchBar />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Product card</h2>
        <p className="mt-2 text-sm text-muted">
          Sample data — design reference only, not a real product.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ProductCard product={SAMPLE_PRODUCT} />
          <ProductCard
            product={{
              ...SAMPLE_PRODUCT,
              id: "sample-2",
              name: "Example USB-C Dock Pro",
              model: "EX-200",
              slug: "example-usb-c-dock-pro",
              price_position: "more_expensive",
              verification_status: "pending",
            }}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Category cards</h2>
        <p className="mt-2 text-sm text-muted">
          Sample data — design reference only. Thumbnails are the real
          category images from public/images/categories/.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_CATEGORIES.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Specification table</h2>
        <p className="mt-2 text-sm text-muted">
          Sample data — design reference only. A missing value renders as
          “Not specified”.
        </p>
        <div className="mt-4">
          <SpecTable
            definitions={SAMPLE_DEFINITIONS}
            values={SAMPLE_SPEC_VALUES}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">No products yet</h2>
        <div className="mt-4">
          <NoProductsYet categoryName="Photography" />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Category filters</h2>
        <div className="mt-4">
          <CategoryFilters
            productTypes={[
              { id: "1", slug: "usb-c-docks", name: "USB-C docks" },
              { id: "2", slug: "cables", name: "Cables" },
            ]}
            activeType=""
            sort="newest"
            basePath="/categories/computer-accessories"
          />
        </div>
      </section>
    </div>
  );
}
