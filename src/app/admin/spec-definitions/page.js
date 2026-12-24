import Link from "next/link";
import { Suspense } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { listAdminSpecDefinitions } from "@/lib/admin/specs";
import { ADMIN_PAGE_SIZE } from "@/lib/admin/products";
import { getAdminReferenceData } from "@/lib/admin/products";
import { adminSpecListSchema } from "@/lib/admin/validation";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import AdminSiteSelector from "@/components/admin/AdminSiteSelector";
import { adminSiteHref, resolveAdminSite } from "@/lib/admin/sites";

/**
 * Admin specification-definition list (Phase 4, slice 2).
 *
 * Server-side search (key/label/area) and product-type filter,
 * paginated — the same pattern as the admin product list. The
 * listing reads searchParams, so it lives behind a Suspense
 * boundary (the Phase 3 pattern).
 * @returns {import("react").JSX.Element}
 */
export const metadata = {
  title: "Spec definitions | TechBoto Admin",
};

const DATA_TYPE_TONE = {
  text: "neutral",
  number: "neutral",
  boolean: "neutral",
  enum: "navy",
  date: "neutral",
  list: "navy",
};

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
async function SpecDefinitionList({ searchParams }) {
  const parsed = adminSpecListSchema.safeParse(await searchParams);
  const site = resolveAdminSite((await searchParams)?.site);
  const filters = parsed.success
    ? {
        site: site.slug,
        categorySlug: site.slug,
        q: parsed.data.q,
        productTypeId: parsed.data.product_type_id ?? "",
        page: parsed.data.page,
      }
    : { site: site.slug, categorySlug: site.slug, q: "", productTypeId: "", page: 1 };

  let result = null;
  let loadError = null;
  let productTypes = [];
  try {
    const client = getSupabaseAdminClient();
    const [list, reference] = await Promise.all([
      listAdminSpecDefinitions(client, { ...filters, perPage: ADMIN_PAGE_SIZE }),
      getAdminReferenceData(client, { categorySlug: site.slug }),
    ]);
    result = list;
    productTypes = reference.productTypes;
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Unknown error.";
  }

  if (!result) {
    return (
      <EmptyState
        title="Definition list unavailable"
        description={`The list could not load: ${loadError}`}
      />
    );
  }

  const typeName = (id) =>
    productTypes.find((type) => type.id === id)?.name ?? "—";

  const buildHref = (page) => {
    const params = new URLSearchParams();
    params.set("site", filters.site);
    if (filters.q) params.set("q", filters.q);
    if (filters.productTypeId) params.set("product_type_id", filters.productTypeId);
    if (page > 1) params.set("page", String(page));
    const query = params.toString();
    return query ? `/admin/spec-definitions?${query}` : "/admin/spec-definitions";
  };

  if (result.total === 0) {
    return (
      <EmptyState
        title="No definitions found"
        description={
          filters.q || filters.productTypeId
            ? "Nothing matches these filters — clear them or add a definition."
            : "No specification definitions exist yet. Add the first one for a product type."
        }
        action={<Button href={adminSiteHref("/admin/spec-definitions/new", site.slug)}>Add definition</Button>}
      />
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-muted">
        {result.total} definition{result.total === 1 ? "" : "s"} · page{" "}
        {result.page} of {result.totalPages}
      </p>
      <Table
        caption="Specification definitions"
        headers={["Key", "Label", "Type", "Area", "Product type", ""]}
        rows={result.definitions.map((definition) => [
          <span key="key" className="font-medium text-ink">
            {definition.key}
          </span>,
          definition.label,
          <Badge
            key="type"
            tone={DATA_TYPE_TONE[definition.data_type] ?? "neutral"}
          >
            {definition.data_type}
            {definition.data_type === "list" && definition.list_element_type
              ? ` (${definition.list_element_type})`
              : ""}
          </Badge>,
          definition.area,
          typeName(definition.product_type_id),
          <Link
            key="edit"
            href={`/admin/spec-definitions/${definition.id}`}
            className="text-sm text-brand hover:underline"
          >
            Edit
          </Link>,
        ])}
      />
      <div className="mt-4">
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          buildHref={buildHref}
        />
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {Promise<object>} props.searchParams
 * @returns {Promise<import("react").JSX.Element>}
 */
export default async function AdminSpecDefinitionsPage({ searchParams }) {
  const site = resolveAdminSite((await searchParams)?.site);
  let productTypes = [];
  try {
    const reference = await getAdminReferenceData(getSupabaseAdminClient(), { categorySlug: site.slug });
    productTypes = reference.productTypes;
  } catch {
    productTypes = [];
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h2 className="text-xl font-semibold text-ink">{site.name} spec definitions</h2><p className="mt-1 text-sm text-muted">Filtered to this website section only.</p></div>
        <Button href={adminSiteHref("/admin/spec-definitions/new", site.slug)}>Add definition</Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Definitions are the catalogue&apos;s schema: which specs exist for a
        product type, their data type and display rules. Key, product type
        and data type never change after creation.
      </p>

      <AdminSiteSelector currentSite={site.slug} basePath="/admin/spec-definitions" />
      <form
        method="get"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface p-4"
      >
        <input type="hidden" name="site" value={site.slug} />
        <div className="min-w-48 flex-1">
          <label htmlFor="admin-q" className="mb-1 block text-sm font-medium text-ink">
            Search
          </label>
          <input
            id="admin-q"
            name="q"
            type="search"
            placeholder="Key, label or area"
            className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-type" className="mb-1 block text-sm font-medium text-ink">
            Product type
          </label>
          <select
            id="admin-type"
            name="product_type_id"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All</option>
            {productTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6">
        <Suspense
          fallback={<p className="text-sm text-muted">Loading definitions…</p>}
        >
          <SpecDefinitionList searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
