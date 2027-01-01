import Link from "next/link";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import Badge from "@/components/ui/Badge";
import DirectoryProfileSections from "@/components/directory/DirectoryProfileSections";
import { sanityImageUrl } from "@/lib/sanity/images";
import { productImageObjectPosition } from "@/lib/products/media";
import CompatibilityModal from "@/components/compatibility/CompatibilityModal";
import { getSmartHomeWorkflow } from "@/lib/compatibility/smart-home";
import { getNasStorageWorkflow } from "@/lib/compatibility/nas-storage";
import { SITE, IS_NAS_SITE } from "@/lib/site-config";
import ProductEnhancement from "@/components/products/ProductEnhancement";

/**
 * Detailed product page for a published Sanity productProfile that
 * has graduated from a basic listing before (or without) a Supabase
 * catalogue row. The profile carries the researched editorial,
 * official-source specifications, compatibility notes and image
 * provenance; it never invents a compatibility verdict — missing
 * structured compatibility information stays Unknown.
 *
 * @param {object} props
 * @param {object} props.profile Published Sanity productProfile.
 * @returns {import("react").ReactElement}
 */
export default function SanityProductProfilePage({ profile }) {
  const imageSrc = sanityImageUrl(profile.featuredImage, { width: 1200 });
  const provenance = profile.featuredImageProvenance;
  const facts = [
    profile.modelNumber ? ["Model", profile.modelNumber] : null,
    profile.productTypeSlug
      ? ["Type", profile.productTypeSlug.replace(/-/g, " ")]
      : null,
    profile.protocols?.length ? ["Protocols", profile.protocols.join(", ")] : null,
    profile.ecosystems?.length
      ? ["Ecosystems", profile.ecosystems.join(", ")]
      : null,
    profile.countriesAvailable?.length
      ? ["Countries available", profile.countriesAvailable.join(", ")]
      : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          ...(profile.brandSlug
            ? [{ label: "Brand", href: `/brands/${profile.brandSlug}` }]
            : []),
          { label: profile.title },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <figure>
          {imageSrc ? (
            <>
              <div className="overflow-hidden rounded-xl border border-brand/20 bg-productImage shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt={profile.featuredImage?.alt || `${profile.title} product image`}
                  className="aspect-[4/3] w-full object-cover"
                  style={{
                    objectPosition: productImageObjectPosition(profile.featuredImage),
                  }}
                />
              </div>
              {provenance?.sourceName || provenance?.attributionText ? (
                <figcaption className="mt-2 text-xs text-muted">
                  {provenance.attributionText ||
                    `Image: ${provenance.sourceName}. Used editorially to identify the product.`}
                </figcaption>
              ) : null}
            </>
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-brand/30 bg-productImage px-4 text-center text-muted">
              Product image not yet available
            </div>
          )}
        </figure>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {profile.brandSlug ? (
              <Link
                href={`/brands/${profile.brandSlug}`}
                className="text-sm font-medium capitalize text-brand hover:underline"
              >
                {profile.brandSlug.replace(/-/g, " ")}
              </Link>
            ) : null}
            <Badge tone="navy">Detailed profile</Badge>
            {profile.verificationStatus ? (
              <Badge>{profile.verificationStatus}</Badge>
            ) : null}
          </div>
          <h1 className="mt-3 text-3xl font-bold text-ink md:text-4xl">
            {profile.title}
          </h1>
          {profile.summary ? (
            <p className="mt-4 text-lg leading-relaxed text-muted">
              {profile.summary}
            </p>
          ) : null}
          {facts.length ? (
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-4 py-3 text-sm">
                  <dt className="w-44 shrink-0 font-medium text-ink">{label}</dt>
                  <dd className="capitalize text-muted">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div className="mt-6">
            <CompatibilityModal
              product={{ slug: profile.slug, name: profile.title, image: imageSrc ? { src: imageSrc, alt: profile.featuredImage?.alt || profile.title } : null }}
              categoryId={SITE.categorySlug}
              workflow={IS_NAS_SITE ? getNasStorageWorkflow(profile.productTypeSlug) : getSmartHomeWorkflow(profile.productTypeSlug)}
              deviceProfiles={[]}
              rulesExist
            />
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted">
            Compatibility notes below explain requirements and limits. Where
            structured compatibility information is missing, TechBoto keeps the
            result Unknown rather than assuming this product will work in your
            {IS_NAS_SITE ? "setup." : "home."}
          </p>
        </div>
      </div>

      <DirectoryProfileSections profile={profile} name={profile.title} />
      <ProductEnhancement slug={profile.slug} name={profile.title} />
    </div>
  );
}
