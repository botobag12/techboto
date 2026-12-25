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
 * Canonical redirect target for a secondary production hostname.
 * NAS is canonical on nas.techboto.com; www.nas.techboto.com exists
 * only to catch typed links and must never serve duplicate pages.
 * @param {string | URL} value - Request URL.
 * @returns {string | null} Redirect URL, or null when already canonical.
 */
export function canonicalRedirectForUrl(value) {
  const url = new URL(value);
  if (normalizeHost(url.hostname) !== "www.nas.techboto.com") return null;
  url.protocol = "https:";
  url.hostname = "nas.techboto.com";
  url.port = "";
  return url.toString();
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
