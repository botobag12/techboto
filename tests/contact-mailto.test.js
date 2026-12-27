import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { CONTACT_EMAIL, getContactMailto } from "../src/lib/site-config.js";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("contact mailto carries a URL-encoded Smart Home subject tag by default", () => {
  assert.equal(CONTACT_EMAIL, "rahathussain.projects@gmail.com");
  assert.equal(
    getContactMailto("smart-home"),
    "mailto:rahathussain.projects@gmail.com?subject=%5BTechBoto%20Smart%20Home%5D%20Website%20enquiry",
  );
  // Unset/unknown site values fall back to Smart Home, matching SITE.
  assert.equal(getContactMailto("anything"), getContactMailto("smart-home"));
});

test("contact mailto carries a URL-encoded NAS subject tag for the NAS site", () => {
  assert.equal(
    getContactMailto("nas-storage"),
    "mailto:rahathussain.projects@gmail.com?subject=%5BTechBoto%20NAS%5D%20Website%20enquiry",
  );
  assert.equal(
    decodeURIComponent(getContactMailto("nas-storage").split("subject=")[1]),
    "[TechBoto NAS] Website enquiry",
  );
});

test("contact page uses the shared site-aware mailto and prints no address", async () => {
  const page = await read("src/app/contact/page.js");
  assert.match(page, /href=\{CONTACT_MAILTO\}/);
  assert.doesNotMatch(page, /mailto:/);
  assert.doesNotMatch(page, /rahathussain\.projects@gmail\.com/);
});
