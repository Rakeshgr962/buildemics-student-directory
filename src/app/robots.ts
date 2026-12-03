import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/site-url";

const ALLOW_PATHS = ["/", "/students", "/students/", "/llms.txt"];

const DISALLOW_PATHS = [
  "/dashboard",
  "/dashboard/",
  "/login",
  "/register",
  "/styleguide",
  "/api/",
  "/auth/",
  "/directory",
];

const AI_CRAWLER_AGENTS = [
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Google-Extended",
  "ClaudeBot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      ...AI_CRAWLER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
