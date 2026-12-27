/**
 * Copy pre-rendered Next.js HTML into public/__static so Workers
 * Static Assets can serve it via static-first delivery, with a
 * manifest, asset-reference validation and incremental mode.
 *
 * Scope is deliberately narrow: only routes Next.js already
 * prerenders as static HTML in .next/server/app. Dynamic routes,
 * search, compare, admin, auth and APIs are never copied.
 * Catalogue detail pages are copied only when generateStaticParams
 * actually prerendered them in this build (build-time Supabase /
 * Sanity availability decides that); missing pages fall through to
 * vinext at runtime. Nothing is invented and no seed fallback is
 * silently treated as the real catalogue: --require-catalogue
 * fails the run unless Supabase build configuration is present and
 * product, brand and category detail pages were prerendered.
 *
 * Usage (after `npm run build`, before the vinext deploy build):
 *   node scripts/generate-static-assets.mjs
 *   node scripts/generate-static-assets.mjs --require-catalogue
 *   node scripts/generate-static-assets.mjs --only=/products/<slug>,/brands/<slug>
 *   node scripts/generate-static-assets.mjs --version=<publish-id>
 *
 * --only is the incremental path: it replaces just the named
 * routes' assets (and removes an asset whose source HTML vanished,
 * e.g. an unpublished product) and merges the manifest, so one
 * product update never regenerates the whole catalogue.
 * --version writes under public/__static/<version>/ to pair with
 * the TECHBOTO_STATIC_VERSION Worker variable for atomic
 * generation switching instead of cache purging.
 *
 * Generated files are gitignored build artefacts, not source.
 */
import { createHash } from "node:crypto";
import { access, cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const argValue = (name) => {
  const hit = args.find((a) => a.startsWith(`${name}=`));
  return hit ? hit.slice(name.length + 1) : null;
};
const only = argValue("--only")?.split(",").map((s) => s.trim()).filter(Boolean) ?? null;
const version = (argValue("--version") || "").replace(/[^a-zA-Z0-9._-]/g, "");
const requireCatalogue = args.includes("--require-catalogue");

const sourceRoot = path.resolve(".next/server/app");
const staticRoot = path.resolve(".next/static");
const publicRoot = path.resolve("public");
const targetRoot = version
  ? path.join(publicRoot, "__static", version)
  : path.join(publicRoot, "__static");
const skip = new Set(["_global-error.html", "_not-found.html"]);
const skipPrefixes = ["admin/", "auth/", "studio/", "design-system/", "search", "compare"];

/**
 * @param {string} p
 * @returns {Promise<boolean>}
 */
async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

/**
 * @param {string} dir
 * @param {string} [base]
 * @returns {Promise<string[]>}
 */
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

/**
 * Route for a prerendered HTML relative path.
 * @param {string} rel
 * @returns {string}
 */
function routeFor(rel) {
  const noExt = rel.replace(/\.html$/, "");
  return noExt === "index" ? "/" : `/${noExt}`;
}

/**
 * Relative HTML path for a public route.
 * @param {string} route
 * @returns {string}
 */
function relFor(route) {
  const clean = route === "/" ? "index" : route.replace(/^\//, "").replace(/\/$/, "");
  return `${clean}.html`;
}

/**
 * Validate one HTML file: title present, every /_next/static/*
 * chunk and local image reference resolves to a real file, and
 * collect internal links for reporting. External images (Sanity /
 * manufacturer CDNs) are recorded, not fetched: generation must
 * not fan out to third parties.
 * @param {string} rel
 * @returns {Promise<object>}
 */
async function validateHtml(rel) {
  const html = await readFile(path.join(sourceRoot, rel), "utf8");
  const problems = [];
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push("missing <title>");
  if (!/<h1[\s>]/.test(html)) problems.push("missing <h1>");
  const refs = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)].map((m) => m[1]);
  const chunks = [...new Set(refs.filter((r) => r.startsWith("/_next/static/")))];
  for (const chunk of chunks) {
    const onDisk = path.join(staticRoot, chunk.replace("/_next/static/", ""));
    if (!(await exists(onDisk))) problems.push(`missing chunk ${chunk}`);
  }
  const localImages = [...new Set(refs.filter((r) => /\.(?:png|jpe?g|webp|avif|svg|gif|ico)$/i.test(r) && !r.startsWith("/_next/")))];
  for (const img of localImages) {
    if (!(await exists(path.join(publicRoot, img)))) problems.push(`missing local image ${img}`);
  }
  const internalLinks = [...new Set(refs.filter((r) => !r.includes(".") && !r.startsWith("/_next/")))];
  const externalImages = [...new Set(
    [...html.matchAll(/src="(https?:\/\/[^"]+)"/g)].map((m) => m[1]),
  )].length;
  return { html, problems, chunks: chunks.length, internalLinks, externalImages };
}

try {
  await stat(sourceRoot);
} catch {
  console.error("No .next/server/app build output. Run npm run build first.");
  process.exit(1);
}

if (requireCatalogue) {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  if (!configured) {
    console.error(
      "--require-catalogue: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY " +
      "not set for this build. Refusing to treat seed/empty output as the catalogue.",
    );
    process.exit(1);
  }
}

const allRel = (await walk(sourceRoot)).filter(
  (rel) => !skip.has(rel) && !skipPrefixes.some((p) => rel === p || rel.startsWith(p)),
);
const byRoute = new Map(allRel.map((rel) => [routeFor(rel), rel]));

const counts = { products: 0, brands: 0, categories: 0, blog: 0, other: 0 };
for (const route of byRoute.keys()) {
  if (/^\/products\/.+/.test(route)) counts.products += 1;
  else if (/^\/brands\/.+/.test(route)) counts.brands += 1;
  else if (/^\/categories\/.+/.test(route)) counts.categories += 1;
  else if (/^\/blog\/.+/.test(route)) counts.blog += 1;
  else counts.other += 1;
}
console.log(`Prerendered routes: ${JSON.stringify(counts)} total=${byRoute.size}`);

if (requireCatalogue && (counts.products === 0 || counts.brands === 0 || counts.categories === 0)) {
  console.error(
    "--require-catalogue: product/brand/category detail pages were not prerendered. " +
    "Build-time Supabase data did not reach generateStaticParams; not copying a shell-only set.",
  );
  process.exit(1);
}

const manifestPath = path.join(targetRoot, "manifest.json");
let manifest = { version: version || null, generatedAt: null, routes: {} };
if (only && await exists(manifestPath)) {
  try { manifest = JSON.parse(await readFile(manifestPath, "utf8")); } catch { /* start fresh */ }
}
if (!only) {
  await rm(targetRoot, { recursive: true, force: true });
  manifest = { version: version || null, generatedAt: null, routes: {} };
}
await mkdir(targetRoot, { recursive: true });

const targets = only ?? [...byRoute.keys()];
let copied = 0;
let removed = 0;
let bytes = 0;
const failures = [];
for (const route of targets) {
  const rel = byRoute.get(route);
  const to = path.join(targetRoot, relFor(route));
  if (!rel) {
    // Source vanished (unpublished/renamed): drop the stale asset
    // so static-first falls through instead of serving old content.
    if (await exists(to)) { await rm(to); removed += 1; }
    delete manifest.routes[route];
    if (only) console.log(`removed stale asset ${route} (no prerendered source)`);
    continue;
  }
  const { html, problems, chunks, internalLinks, externalImages } = await validateHtml(rel);
  if (problems.length) {
    failures.push(`${route}: ${problems.join("; ")}`);
    continue;
  }
  await mkdir(path.dirname(to), { recursive: true });
  await cp(path.join(sourceRoot, rel), to);
  const size = (await stat(to)).size;
  bytes += size;
  copied += 1;
  manifest.routes[route] = {
    asset: `/${path.relative(publicRoot, to).split(path.sep).join("/")}`,
    sha256: createHash("sha256").update(html).digest("hex"),
    bytes: size,
    chunks,
    internalLinks: internalLinks.length,
    externalImages,
  };
}
manifest.generatedAt = new Date().toISOString();
manifest.counts = counts;
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(
  `Static assets: ${copied} copied, ${removed} removed, ${(bytes / 1024).toFixed(0)} KiB ` +
  `-> ${path.relative(process.cwd(), targetRoot)} (manifest: ${Object.keys(manifest.routes).length} routes)`,
);
if (failures.length) {
  console.error(`Validation failures (not copied):\n${failures.join("\n")}`);
  process.exit(1);
}
console.log("Note: HTML references /_next/static/* chunks; verify those assets exist in the deployed Worker (preview) before enabling static-first in production.");
