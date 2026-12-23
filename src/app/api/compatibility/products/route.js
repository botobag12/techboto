import {
  loadCompatibilityCatalogue,
  loadCompatibilityProductBySlug,
  loadCompatibilityProductIndex,
} from "@/lib/compatibility/product-catalogue";
import {
  compatibilityPickerListView,
  parseCompatibilityProductQuery,
  searchCompatibilityProducts,
} from "@/lib/compatibility/picker";

/**
 * Public compatibility picker list.
 *
 * GET /api/compatibility/products?q=&type=all&limit=48&offset=0
 * GET /api/compatibility/products?slug=<product-slug>  (share link)
 * GET /api/compatibility/products?view=index  (slim local-search index)
 *
 * Returns picker fields only (identity, brand/type, thumbnail and
 * the selected-product summary) — never exact prices or private
 * data. Identical GETs are daily-cacheable; the underlying Sanity
 * and public Supabase reads are also daily data-cached. Limit is
 * capped at one picker page to bound response size and abuse.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export async function GET(request) {
  const parsed = parseCompatibilityProductQuery(
    new URL(request.url).searchParams,
  );
  if (!parsed.ok) {
    return Response.json(
      { ok: false, error: parsed.error },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    if (parsed.view === "index") {
      const index = await loadCompatibilityProductIndex();
      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control":
          "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
        ETag: index.etag,
      };
      if (request.headers.get("if-none-match") === index.etag) {
        return new Response(null, { status: 304, headers });
      }
      return new Response(index.body, { headers });
    }
    if (parsed.slug) {
      const product = await loadCompatibilityProductBySlug(parsed.slug);
      if (!product) {
        return Response.json(
          { ok: false, error: "Product not found." },
          { status: 404, headers: { "Cache-Control": "no-store" } },
        );
      }
      return Response.json(
        { ok: true, product },
        {
          headers: {
            "Cache-Control":
              "public, max-age=86400, s-maxage=86400, stale-while-revalidate=3600",
          },
        },
      );
    }
    const catalogue = await loadCompatibilityCatalogue();
    const result = searchCompatibilityProducts(
      catalogue.products,
      parsed,
      { presorted: true, typeOptions: catalogue.typeOptions },
    );
    return Response.json(
      {
        ok: true,
        products: result.products.map(compatibilityPickerListView),
        total: result.total,
        typeOptions: result.typeOptions,
        limit: parsed.limit,
        offset: parsed.offset,
        hasMore: result.hasMore,
      },
      {
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=86400, stale-while-revalidate=3600",
        },
      },
    );
  } catch (error) {
    console.error("compatibility product list failed:", error);
    return Response.json(
      { ok: false, error: "Products could not be loaded." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
