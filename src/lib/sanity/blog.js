import { getSanityClient } from "./client";
import { SITE } from "../site-config.js";

/**
 * Category blog (Sanity `post`) queries.
 *
 * A post reaches the public site only when it is explicitly a
 * Category post (`siteSection == "smart-home"`), its backend
 * workflow is published-current, and its publishedAt is not in the
 * future. Legacy five-category posts carry none of the new fields,
 * so they can never surface here. Backend-only fields
 * (workflowStatus, targetMarkets, internalNotes) are used as gates
 * or omitted — never projected to the page.
 */
export const BLOG_GATE =
  `siteSection == "${SITE.key}" && workflowStatus == "published-current" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()`;

const SUMMARY = `{
  title, "slug": slug.current, excerpt, category, subjectType,
  publishedAt, updatedAt, featuredImage
}`;

const DETAIL = `{
  title, "slug": slug.current, excerpt, category, subjectType, author,
  publishedAt, updatedAt, lastVerifiedAt, featuredImage, body,
  verdictHeadline, recommendation, howToChoose, whyChoose, whyNotChoose,
  features, strengths, considerations, compatibilityNotes, setupRequirements,
  faqs, relatedProductSlugs, relatedBrandSlugs, sources,
  seoTitle, seoDescription
}`;

/** @returns {Promise<Array<object>>} Published Category posts, newest first. */
export async function getPublishedBlogPosts() {
  try {
    return (
      (await getSanityClient().fetch(
        `*[_type == "post" && ${BLOG_GATE}] | order(publishedAt desc) ${SUMMARY}`,
        {},
        { next: { revalidate: 2592000 } },
      )) ?? []
    );
  } catch {
    return [];
  }
}

/**
 * @param {string} slug
 * @returns {Promise<object|null>}
 */
export async function getPublishedBlogPost(slug) {
  try {
    return await getSanityClient().fetch(
      `*[_type == "post" && ${BLOG_GATE} && slug.current == $slug][0] ${DETAIL}`,
      { slug },
      { next: { revalidate: 2592000 } },
    );
  } catch {
    return null;
  }
}
