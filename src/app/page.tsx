import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FileText,
  Info,
  Microscope,
  Users,
} from "lucide-react";
import { StudentCard } from "@/components/directory/student-card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { fetchPublicDirectory } from "@/lib/directory/public-queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const PROFILE_COVERED_AREAS = [
  {
    icon: BookOpen,
    title: "Research Questions & Disciplines",
    detail:
      "Focused problem statements paired with primary academic interests across STEM, social sciences, and the humanities.",
  },
  {
    icon: Code2,
    title: "Active Projects & Written Outputs",
    detail:
      "Concise project summaries referencing experiments, working prototypes, essays, datasets, or technical write-ups.",
  },
  {
    icon: Microscope,
    title: "Methodological & Technical Preparation",
    detail:
      "Relevant high school coursework, analytical methods, laboratory exposure, and programming skills practiced so far.",
  },
  {
    icon: Compass,
    title: "PhD Mentorship Readiness",
    detail:
      "Current grade level (Grades 9–12), research goals, and the specific stage of inquiry where mentor guidance helps most.",
  },
];

async function getIsAuthenticated(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return Boolean(user);
  } catch {
    return false;
  }
}

function HomeDirectorySkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading published student profiles"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="space-y-4 p-6">
          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-lavender" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-36 animate-pulse rounded bg-border/70" />
              <div className="h-3 w-28 animate-pulse rounded bg-border/50" />
            </div>
          </div>
          <div className="h-4 w-full animate-pulse rounded bg-border/60" />
          <div className="space-y-2">
            <div className="h-3.5 w-full animate-pulse rounded bg-border/40" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-border/40" />
          </div>
        </Card>
      ))}
    </div>
  );
}

async function HomeFeaturedDirectorySection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const { result, error } = await fetchPublicDirectory({
    query: null,
    school: null,
    grade: null,
    skill: null,
    research: null,
    sort: "recent",
    page: 1,
    pageSize: 3,
  });

  if (error) {
    return (
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-ink">
              Public student profiles are temporarily unavailable
            </h3>
            <p className="text-sm text-muted">
              Open the directory page to browse published high school student
              researchers.
            </p>
          </div>
          <Button href="/directory" variant="secondary" size="sm">
            Explore students
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    );
  }

  if (result.items.length === 0) {
    return (
      <Card variant="lavender" className="p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-xl space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-spark">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Directory</span>
            </div>
            <h3 className="text-base font-semibold text-ink">
              No student profiles are published yet
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              Profiles appear here only after a student in Grades 9–12 grants
              explicit public directory consent and publishes their profile.
            </p>
          </div>
          <Button
            href={isAuthenticated ? "/dashboard/profile" : "/login"}
            variant="primary"
            size="sm"
          >
            {isAuthenticated ? "Build your profile" : "Create profile"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {result.items.map((student) => (
        <StudentCard key={student.slug} student={student} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [isAuthenticated, directorySnapshot] = await Promise.all([
    getIsAuthenticated(),
    fetchPublicDirectory({
      query: null,
      school: null,
      grade: null,
      skill: null,
      research: null,
      sort: "recent",
      page: 1,
      pageSize: 1,
    }),
  ]);

  const featuredStudent = directorySnapshot.result.items[0] ?? null;
  const featuredAffiliation = featuredStudent
    ? [featuredStudent.grade, featuredStudent.school]
        .filter((value): value is string => Boolean(value))
        .join(" · ")
    : "Grade 11 · [School]";

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero section */}
      <section aria-labelledby="hero-heading" className="pb-16 sm:pb-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
              GRADES 9–12 RESEARCH DIRECTORY
            </p>
            <h1
              id="hero-heading"
              className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl"
            >
              Meet the next generation of researchers.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Buildemics connects school students in Grades 9–12 who are
              exploring independent research with PhD researchers and academic
              mentors.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isAuthenticated ? (
                <>
                  <Button href="/dashboard" variant="primary" size="lg">
                    Go to dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/directory" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="primary" size="lg">
                    Create profile
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/directory" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <h2 className="text-sm font-semibold text-ink">
                  Platform Overview
                </h2>
                <Badge>Grades 9–12</Badge>
              </div>
              <dl className="divide-y divide-border text-sm">
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Students</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    School students in Grades 9–12
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Mentors</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    PhD researchers &amp; academic mentors
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Authoring</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    PDF resume extraction &amp; manual editing
                  </dd>
                </div>
                <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Visibility</dt>
                  <dd className="font-medium text-deep sm:text-right">
                    Private until explicit consent &amp; publish
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </section>

      {/* Live published student profiles */}
      <section
        aria-labelledby="featured-students-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              headingId="featured-students-heading"
              eyebrow="PUBLIC STUDENT DIRECTORY"
              heading="Published student researchers"
              description="Real, student-consented profiles currently published in the Buildemics directory."
            />
            <div className="shrink-0">
              <Button href="/directory" variant="secondary" size="sm">
                Explore students
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <Suspense fallback={<HomeDirectorySkeleton />}>
            <HomeFeaturedDirectorySection isAuthenticated={isAuthenticated} />
          </Suspense>
        </div>
      </section>

      {/* What student profiles cover */}
      <section
        id="about"
        aria-labelledby="directory-contents-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="directory-contents-heading"
            eyebrow="ABOUT BUILDEMICS"
            heading="What student profiles cover"
            description="Buildemics connects school students in Grades 9–12 exploring research with PhD researchers and academic mentors around active inquiry rather than generic resumes."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card
              variant="lavender"
              className="flex flex-col justify-between p-6 lg:col-span-4"
            >
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">
                  Built for academic substance
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  Every student profile centers on real questions in progress,
                  hands-on projects, and clear mentorship goals—with granular
                  controls over which fields appear publicly.
                </p>
                <div className="space-y-3 border-t border-lilac/35 pt-4 text-sm">
                  <div>
                    <p className="font-medium text-deep">For PhD mentors</p>
                    <p className="text-muted">
                      Evaluate curiosity, problem framing, and technical habits
                      in a consistent format.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-deep">
                      For Grades 9–12 students
                    </p>
                    <p className="text-muted">
                      Organize your research interests and projects privately,
                      then publish only when ready.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <a
                  href="#sample-profile"
                  className="inline-flex items-center gap-1.5 rounded-input text-sm font-medium text-deep transition-colors hover:text-spark"
                >
                  Inspect profile format below
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </Card>

            <Card className="divide-y divide-border lg:col-span-8">
              {PROFILE_COVERED_AREAS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4 p-6">
                    <Icon
                      className="mt-0.5 h-5 w-5 shrink-0 text-spark"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </Card>
          </div>
        </div>
      </section>

      {/* Featured profile or non-fictional format preview */}
      <section
        id="sample-profile"
        aria-labelledby="sample-profile-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="sample-profile-heading"
            eyebrow={
              featuredStudent ? "FEATURED STUDENT PROFILE" : "PROFILE FORMAT"
            }
            heading={
              featuredStudent
                ? "Featured student in the directory"
                : "How a student profile is structured"
            }
            description={
              featuredStudent
                ? "A live, student-consented profile from the public Buildemics directory."
                : "An example layout showing how Grades 9–12 student profiles are structured. No fabricated student names or schools are shown."
            }
          />

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-chalk px-6 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <Info
                  className="h-4 w-4 shrink-0 text-spark"
                  aria-hidden="true"
                />
                <span>
                  {featuredStudent
                    ? "Published Directory Profile — Publicly consented fields only"
                    : "Example Profile Structure — Placeholder layout only (no fabricated student data)"}
                </span>
              </div>
              {featuredStudent ? (
                <Link
                  href={`/students/${encodeURIComponent(featuredStudent.slug)}`}
                  className="text-xs font-medium text-deep underline-offset-4 hover:text-spark hover:underline"
                >
                  View full profile
                </Link>
              ) : (
                <span className="text-xs text-muted">Grades 9–12 format</span>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Avatar
                    name={featuredStudent?.name ?? "Student Researcher"}
                    size="lg"
                  />
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight text-ink">
                      {featuredStudent?.name ?? "Student Researcher"}
                    </h3>
                    {featuredAffiliation ? (
                      <p className="text-sm text-muted">
                        {featuredAffiliation}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {featuredStudent ? (
                        <>
                          {featuredStudent.researchTopics
                            .slice(0, 2)
                            .map((topic, idx) => (
                              <Badge key={`${topic}-${idx}`}>{topic}</Badge>
                            ))}
                          {featuredStudent.skills.slice(0, 3).map((skill) => (
                            <Badge key={skill}>{skill}</Badge>
                          ))}
                        </>
                      ) : (
                        <>
                          <Badge>Research Topic</Badge>
                          <Badge>Methodology</Badge>
                          <Badge>Core Skill</Badge>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Research Headline
                    </p>
                    <p className="text-base font-medium leading-relaxed text-ink">
                      {featuredStudent?.headline ??
                        "[Concise headline summarizing the student's research focus or question]"}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Research Overview
                    </p>
                    <p className="text-sm leading-relaxed text-muted">
                      {featuredStudent?.summary ??
                        "[Brief overview of independent projects, methods used, and what questions the student wants to explore with a PhD mentor.]"}
                    </p>
                  </div>

                  <div className="flex items-start gap-3 rounded-input border border-border bg-chalk p-4">
                    <FileText
                      className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-ink">
                        {featuredStudent
                          ? `${featuredStudent.researchCount} research ${
                              featuredStudent.researchCount === 1
                                ? "topic"
                                : "topics"
                            } · ${featuredStudent.projectsCount} ${
                              featuredStudent.projectsCount === 1
                                ? "project"
                                : "projects"
                            }`
                          : "Research questions, projects, and optional links"}
                      </p>
                      <p className="text-xs text-muted">
                        Students can hide school, grade, skills, research,
                        projects, or links individually before publishing.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <Card variant="lavender" className="p-5">
                    <h4 className="text-sm font-semibold text-ink">
                      Mentorship Context
                    </h4>
                    <dl className="mt-4 divide-y divide-lilac/30 text-sm">
                      <div className="pb-3">
                        <dt className="text-xs text-muted">Audience</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          School students in Grades 9–12
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-muted">Seeking mentor</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          PhD researcher or academic mentor
                        </dd>
                      </div>
                      <div className="pt-3">
                        <dt className="text-xs text-muted">Privacy default</dt>
                        <dd className="mt-0.5 font-medium text-deep">
                          Private until consent &amp; publication
                        </dd>
                      </div>
                    </dl>
                  </Card>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section aria-labelledby="final-cta-heading" className="pt-4">
        <Card variant="lavender" className="p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                GET STARTED
              </p>
              <h2
                id="final-cta-heading"
                className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                {isAuthenticated
                  ? "Manage your profile and consent."
                  : "Share your research profile when ready."}
              </h2>
              <p className="text-base leading-relaxed text-muted">
                {isAuthenticated
                  ? "Review your profile draft, manage hidden fields, and control your public directory consent from your dashboard."
                  : "Sign in to build your Grades 9–12 research profile privately, review AI-assisted suggestions, and publish only with explicit consent."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Button href="/dashboard" variant="primary" size="lg">
                    Go to dashboard
                  </Button>
                  <Button href="/directory" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="primary" size="lg">
                    Create profile
                  </Button>
                  <Button href="/directory" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
