/**
 * Render the TechBoto logo mark (src/app/icon.svg) to PNGs with
 * Chromium, and build the OG link-preview image. Re-run after any
 * change to icon.svg:
 *   node scripts/render-logo-assets.mjs
 * Outputs: apple icon (180), manifest icons (192/512), favicon
 * sizes (16/32/48) and the OG image (1200x630).
 */
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(join(repo, "src/app/icon.svg"), "utf8");
const outDir = join(repo, "public/icons");
mkdirSync(outDir, { recursive: true });
mkdirSync(join(repo, "public/images"), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

const sizes = [16, 32, 48, 180, 192, 512];
for (const size of sizes) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><head><style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style></head><body>${svg}</body></html>`
  );
  await page.screenshot({
    path: join(repo, `public/icons/icon-${size}.png`),
  });
}

// OG image: navy field, mark + wordmark + tagline.
const ogSvg = svg.replace(
  "<svg ",
  '<svg width="168" height="168" '
);
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<html><head><style>
  *{box-sizing:border-box}body{margin:0}
  .og{width:1200px;height:630px;background:#0F2D5C;display:flex;align-items:center;padding:0 88px;font-family:Arial,Helvetica,sans-serif}
  .word{color:#fff;font-size:102px;font-weight:800;letter-spacing:-2px;line-height:1}
  .tag{color:rgba(255,255,255,.78);font-size:35px;margin-top:20px;letter-spacing:.2px}
</style></head><body><div class="og">
  <div style="width:168px;height:168px;flex:none">${ogSvg}</div>
  <div style="margin-left:46px">
    <div class="word">TechBoto</div>
    <div class="tag">Discover. Compare. Check Compatibility.</div>
  </div>
</div></body></html>`);
await page.screenshot({ path: join(repo, "public/images/og-default.png") });

await browser.close();
console.log("logo PNGs + OG image rendered");
