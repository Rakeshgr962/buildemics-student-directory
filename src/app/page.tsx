import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Microscope,
} from "lucide-react";
import { StudentCard } from "@/components/directory/student-card";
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

function FeaturedStudentsSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading featured students"
      className="border-t border-border py-14 sm:py-16"
    >
      <div className="space-y-8">
        <div className="space-y-2">
          <div className="h-3.5 w-40 animate-pulse rounded bg-lavender" />
          <div className="h-8 w-56 animate-pulse rounded bg-border/70" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
      </div>
    </section>
  );
}

async function FeaturedStudentsSection() {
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

  if (error || result.items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-students-heading"
      className="border-t border-border py-14 sm:py-16"
    >
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            headingId="featured-students-heading"
            eyebrow="PUBLIC STUDENT DIRECTORY"
            heading="Featured students"
            description="Explore published high school researchers—with Buildemics Researchers highlighted first."
          />
          <div className="shrink-0">
            <Button href="/students" variant="secondary" size="sm">
              Explore students
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((student) => (
            <StudentCard key={student.slug} student={student} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const isAuthenticated = await getIsAuthenticated();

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
                  <Button href="/students" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="primary" size="lg">
                    Create profile
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/students" variant="secondary" size="lg">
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

      {/* Featured students (hidden when no published profiles exist) */}
      <Suspense fallback={<FeaturedStudentsSkeleton />}>
        <FeaturedStudentsSection />
      </Suspense>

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
                  <Button href="/students" variant="secondary" size="lg">
                    Explore students
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/login" variant="primary" size="lg">
                    Create profile
                  </Button>
                  <Button href="/students" variant="secondary" size="lg">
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
