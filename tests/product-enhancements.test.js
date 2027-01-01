import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { NAS_PRODUCTS } from "../src/lib/nas/catalogue.js";
import {
  getProductEnhancement,
  PRODUCT_ENHANCEMENTS,
} from "../src/lib/products/enhancements.js";
import {
  canonicalRedirectForUrl,
  PRODUCT_REDIRECTS,
} from "../src/lib/seo/indexing.js";

const SMART_HOME_SLUGS = [
  "ecobee-smart-thermostat-premium",
  "ecobee-smartsensor",
  "amazon-echo-dot-5th-gen",
  "amazon-echo-time",
  "adt-door-window-sensor",
  "simplisafe-wireless-indoor-camera",
  "simplisafe-outdoor-camera-series-2",
  "simplisafe-water-sensor",
  "simplisafe-smart-lock",
  "simplisafe-motion-sensor",
  "emporia-vue-3-home-energy-monitor",
  "emporia-home-battery",
  "ikea-dirigera-hub",
  "ikea-mittled-led-kitchen-worktop-lighting-strip",
  "velux-solar-motor-retrofit-kit",
  "blink-outdoor-4",
  "blink-mini-2k-plus",
  "blink-sync-module-core",
];

const NAS_SLUGS = [
  "zima-zimaboard-2",
  "zima-zimacube-2",
  "western-digital-wd-red-plus",
  "western-digital-my-cloud-home",
  "western-digital-my-cloud-home-duo",
  "ugreen-dxp8800-plus",
  "ugreen-dxp2800",
  "ugreen-dxp2800-gt",
  "qnap-ts-h865",
  "qnap-tbs-465x",
  "minisforum-n5-air",
  "minisforum-n5-pro",
  "minisforum-n5-max",
  "truenas-mini-x",
  "orico-9948rc3-pro",
  "orico-cf200",
  "orico-9858t3",
  "orico-hd10",
  "orico-metaserver-zero",
  "orico-8848rc3",
  "orico-9828ru3",
  "orico-9758c3-v1",
];

test("impression product enhancements cover the prioritised Smart Home and NAS slugs", () => {
  assert.deepEqual(
    Object.keys(PRODUCT_ENHANCEMENTS).sort(),
    [...SMART_HOME_SLUGS, ...NAS_SLUGS].sort(),
  );
  const nasCatalogueSlugs = new Set(NAS_PRODUCTS.map((product) => product.slug));
  for (const slug of NAS_SLUGS) {
    assert.ok(nasCatalogueSlugs.has(slug), `${slug} must exist in the NAS catalogue`);
  }
  assert.equal(getProductEnhancement("not-a-product"), null);
});

test("every enhancement has build, parts, process, combinations, checks and official sources", () => {
  for (const [slug, enhancement] of Object.entries(PRODUCT_ENHANCEMENTS)) {
    assert.ok(enhancement.intro?.length > 40, `${slug} intro`);
    for (const field of ["build", "parts", "process", "combinations", "checks"]) {
      assert.ok(Array.isArray(enhancement[field]), `${slug} ${field} must be an array`);
      assert.ok(enhancement[field].length >= 2, `${slug} ${field} needs at least two entries`);
    }
    assert.ok(Array.isArray(enhancement.sources), `${slug} sources must be an array`);
    assert.ok(enhancement.sources.length >= 1, `${slug} needs an official source`);
    for (const row of enhancement.combinations) {
      assert.ok(row.with && row.result, `${slug} combination row`);
    }
    for (const source of enhancement.sources) {
      assert.ok(source.title, `${slug} source title`);
      assert.match(source.url, /^https:\/\//, `${slug} source must use HTTPS`);
      assert.doesNotMatch(source.url, /utm_|srsltid|dm_ad|dm_cam|dm_grp|dm_net/, `${slug} source tracking`);
    }
  }
});

test("recorded dimensions are positive millimetre values", () => {
  for (const [slug, enhancement] of Object.entries(PRODUCT_ENHANCEMENTS)) {
    if (!enhancement.dimensions) continue;
    const values = ["width", "depth", "height"]
      .map((key) => enhancement.dimensions[key])
      .filter((value) => value !== undefined);
    assert.ok(values.length > 0, `${slug} dimensions`);
    for (const value of values) {
      assert.equal(typeof value, "number", `${slug} dimension type`);
      assert.ok(value > 0 && value < 10000, `${slug} dimension range`);
    }
  }
});

test("enhancements contain no exact prices, ratings or AI product-photo claims", () => {
  const text = JSON.stringify(PRODUCT_ENHANCEMENTS);
  assert.doesNotMatch(text, /[$£€]\s?\d/);
  assert.doesNotMatch(text, /\b\d(?:\.\d)?\s*(?:\/\s*5|out of 5|stars?)\b/i);
  assert.doesNotMatch(text, /AI[- ]generated product photo/i);
  assert.doesNotMatch(text, /we tested|hands-on test|our testing/i);
});

test("legacy impression slugs redirect once to enhanced canonical products", () => {
  for (const [legacySlug, canonicalSlug] of PRODUCT_REDIRECTS) {
    assert.ok(PRODUCT_ENHANCEMENTS[canonicalSlug], `${canonicalSlug} enhancement`);
    assert.equal(
      canonicalRedirectForUrl(
        `https://techboto.com/products/${legacySlug}?utm_source=gsc`,
      ),
      `https://www.techboto.com/products/${canonicalSlug}?utm_source=gsc`,
    );
    assert.equal(
      canonicalRedirectForUrl(`https://www.techboto.com/products/${canonicalSlug}`),
      null,
      `${canonicalSlug} must not redirect again`,
    );
  }
});

test("both product templates render the enhancement section", async () => {
  const [cataloguePage, sanityPage, component] = await Promise.all([
    readFile(new URL("../src/app/products/[slug]/page.js", import.meta.url), "utf8"),
    readFile(
      new URL("../src/components/directory/SanityProductProfilePage.js", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../src/components/products/ProductEnhancement.js", import.meta.url),
      "utf8",
    ),
  ]);
  assert.match(cataloguePage, /<ProductEnhancement slug=\{product\.slug\}/);
  assert.match(sanityPage, /<ProductEnhancement slug=\{profile\.slug\}/);
  assert.match(component, /not a product photograph/);
  assert.match(component, /missing information stays Unknown/);
});
