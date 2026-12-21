import { getDirectoryProduct } from "@/lib/directory/service";

/**
 * GET /api/v1/directory/products/[slug]
 * Joined product: Sanity detailed profile + Supabase specs/sources
 * + compatibility summary. Without a user setup the compatibility
 * status is honestly `unknown`; POST a setup to evaluate.
 */
export async function GET(_request, { params }) {
  const { slug } = await params;
  try {
    const product = await getDirectoryProduct(slug);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json(
      { product },
      {
        headers: {
          "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
          ...(product.indexable ? {} : { "x-robots-tag": "noindex" }),
        },
      },
    );
  } catch {
    return Response.json({ error: "Directory unavailable" }, { status: 503 });
  }
}

/**
 * POST /api/v1/directory/products/[slug] { deviceSpecs }
 * Same joined product, with the deterministic compatibility engine
 * evaluated against the caller's setup. Nothing is stored.
 */
export async function POST(request, { params }) {
  const { slug } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }
  const deviceSpecs =
    body?.deviceSpecs && typeof body.deviceSpecs === "object" && !Array.isArray(body.deviceSpecs)
      ? body.deviceSpecs
      : null;
  if (!deviceSpecs) {
    return Response.json({ error: "deviceSpecs object is required." }, { status: 400 });
  }
  try {
    const product = await getDirectoryProduct(slug, { deviceSpecs });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json({ product });
  } catch {
    return Response.json({ error: "Directory unavailable" }, { status: 503 });
  }
}
