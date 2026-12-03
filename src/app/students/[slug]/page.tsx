import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ExternalLink,
  FolderGit2,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { ResearcherBadge } from "@/components/directory/researcher-badge";
import { ShareProfileButton } from "@/components/directory/share-profile-button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
    title: `${displayName} | Buildemics Student Directory`,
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
  const affiliation = [profile.school, profile.grade]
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

  const formattedPublishedAt = profile.publishedAt
    ? new Date(profile.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const profileJsonLd = buildProfileJsonLd(
    profile,
    getSiteUrl(),
    safeExternalLinks.map((item) => item.url)
  );

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profileJsonLd) }}
      />
      <div className="space-y-8">
        <div>
          <Link
            href="/students"
            className="inline-flex items-center gap-1.5 rounded-input text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to student directory
          </Link>
        </div>

        {/* Profile header */}
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <Avatar name={displayName} size="lg" />
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                    PUBLISHED STUDENT PROFILE
                  </p>
                  {profile.isResearcher ? <ResearcherBadge /> : null}
                </div>
                <h1 className="text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
                  {displayName}
                </h1>
                {affiliation ? (
                  <p className="text-sm text-muted">{affiliation}</p>
                ) : null}
                {profile.headline ? (
                  <p className="max-w-2xl pt-1 text-base font-medium leading-relaxed text-ink">
                    {profile.headline}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {formattedPublishedAt ? (
                <Badge>
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Published {formattedPublishedAt}
                </Badge>
              ) : null}
              <ShareProfileButton
                title={`${displayName} | Buildemics`}
                text={profile.headline ?? `View ${displayName}'s research profile on Buildemics.`}
                path={`/students/${encodeURIComponent(profile.slug)}`}
              />
            </div>
          </div>
        </Card>

        {/* Main profile grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {profile.summary ? (
              <Card className="space-y-3 p-6 sm:p-8">
                <h2 className="text-base font-semibold text-ink">
                  Research overview
                </h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">
                  {profile.summary}
                </p>
              </Card>
            ) : null}

            {profile.research.length > 0 ? (
              <Card className="space-y-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 border-b border-border pb-4">
                  <BookOpen
                    className="h-4 w-4 text-spark"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-ink">
                    Research interests &amp; questions
                  </h2>
                </div>

                <div className="divide-y divide-border">
                  {profile.research.map((entry, index) => (
                    <div
                      key={`${entry.title}-${index}`}
                      className="space-y-2.5 py-5 first:pt-0 last:pb-0"
                    >
                      {entry.title ? (
                        <h3 className="text-base font-semibold text-ink">
                          {entry.title}
                        </h3>
                      ) : null}
                      {entry.question ? (
                        <p className="rounded-input border border-lilac/40 bg-lavender px-3.5 py-2.5 text-sm font-medium leading-relaxed text-deep">
                          {entry.question}
                        </p>
                      ) : null}
                      {entry.description ? (
                        <p className="text-sm leading-relaxed text-muted">
                          {entry.description}
                        </p>
                      ) : null}
                      {entry.methods.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {entry.methods.map((method) => (
                            <span
                              key={method}
                              className="inline-flex items-center rounded-input border border-border bg-chalk px-2.5 py-0.5 text-xs text-ink"
                            >
                              {method}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            {profile.projects.length > 0 ? (
              <Card className="space-y-5 p-6 sm:p-8">
                <div className="flex items-center gap-2 border-b border-border pb-4">
                  <FolderGit2
                    className="h-4 w-4 text-spark"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-ink">
                    Projects &amp; artifacts
                  </h2>
                </div>

                <div className="divide-y divide-border">
                  {profile.projects.map((project, index) => {
                    const safeProjectUrl =
                      project.url && isSafeHttpUrl(project.url)
                        ? project.url
                        : null;

                    return (
                      <div
                        key={`${project.title}-${index}`}
                        className="space-y-2 py-5 first:pt-0 last:pb-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {project.title ? (
                              <h3 className="text-base font-semibold text-ink">
                                {project.title}
                              </h3>
                            ) : null}
                            {project.role ? (
                              <Badge>{project.role}</Badge>
                            ) : null}
                          </div>

                          {safeProjectUrl ? (
                            <a
                              href={safeProjectUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-input text-xs font-medium text-deep transition-colors hover:text-spark"
                            >
                              Open link
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          ) : null}
                        </div>

                        {project.description ? (
                          <p className="text-sm leading-relaxed text-muted">
                            {project.description}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Card>
            ) : null}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {profile.skills.length > 0 ? (
              <Card className="space-y-4 p-6">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <Wrench
                    className="h-4 w-4 text-spark"
                    aria-hidden="true"
                  />
                  <h2 className="text-sm font-semibold text-ink">
                    Skills &amp; toolkit
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge key={skill}>{skill}</Badge>
                  ))}
                </div>
              </Card>
            ) : null}

            {safeExternalLinks.length > 0 ? (
              <Card className="space-y-4 p-6">
                <h2 className="border-b border-border pb-3 text-sm font-semibold text-ink">
                  Links
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {safeExternalLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 rounded-input border border-border bg-chalk px-3.5 py-2 font-medium text-ink transition-colors hover:border-lilac/60 hover:bg-lavender hover:text-deep"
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
              </Card>
            ) : null}

            <Card variant="lavender" className="space-y-2.5 p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-deep">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Consent-controlled profile</span>
              </div>
              <p className="text-xs leading-relaxed text-ink">
                Only public directory fields shared with explicit student
                consent are visible on this page. Private contact info, resumes,
                and hidden sections are never exposed.
              </p>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

