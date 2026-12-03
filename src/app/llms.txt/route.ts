import { getSiteUrl } from "@/lib/seo/site-url";

export function GET() {
  const siteUrl = getSiteUrl();

  const body = [
    "# Buildemics Student Directory",
    "",
    "> An academic directory connecting school students exploring independent research with PhD researchers and academic mentors.",
    "",
    "## Public Directory",
    `- [Public Student Directory](${siteUrl}/students): Browse and filter published, student-consented research profiles by school, grade, skill, and research focus.`,
    "",
    "## Public Navigation",
    `- [Home](${siteUrl}/): Platform overview and research profile format.`,
    `- [Student Directory](${siteUrl}/students): Searchable directory of published student researchers.`,
    `- [XML Sitemap](${siteUrl}/sitemap.xml): Machine-readable index of public pages and published student profile URLs.`,
    `- [Robots Policy](${siteUrl}/robots.txt): Crawler indexing permissions and disallowed private routes.`,
    "",
    "## Privacy & Indexing Policy",
    "- Only profiles with explicit public directory consent and published status are publicly accessible or listed in /sitemap.xml.",
    "- Hidden fields, private account details, uploaded resumes, and unpublished drafts are never exposed.",
    "",
  ].join("\n");

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}

