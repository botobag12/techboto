import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Contact",
  description:
    "How to get in touch with TechBoto while the platform is being built.",
  alternates: {
    canonical: "/contact",
  },
};

/**
 * Contact page — honest about the current state: the platform is in
 * development and there is no published contact address or contact
 * form yet. No email address is invented here; the form and the
 * report-incorrect-information flow arrive with user accounts in
 * Phase 8.
 * @returns {import("react").ReactElement}
 */
export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <p className="eyebrow mt-6">Contact</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Contact</h1>

      <p className="mt-4 leading-relaxed text-muted">
        TechBoto is still being built, and there is no contact form or
        published contact address yet. A contact form and a way to
        report incorrect product information will be added with user
        accounts, once the product catalogue is live.
      </p>
      <p className="mt-4 leading-relaxed text-muted">
        In the meantime, you can explore the catalogue:{" "}
        <Link href="/categories" className="text-brand hover:underline">
          browse all categories
        </Link>{" "}
        or{" "}
        <Link href="/search" className="text-brand hover:underline">
          search for a product
        </Link>
        . The{" "}
        <Link href="/methodology" className="text-brand hover:underline">
          methodology page
        </Link>{" "}
        explains how the product data is gathered and checked.
      </p>
    </div>
  );
}
