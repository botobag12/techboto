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
 *   node scripts/generate-static-assets.mjs --require-catalogue --from-server=http://localhost:3000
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
const fromServer = argValue("--from-server")?.replace(/\/$/, "") ?? null;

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
 * @param {string|null} [suppliedHtml]
 * @returns {Promise<object>}
 */
async function validateHtml(rel, suppliedHtml = null) {
  const html = suppliedHtml ?? await readFile(path.join(sourceRoot, rel), "utf8");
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
  return { html, problems, chunks: chunks.length, chunkRefs: chunks, internalLinks, externalImages };
}

try {
  await stat(sourceRoot);
} catch {
  console.error("No .next/server/app build output. Run npm run build first.");
  process.exit(1);
}

if (requireCatalogue) {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  );
  if (!configured) {
    console.error(
      "--require-catalogue: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / " +
      "NEXT_PUBLIC_SANITY_PROJECT_ID not set for this build. Detailed catalogue and blog " +
      "live in Sanity; refusing to treat seed/empty output as the catalogue.",
    );
    process.exit(1);
  }
}

const allRel = (await walk(sourceRoot)).filter(
  (rel) => !skip.has(rel) && !skipPrefixes.some((p) => rel === p || rel.startsWith(p)),
);
const byRoute = new Map(allRel.map((rel) => [routeFor(rel), rel]));
const serverHtml = new Map();
if (fromServer) {
  // Brand/category listings read searchParams behind Suspense, so
  // Next prerenders only an incomplete shell (missing H1/listing).
  // Capturing the bare route from the local production server gets
  // the complete server-rendered page 1 exactly as production
  // serves it; functional query variants still fall through
  // static-first to vinext, preserving pagination/sort/filter.
  // Routes come from the site's own sitemap (real catalogue +
  // blog only, no invented URLs). Localhost only by convention:
  // never point this at production (crawl cost).
  const sitemapRes = await fetch(`${fromServer}/sitemap.xml`);
  if (!sitemapRes.ok) {
    console.error(`--from-server: sitemap fetch failed ${sitemapRes.status}`);
    process.exit(1);
  }
  const sitemapXml = await sitemapRes.text();
  const routes = [...new Set(
    [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => { try { return new URL(m[1]).pathname; } catch { return null; } })
      .filter((r) => r && !r.startsWith("/compare")),
  )];
  const wanted = only ?? routes;
  let cursor = 0;
  // Bounded-concurrency local capture worker.
  async function worker() {
    while (cursor < wanted.length) {
      const route = wanted[cursor++];
      const res = await fetch(`${fromServer}${route}`, { redirect: "manual" });
      if (res.status !== 200) {
        console.error(`--from-server: ${route} returned ${res.status}, not captured`);
        continue;
      }
      serverHtml.set(route, await res.text());
      if (!byRoute.has(route)) byRoute.set(route, relFor(route));
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(`--from-server: captured ${serverHtml.size}/${wanted.length} sitemap routes from ${fromServer}`);
}

const counts = { products: 0, brands: 0, categories: 0, blog: 0, other: 0 };
for (const route of byRoute.keys()) {
  if (/^\/products\/.+/.test(route)) counts.products += 1;
  else if (/^\/brands\/.+/.test(route)) counts.brands += 1;
  else if (/^\/categories\/.+/.test(route)) counts.categories += 1;
  else if (/^\/blog\/.+/.test(route)) counts.blog += 1;
  else counts.other += 1;
}
console.log(`Prerendered routes: ${JSON.stringify(counts)} total=${byRoute.size}`);

if (requireCatalogue && (counts.products === 0 || counts.brands === 0 || counts.categories === 0 || counts.blog === 0)) {
  console.error(
    "--require-catalogue: product/brand/category/blog detail pages were not generated. " +
    "Check Supabase+Sanity env in the SAME CMD window, delete stale .next cache before " +
    "building (empty Sanity/Supabase fetch results cache for 30d), and use " +
    "--from-server=http://localhost:3000 for complete brand/category HTML. " +
    "Not copying a shell-only set.",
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
  const { html, problems, chunks, chunkRefs, internalLinks, externalImages } = await validateHtml(rel, serverHtml.get(route) ?? null);
  if (problems.length) {
    failures.push(`${route}: ${problems.join("; ")}`);
    continue;
  }
  await mkdir(path.dirname(to), { recursive: true });
  // Critical compatibility: Next.js prerendered HTML references
  // /_next/static/chunks/* files that vinext does NOT emit (its own
  // chunks have different names/paths), and vinext forbids a
  // public/_next folder. Rewrite references to /__static-chunks/*
  // and copy the exact referenced CSS/JS there for Workers Static
  // Assets. Without this, static pages would be unstyled and never
  // hydrate. Only asset URLs change; SEO content is untouched.
  const rewritten = html.split("/_next/static/").join("/__static-chunks/");
  await writeFile(to, rewritten);
  for (const chunk of chunkRefs) {
    const from = path.join(staticRoot, chunk.replace("/_next/static/", ""));
    const dest = path.join(publicRoot, "__static-chunks", chunk.replace("/_next/static/", ""));
    await mkdir(path.dirname(dest), { recursive: true });
    await cp(from, dest);
  }
  const size = (await stat(to)).size;
  bytes += size;
  copied += 1;
  manifest.routes[route] = {
    asset: `/${path.relative(publicRoot, to).split(path.sep).join("/")}`,
    sha256: createHash("sha256").update(rewritten).digest("hex"),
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
console.log("Referenced chunks rewritten to /__static-chunks/* and copied for Workers Static Assets; run generation BEFORE the vinext build so assets are bundled.");
