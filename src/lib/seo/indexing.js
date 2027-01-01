/**
 * Host-based indexing protection.
 *
 * The public ISR cache is host-free: one rendered HTML entry can answer
 * both www.techboto.com and a workers.dev preview. Host-dependent
 * metadata therefore must not be baked into the cached page. Production
 * HTML keeps its indexable metadata, while the proxy adds an
 * X-Robots-Tag header per request and the Cloudflare worker rewrites the
 * robots meta tag per request on non-production hosts.
 */

import { SITE, getSiteConfig } from "../site-config.js";

export const PRODUCTION_HOSTS = new Set(SITE.productionHosts);

export const PREVIEW_ROBOTS_DIRECTIVE = "noindex, nofollow";

/**
 * Normalise a Host / X-Forwarded-Host value for classification.
 * @param {string | null | undefined} value - Raw host header value.
 * @returns {string} Lowercase hostname without port or trailing dot.
 */
export function normalizeHost(value) {
  if (!value) return "";
  let host = String(value).split(",")[0].trim().toLowerCase();
  if (host.startsWith("[")) {
    const end = host.indexOf("]");
    host = end === -1 ? host.slice(1) : host.slice(1, end);
  } else {
    host = host.split(":")[0];
  }
  return host.replace(/\.$/, "");
}

/**
 * Whether a host is an approved production host. Unknown hosts are
 * treated as preview/non-production so a new preview domain cannot be
 * indexed by accident; a future production subdomain must be added
 * explicitly before launch.
 * @param {string | null | undefined} value - Raw host header value.
 * @returns {boolean} True only for www and apex production hosts.
 */
export function isProductionHost(value, siteKey) {
  const hosts = siteKey ? getSiteConfig(siteKey).productionHosts : SITE.productionHosts;
  return hosts.includes(normalizeHost(value));
}

/**
 * Whether indexing must be blocked for a host.
 * @param {string | null | undefined} value - Raw host header value.
 * @returns {boolean} True for workers.dev, localhost and unknown hosts.
 */
export function shouldNoindexHost(value, siteKey) {
  return !isProductionHost(value, siteKey);
}

/**
 * NAS-topic blog articles that were first published/indexed on the
 * Smart Home host before the NAS subdomain existed. Their canonical
 * home is nas.techboto.com (Sanity siteSection "nas-storage"); the
 * Smart Home host no longer serves them, so the old www URLs must
 * permanently redirect instead of returning 404 and losing the
 * impressions they had earned. Keys are the old www slug, values
 * the canonical NAS slug (identical except the legacy Plex slug).
 */
export const NAS_BLOG_REDIRECTS = new Map([
  ["best-2-bay-nas", "best-2-bay-nas"],
  ["best-4-bay-nas", "best-4-bay-nas"],
  ["best-all-flash-nas", "best-all-flash-nas"],
  ["best-nas-for-home-backup", "best-nas-for-home-backup"],
  ["best-nas-for-plex", "best-nas-for-plex-and-jellyfin"],
  ["best-nas-for-plex-and-jellyfin", "best-nas-for-plex-and-jellyfin"],
  ["hdd-vs-ssd-for-nas", "hdd-vs-ssd-for-nas"],
  ["how-much-nas-storage-do-i-need", "how-much-nas-storage-do-i-need"],
  ["nas-drives-cmr-vs-smr", "nas-drives-cmr-vs-smr"],
  ["nas-raid-levels-explained", "nas-raid-levels-explained"],
  ["nas-vs-cloud-storage", "nas-vs-cloud-storage"],
  ["nas-vs-das-vs-home-server", "nas-vs-das-vs-home-server"],
  [
    "synology-vs-qnap-vs-ugreen-vs-terramaster-vs-asustor",
    "synology-vs-qnap-vs-ugreen-vs-terramaster-vs-asustor",
  ],
  ["what-is-nas", "what-is-nas"],
]);

/**
 * Legacy Smart Home product slugs still earning Search Console
 * impressions but now returning 404 after catalogue renames.
 * Redirect each to the canonical detailed product page so the
 * enhanced page, not a dead URL, receives the visit.
 */
export const PRODUCT_REDIRECTS = new Map([
  ["ecobee-premium-warranty", "ecobee-smart-thermostat-premium"],
  ["ecobee-premium-thermostat", "ecobee-smart-thermostat-premium"],
  ["ecobee-motion-sensor", "ecobee-smartsensor"],
  ["amazon-echo-dot", "amazon-echo-dot-5th-gen"],
  ["emporia-smart-home-energy-monitor", "emporia-vue-3-home-energy-monitor"],
]);

/**
 * Canonical redirect target for a secondary production hostname.
 * NAS is canonical on nas.techboto.com; www.nas.techboto.com exists
 * only to catch typed links and must never serve duplicate pages.
 * NAS-topic blog URLs on the Smart Home host redirect to the same
 * article on the NAS host. Every other URL is left untouched.
 * @param {string | URL} value - Request URL.
 * @returns {string | null} Redirect URL, or null when already canonical.
 */
export function canonicalRedirectForUrl(value) {
  const url = new URL(value);
  const host = normalizeHost(url.hostname);
  if (host === "www.nas.techboto.com") {
    url.protocol = "https:";
    url.hostname = "nas.techboto.com";
    url.port = "";
    return url.toString();
  }
  if (host === "www.techboto.com" || host === "techboto.com") {
    const match = url.pathname.match(/^\/blog\/([a-z0-9-]+)\/?$/);
    const targetSlug = match ? NAS_BLOG_REDIRECTS.get(match[1]) : undefined;
    if (targetSlug) {
      url.protocol = "https:";
      url.hostname = "nas.techboto.com";
      url.port = "";
      url.pathname = `/blog/${targetSlug}`;
      return url.toString();
    }
    const productMatch = url.pathname.match(/^\/products\/([a-z0-9-]+)\/?$/);
    const productTarget = productMatch
      ? PRODUCT_REDIRECTS.get(productMatch[1])
      : undefined;
    if (productTarget) {
      url.protocol = "https:";
      url.hostname = "www.techboto.com";
      url.port = "";
      url.pathname = `/products/${productTarget}`;
      return url.toString();
    }
  }
  return null;
}

/**
 * Read the request host from headers. X-Forwarded-Host is checked first
 * for proxied local/preview runtimes; Cloudflare also supplies Host.
 * @param {Headers} headers - Request headers.
 * @returns {string} Normalised hostname, possibly empty.
 */
export function getRequestHost(headers) {
  return normalizeHost(
    headers.get("x-forwarded-host") ?? headers.get("host"),
  );
}

/**
 * Robots.txt body for a host. Production rules are unchanged; preview
 * hosts disallow everything and do not advertise the production sitemap.
 * @param {string | null | undefined} value - Raw host header value.
 * @returns {string} Robots.txt contents.
 */
export function robotsTxtForHost(value) {
  if (shouldNoindexHost(value)) {
    return [
      `# TechBoto preview host. Production is ${SITE.canonicalUrl}.`,
      "User-agent: *",
      "Disallow: /",
      "",
    ].join("\n");
  }
  return [
    "# TechBoto robots rules. Public pages are crawlable; the admin area",
    "# is not linked from the public site and requires authentication, and",
    "# the design-system page is a development reference. The embedded",
    "# Sanity Studio is noindex and editor-only.",
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /design-system",
    "Disallow: /studio",
    "",
    `Sitemap: ${SITE.canonicalUrl}/sitemap.xml`,
    "",
  ].join("\n");
}

/**
 * Next.js MetadataRoute.Robots object for a host.
 * @param {string | null | undefined} value - Raw host header value.
 * @returns {object} Robots route object.
 */
export function robotsRouteForHost(value) {
  if (shouldNoindexHost(value)) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/design-system", "/studio"],
    },
    sitemap: `${SITE.canonicalUrl}/sitemap.xml`,
  };
}

/**
 * Apply preview indexing protection to a completed response.
 *
 * This runs outside the host-free ISR cache in the Cloudflare worker:
 * production responses are returned untouched; preview responses gain
 * X-Robots-Tag and, for HTML, a rewritten/injected robots meta tag.
 * @param {Response} response - Response from the vinext handler.
 * @param {string | null | undefined} host - Raw request host.
 * @param {() => object} [createRewriter] - HTMLRewriter factory, injectable for tests.
 * @returns {Response} Protected preview response or original production response.
 */
export function applyPreviewIndexingProtection(
  response,
  host,
  createRewriter = () => new HTMLRewriter(),
) {
  if (!shouldNoindexHost(host)) return response;

  const headers = new Headers(response.headers);
  headers.set("x-robots-tag", PREVIEW_ROBOTS_DIRECTIVE);
  const contentType = headers.get("content-type") ?? "";
  const isHtml = contentType.toLowerCase().includes("text/html");

  if (!isHtml || !response.body) {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  // The body length and validator change when the meta tag is rewritten.
  headers.delete("content-length");
  headers.delete("etag");

  let sawRobotsMeta = false;
  const rewritten = createRewriter()
    .on('meta[name="robots"], meta[name="googlebot"]', {
      element(element) {
        sawRobotsMeta = true;
        element.setAttribute("content", PREVIEW_ROBOTS_DIRECTIVE);
      },
    })
    .on("head", {
      element(element) {
        element.onEndTag((endTag) => {
          if (!sawRobotsMeta) {
            endTag.before(
              `<meta name="robots" content="${PREVIEW_ROBOTS_DIRECTIVE}">`,
              { html: true },
            );
          }
        });
      },
    })
    .transform(
      new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      }),
    );

  // HTMLRewriter.transform preserves the headers passed in on Cloudflare;
  // set the header again defensively for runtimes/test doubles that do not.
  const finalHeaders = new Headers(rewritten.headers);
  finalHeaders.set("x-robots-tag", PREVIEW_ROBOTS_DIRECTIVE);
  finalHeaders.delete("content-length");
  finalHeaders.delete("etag");
  return new Response(rewritten.body, {
    status: rewritten.status,
    statusText: rewritten.statusText,
    headers: finalHeaders,
  });
}
