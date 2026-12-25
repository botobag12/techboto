/**
 * One-admin site sections.
 *
 * TechBoto uses one Supabase database and one admin dashboard for
 * every current/future category website. A "site" here is the
 * category slug that will power a root domain or subdomain; the
 * admin filters every section by that slug instead of duplicating
 * dashboards or databases.
 */
export const ADMIN_SITES = [
  {
    slug: "smart-home",
    name: "Smart Home",
    domain: "techboto.com",
    status: "live focus",
    description: "Current root website and directory.",
  },
  {
    slug: "photography",
    name: "Photography",
    domain: "photo.techboto.com (planned)",
    status: "future subdomain",
    description: "Existing catalogue kept for its own website.",
  },
  {
    slug: "nas-storage",
    name: "NAS & Storage",
    domain: "nas.techboto.com",
    status: "preview architecture",
    description: "Separate NAS Worker and catalogue; preview noindex until launch approval.",
  },
  {
    slug: "computer-accessories",
    name: "Computer Accessories",
    domain: "accessories.techboto.com (planned)",
    status: "future subdomain",
    description: "Existing catalogue kept for its own website.",
  },
  {
    slug: "assistive-technology",
    name: "Assistive Technology",
    domain: "assistive.techboto.com (planned)",
    status: "future subdomain",
    description: "Existing catalogue kept for its own website.",
  },
];

export const ADMIN_SITE_SLUGS = ADMIN_SITES.map((site) => site.slug);
export const DEFAULT_ADMIN_SITE = "smart-home";

/**
 * Resolve an admin site query value. "all" is explicit; missing or
 * unknown values fall back to Smart Home so the dashboard never
 * silently mixes all five catalogues again.
 * @param {string|undefined|null} value
 * @returns {{slug:string,name:string,domain:string,status:string,description:string,isAll:boolean}}
 */
export function resolveAdminSite(value) {
  if (value === "all") {
    return {
      slug: "all",
      name: "All sites",
      domain: "One database, every section",
      status: "combined view",
      description: "Combined management view across every category website.",
      isAll: true,
    };
  }
  const site = ADMIN_SITES.find((item) => item.slug === value) ??
    ADMIN_SITES.find((item) => item.slug === DEFAULT_ADMIN_SITE);
  return { ...site, isAll: false };
}

/**
 * Append the selected site to an admin href.
 * @param {string} href
 * @param {string} siteSlug
 * @returns {string}
 */
export function adminSiteHref(href, siteSlug) {
  if (!siteSlug) return href;
  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}site=${encodeURIComponent(siteSlug)}`;
}
