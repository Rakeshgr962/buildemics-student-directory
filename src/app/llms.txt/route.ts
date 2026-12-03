import { fetchPublicProfileSitemap } from "@/lib/directory/public-queries";
import { getSiteUrl } from "@/lib/seo/site-url";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const profiles = await fetchPublicProfileSitemap();

  const lines = [
    "# Buildemics Student Directory",
    "",
    "> An academic directory connecting school students in Grades 9-12 exploring independent research with PhD researchers and academic mentors.",
    "",
    "## Public Directory",
    `- [Public Student Directory](${siteUrl}/students): Browse and filter published, student-consented research profiles by school, grade, skill, and research focus.`,
    "",
    "## Public Navigation",
    `- [Home](${siteUrl}/): Platform overview and featured published student researchers.`,
    `- [Student Directory](${siteUrl}/students): Searchable directory of published student researchers.`,
    `- [XML Sitemap](${siteUrl}/sitemap.xml): Machine-readable index of public pages and published student profile URLs.`,
    `- [Robots Policy](${siteUrl}/robots.txt): Crawler indexing permissions and disallowed private routes.`,
    "",
    "## Published Student Profiles",
    ...(profiles.length > 0
      ? profiles.map(
          (entry) =>
            `- [${entry.slug}](${siteUrl}/students/${encodeURIComponent(entry.slug)})`
        )
      : ["- No student profiles are currently published."]),
    "",
    "## Privacy & Indexing Policy",
    "- Only profiles with explicit public directory consent and published status are publicly accessible or listed in /sitemap.xml and /llms.txt.",
    "- Hidden fields, private account details, uploaded resumes, and unpublished drafts are never exposed.",
    "",
  ];

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
