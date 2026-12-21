import { getDirectoryBrand } from "@/lib/directory/service";

/**
 * GET /api/v1/directory/brands/[slug]
 * Joined brand: Sanity detailed profile + Supabase catalogue +
 * approved basic listing. Basic listings are labelled tier=basic,
 * indexable=false. Staging candidates are never exposed here.
 */
export async function GET(_request, { params }) {
  const { slug } = await params;
  try {
    const brand = await getDirectoryBrand(slug);
    if (!brand) {
      return Response.json({ error: "Brand not found" }, { status: 404 });
    }
    return Response.json(
      { brand },
      {
        headers: {
          "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
          ...(brand.indexable ? {} : { "x-robots-tag": "noindex" }),
        },
      },
    );
  } catch {
    return Response.json({ error: "Directory unavailable" }, { status: 503 });
  }
}
