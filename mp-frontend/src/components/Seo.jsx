import { useEffect } from "react";

export const SITE_NAME = "Skill2Career";
export const SITE_URL = "https://skill-2-job.vercel.app";

/**
 * Sets document <title>, meta description, canonical URL, Open Graph / Twitter
 * tags, robots directive, and optional JSON-LD structured data (including
 * BreadcrumbList) for SEO & AEO (Answer Engine Optimization).
 */
export default function Seo({
  title,
  description,
  path = "",
  type = "website",
  noindex = false,
  ogImage = `${SITE_URL}/og-image.png`,
  jsonLd = null,
  breadcrumbs = null,
}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Turn Your Skills Into Your Next Job`;
    document.title = fullTitle;

    const setMeta = (attr, key, value) => {
      if (!value) return;
      let tag = document.querySelector(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", value);
    };

    if (description) {
      setMeta("name", "description", description);
      setMeta("property", "og:description", description);
      setMeta("name", "twitter:description", description);
    }
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1");
    setMeta("property", "og:type", type);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:image", ogImage);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:image", ogImage);

    const canonicalUrl = `${SITE_URL}${path}`;
    setMeta("property", "og:url", canonicalUrl);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    // Manage page-specific JSON-LD cleanly
    const existing = document.querySelectorAll('script[data-seo-jsonld="true"]');
    existing.forEach((el) => el.remove());

    const scripts = [];
    if (jsonLd) {
      scripts.push(Array.isArray(jsonLd) ? jsonLd : [jsonLd]);
    }
    if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
      scripts.push([
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map((crumb, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: crumb.name,
            item: crumb.url || `${SITE_URL}${crumb.path || ""}`,
          })),
        },
      ]);
    }

    scripts.flat().forEach((schemaObj) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-jsonld", "true");
      script.textContent = JSON.stringify(schemaObj);
      document.head.appendChild(script);
    });

    return () => {
      document.querySelectorAll('script[data-seo-jsonld="true"]').forEach((el) => el.remove());
    };
  }, [title, description, path, type, noindex, ogImage, jsonLd, breadcrumbs]);

  return null;
}
