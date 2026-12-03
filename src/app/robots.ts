import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/students", "/students/"],
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/login",
          "/register",
          "/styleguide",
          "/api/",
          "/auth/",
          "/directory",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

