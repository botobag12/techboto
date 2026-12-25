import { getDirectoryCategories } from "@/lib/directory/service";
import { ECOSYSTEMS } from "@/lib/smart-home";
import { SITE } from "@/lib/site-config";

/** Categories are Sanity-dynamic with seed fallback. */
export async function GET() {
  const categories = await getDirectoryCategories();
  return Response.json({ categories, ecosystems: SITE.key === "smart-home" ? ECOSYSTEMS : [] });
}
