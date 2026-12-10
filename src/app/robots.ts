import type { MetadataRoute } from "next";
import { SITE_URL } from "./metadata";

/** S3 — nothing to hide on a portfolio; point crawlers at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Los PDFs del CV llevan datos de contacto: se sirven para quien los pide
      // desde el sitio, pero no se indexan ni se cosechan.
      disallow: ["/cv/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
