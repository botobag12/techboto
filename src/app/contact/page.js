import Image from "next/image";
import { SITE } from "@/lib/site-config";
import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

export const metadata = {
  title: "Contact TechBoto — Get in Touch",
  description:
    "Contact " + SITE.fullName + " by email, phone or WhatsApp — for questions, directory corrections, compatibility feedback or business inquiries.",
  alternates: {
    canonical: "/contact",
  },
};

const linkClass = "text-brand hover:underline";

/**
 * Contact page — the owner's contact options as icon links only,
 * the six contact categories, and guidance on what to write about.
 * The email address and phone number are reachable through the icon
 * links only; they are not printed as text on the page. No business
 * address, hours or company details are invented. There is no
 * contact form on this page (owner decision, 2026-12-11).
 * @returns {import("react").ReactElement}
 */
export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <p className="eyebrow mt-6">Contact</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">
        We&apos;re Here to Help.
      </h1>
      <p className="mt-4 leading-relaxed text-muted">
        Have a question about a {SITE.name.toLowerCase()} brand or product, need
        help understanding compatibility information, noticed an
        incorrect specification or a basic listing that should be
        corrected or removed, or want to discuss a potential
        collaboration? Get in touch with the {SITE.fullName}
        team. Brand owners may also write here about logo or image
        use — legitimate objections are acted on promptly.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <a
          href="mailto:rahathussain.projects@gmail.com"
          aria-label="Email TechBoto"
          className="flex flex-col items-center gap-2 rounded-lg border border-line bg-white p-5 text-center shadow-sm transition-colors hover:border-brand"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7 text-brand"
          >
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
          <span className="font-semibold text-ink">Email</span>
          <span className="text-sm text-muted">Write to us</span>
        </a>
        <a
          href="tel:+923315069439"
          aria-label="Call TechBoto"
          className="flex flex-col items-center gap-2 rounded-lg border border-line bg-white p-5 text-center shadow-sm transition-colors hover:border-brand"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7 text-brand"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span className="font-semibold text-ink">Phone</span>
          <span className="text-sm text-muted">Call us</span>
        </a>
        <a
          href="https://wa.me/923315069439"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Message TechBoto on WhatsApp"
          className="flex flex-col items-center gap-2 rounded-lg border border-line bg-white p-5 text-center shadow-sm transition-colors hover:border-brand"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-7 w-7 text-brand"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <span className="font-semibold text-ink">WhatsApp</span>
          <span className="text-sm text-muted">Message us</span>
        </a>
      </div>

      <figure className="mt-8">
        <Image
          src="/images/contact/contact-illustration.webp"
          alt="Minimal illustration of getting in touch: an envelope and chat bubbles in the TechBoto navy and white palette"
          width={2048}
          height={1152}
          className="w-full rounded-lg border border-line"
        />
      </figure>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        What to write about
      </h2>
      <ul className="mt-4 list-disc space-y-3 pl-6 leading-relaxed text-muted">
        <li>
          <strong className="text-ink">General questions.</strong>{" "}
          Questions about TechBoto and its features.
        </li>
        <li>
          <strong className="text-ink">Directory information.</strong>{" "}
          Questions about brand profiles, basic listings, product
          specifications, or logo and image provenance.
        </li>
        <li>
          <strong className="text-ink">Compatibility feedback.</strong>{" "}
          Reporting compatibility concerns, or asking about
          information displayed by the compatibility checker.
        </li>
        <li>
          <strong className="text-ink">Corrections and suggestions.</strong>{" "}
          Incorrect, incomplete or outdated website information.
          Corrections are checked against the manufacturer&apos;s own
          information before anything changes.
        </li>
        <li>
          <strong className="text-ink">
            Business and partnership inquiries.
          </strong>{" "}
          Relevant commercial, affiliate and collaboration inquiries.
          TechBoto has no affiliate relationships today — see the{" "}
          <Link href="/affiliate-disclosure" className={linkClass}>
            affiliate disclosure
          </Link>
          .
        </li>
        <li>
          <strong className="text-ink">Technical support.</strong>{" "}
          Issues using the website, comparing products or navigating
          its features.
        </li>
      </ul>

      <h2 className="mt-10 border-t border-line pt-8 text-2xl font-bold">
        More about TechBoto
      </h2>
      <p className="mt-4 leading-relaxed text-muted">
        Before writing, you may find your answer on the{" "}
        <Link href="/about" className={linkClass}>
          about page
        </Link>
        , which explains what TechBoto covers and how to use it, or in
        the{" "}
        <Link href="/guides" className={linkClass}>
          buying guides
        </Link>
        . How your message is handled is covered by the{" "}
        <Link href="/privacy-policy" className={linkClass}>
          privacy policy
        </Link>
        , and the rules for using the site are in the{" "}
        <Link href="/terms" className={linkClass}>
          terms &amp; conditions
        </Link>
        . How we keep product information accurate is in the{" "}
        <Link href="/data-accuracy" className={linkClass}>
          data accuracy policy
        </Link>
        , and how articles are written is in the{" "}
        <Link href="/editorial-policy" className={linkClass}>
          editorial policy
        </Link>
        .
      </p>
    </div>
  );
}
