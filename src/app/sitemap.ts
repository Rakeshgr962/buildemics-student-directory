import type { MetadataRoute } from "next";
import { fetchPublicProfileSitemap } from "@/lib/directory/public-queries";
import { getSiteUrl } from "@/lib/seo/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const profiles = await fetchPublicProfileSitemap();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/students`,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const profileRoutes: MetadataRoute.Sitemap = profiles.map((entry) => ({
    url: `${siteUrl}/students/${encodeURIComponent(entry.slug)}`,
    lastModified: entry.publishedAt ? new Date(entry.publishedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...profileRoutes];
}

