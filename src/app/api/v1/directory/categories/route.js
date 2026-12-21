import { getDirectoryCategories } from "@/lib/directory/service";
import { ECOSYSTEMS } from "@/lib/smart-home";

/**
 * GET /api/v1/directory/categories
 * Dynamic smart-home taxonomy: Sanity smartHomeCategory documents
 * merged over the seed types. Publish in Studio, appears here.
 */
export async function GET() {
  const categories = await getDirectoryCategories();
  return Response.json({ categories, ecosystems: ECOSYSTEMS });
}
