import type { MetadataRoute } from "next";
import { SITE_URL } from "./metadata";

/** S3 — single-page site: one URL. Absolute, because the sitemap is not HTML. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
