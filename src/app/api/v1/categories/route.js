import { getDirectoryCategories } from "@/lib/directory/service";
import { ECOSYSTEMS } from "@/lib/smart-home";

/** Categories are Sanity-dynamic (smartHomeCategory) with seed fallback. */
export async function GET() {
  const categories = await getDirectoryCategories();
  return Response.json({ categories, ecosystems: ECOSYSTEMS });
}
