import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ResearcherBadge } from "@/components/directory/researcher-badge";
import { ShareProfileButton } from "@/components/directory/share-profile-button";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { fetchPublicProfileBySlug } from "@/lib/directory/public-queries";
import { isSafeHttpUrl } from "@/lib/profile/schema";
import { buildProfileJsonLd, serializeJsonLd } from "@/lib/seo/profile-jsonld";
import { getSiteUrl } from "@/lib/seo/site-url";

export const dynamic = "force-dynamic";

interface StudentProfilePageProps {
  params: Promise<{
    slug: string;
  }>;
}

function decodeSlug(rawSlug: string): string {
  try {
    return decodeURIComponent(rawSlug).trim();
  } catch {
    return rawSlug.trim();
  }
}

const getCachedProfile = cache(async (slug: string) =>
  fetchPublicProfileBySlug(slug)
);

export async function generateMetadata({
  params,
}: StudentProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getCachedProfile(decodeSlug(slug));

  if (!profile) {
    notFound();
  }

  const displayName = profile.name ?? "Student Researcher";
  const canonicalPath = `/students/${encodeURIComponent(profile.slug)}`;
  const description =
    profile.headline ||
    profile.summary?.slice(0, 160) ||
    `${displayName} on Buildemics Student Directory.`;

  return {
    title: `${displayName} | Buildemics`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${displayName} | Buildemics`,
      description,
      url: canonicalPath,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: `${displayName} | Buildemics`,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function StudentProfilePage({
  params,
}: StudentProfilePageProps) {
  const { slug } = await params;
  const profile = await getCachedProfile(decodeSlug(slug));

  if (!profile) {
    notFound();
  }

  const displayName = profile.name ?? "Student Researcher";
  const affiliation = [profile.grade, profile.school]
    .filter((value): value is string => Boolean(value))
    .join(" · ");

  const safeExternalLinks = [
    { label: "GitHub", url: profile.links.github },
    { label: "LinkedIn", url: profile.links.linkedin },
    { label: "Portfolio", url: profile.links.portfolio },
    { label: "Google Scholar", url: profile.links.scholar },
  ].filter(
    (item): item is { label: string; url: string } =>
      typeof item.url === "string" && isSafeHttpUrl(item.url)
  );

  const profileJsonLd = buildProfileJsonLd(
    profile,
    getSiteUrl(),
    safeExternalLinks.map((item) => item.url)
  );

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profileJsonLd) }}
      />

      <div className="space-y-8">
        <div>
          <Link
            href="/students"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-input text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to directory
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left sticky identity panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8 lg:self-start">
            <Card className="space-y-6 p-6">
              <div className="space-y-4">
                <Avatar name={displayName} size="lg" />
                <div className="space-y-1.5">
                  <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink">
                    {displayName}
                  </h1>
                  {affiliation ? (
                    <p className="text-sm text-muted">{affiliation}</p>
                  ) : null}
                </div>
                {profile.isResearcher ? (
                  <div>
                    <ResearcherBadge />
                  </div>
                ) : null}
              </div>

              {safeExternalLinks.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-5">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                    Links
                  </h2>
                  <ul className="space-y-1.5">
                    {safeExternalLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-[44px] items-center justify-between gap-2 rounded-input px-3 text-sm font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
                        >
                          <span className="truncate">{link.label}</span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 text-spark"
                            aria-hidden="true"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="border-t border-border pt-5">
                <ShareProfileButton
                  title={`${displayName} | Buildemics`}
                  text={
                    profile.headline ??
                    `View ${displayName}'s research profile on Buildemics.`
                  }
                  path={`/students/${encodeURIComponent(profile.slug)}`}
                />
              </div>
            </Card>
          </aside>

          {/* Right main content column */}
          <div className="space-y-10 lg:col-span-8">
            {profile.headline || profile.summary ? (
              <section className="space-y-4">
                {profile.headline ? (
                  <p className="text-xl font-medium leading-snug tracking-tight text-ink sm:text-2xl">
                    {profile.headline}
                  </p>
                ) : null}
                {profile.summary ? (
                  <p className="whitespace-pre-line text-base leading-relaxed text-muted">
                    {profile.summary}
                  </p>
                ) : null}
              </section>
            ) : null}

            {profile.research.length > 0 ? (
              <section
                aria-labelledby="research-section-heading"
                className="space-y-5 border-t border-border pt-8"
              >
                <h2
                  id="research-section-heading"
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  Research
                </h2>

                <div className="divide-y divide-border">
                  {profile.research.map((entry, index) => (
                    <div
                      key={`${entry.title}-${index}`}
                      className="space-y-3 py-5 first:pt-0 last:pb-0"
                    >
                      {entry.title ? (
                        <h3 className="text-base font-semibold text-ink">
                          {entry.title}
                        </h3>
                      ) : null}
                      {entry.question ? (
                        <p className="text-sm font-medium leading-relaxed text-deep">
                          {entry.question}
                        </p>
                      ) : null}
                      {entry.description ? (
                        <p className="text-sm leading-relaxed text-muted">
                          {entry.description}
                        </p>
                      ) : null}
                      {entry.methods.length > 0 ? (
                        <ul className="flex flex-wrap gap-2 pt-1">
                          {entry.methods.map((method) => (
                            <li
                              key={method}
                              className="inline-flex items-center rounded-input bg-white px-3 py-1 text-xs text-ink border border-border"
                            >
                              {method}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {profile.projects.length > 0 ? (
              <section
                aria-labelledby="projects-section-heading"
                className="space-y-4 border-t border-border pt-8"
              >
                <h2
                  id="projects-section-heading"
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  Projects
                </h2>

                <div className="divide-y divide-border rounded-card border border-border bg-white px-6">
                  {profile.projects.map((project, index) => {
                    const safeProjectUrl =
                      project.url && isSafeHttpUrl(project.url)
                        ? project.url
                        : null;

                    return (
                      <div
                        key={`${project.title}-${index}`}
                        className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {project.title ? (
                              <h3 className="text-sm font-semibold text-ink">
                                {project.title}
                              </h3>
                            ) : null}
                            {project.role ? (
                              <span className="text-xs text-muted">
                                · {project.role}
                              </span>
                            ) : null}
                          </div>
                          {project.description ? (
                            <p className="line-clamp-1 text-sm text-muted">
                              {project.description}
                            </p>
                          ) : null}
                        </div>

                        {safeProjectUrl ? (
                          <a
                            href={safeProjectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.title || "project"}`}
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-input px-2 text-sm font-medium text-deep transition-colors hover:text-spark"
                          >
                            <span>View</span>
                            <ExternalLink
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}

            {profile.skills.length > 0 ? (
              <section
                aria-labelledby="skills-section-heading"
                className="space-y-3 border-t border-border pt-8"
              >
                <h2
                  id="skills-section-heading"
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center rounded-input border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
