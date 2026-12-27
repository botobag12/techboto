/**
 * Copy pre-rendered Next.js HTML shells into public/__static so
 * Workers Static Assets can serve them via static-first delivery.
 *
 * Scope is deliberately narrow: only routes Next.js already
 * prerenders as static HTML in .next/server/app. Dynamic routes,
 * search, compare, admin, auth and APIs are never copied.
 * Catalogue detail pages are copied only when generateStaticParams
 * actually prerendered them in this build (build-time Supabase /
 * Sanity / NAS seed availability decides that); missing pages fall
 * through to vinext at runtime.
 *
 * Run after `npm run build`, before the vinext deploy build, in an
 * environment where the target site's data sources are configured.
 * Generated files are gitignored build artefacts, not source.
 */
import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

const sourceRoot = path.resolve(".next/server/app");
const targetRoot = path.resolve("public/__static");
const skip = new Set(["_global-error.html", "_not-found.html"]);
const skipPrefixes = ["admin/", "auth/", "studio/", "design-system/"];

async function walk(dir, base = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await walk(path.join(dir, entry.name), rel));
    else if (entry.name.endsWith(".html")) files.push(rel);
  }
  return files;
}

try {
  await stat(sourceRoot);
} catch {
  console.error("No .next/server/app build output. Run npm run build first.");
  process.exit(1);
}

await rm(targetRoot, { recursive: true, force: true });
await mkdir(targetRoot, { recursive: true });

let copied = 0;
let bytes = 0;
for (const rel of await walk(sourceRoot)) {
  if (skip.has(rel)) continue;
  if (skipPrefixes.some((p) => rel.startsWith(p))) continue;
  const from = path.join(sourceRoot, rel);
  const to = path.join(targetRoot, rel);
  await mkdir(path.dirname(to), { recursive: true });
  await cp(from, to);
  bytes += (await stat(to)).size;
  copied += 1;
}
console.log(`Static assets: ${copied} HTML files, ${(bytes / 1024).toFixed(0)} KiB -> public/__static`);
console.log("Note: HTML references /_next/static/* chunks; verify those assets exist in the deployed Worker before enabling static-first in production.");
