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

/**
 * Design-system showcase (development reference only).
 * Renders every Phase 1 component so the system can be checked at
 * desktop, tablet and mobile widths. Not linked from the public site.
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
    </div>
  );
}
