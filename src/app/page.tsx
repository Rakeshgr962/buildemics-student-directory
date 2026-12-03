import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { HomeSearchForm } from "@/components/directory/home-search-form";
import { StudentCard } from "@/components/directory/student-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchPublicDirectory } from "@/lib/directory/public-queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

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
      className="border-t border-border py-12 sm:py-16"
    >
      <div className="space-y-6">
        <div className="h-8 w-52 animate-pulse rounded bg-border/70" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="space-y-4 p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-lavender" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-border/70" />
                  <div className="h-3 w-28 animate-pulse rounded bg-border/50" />
                </div>
              </div>
              <div className="h-4 w-full animate-pulse rounded bg-border/60" />
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-border/40" />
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
    researchersOnly: false,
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
      className="border-t border-border py-12 sm:py-16"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="featured-students-heading"
            className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            Featured students
          </h2>
          <Button href="/students" variant="secondary" size="sm">
            Explore students
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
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
  const [isAuthenticated, directoryStats] = await Promise.all([
    getIsAuthenticated(),
    fetchPublicDirectory({
      query: null,
      school: null,
      grade: null,
      skill: null,
      research: null,
      researchersOnly: false,
      sort: "recent",
      page: 1,
      pageSize: 24,
    }),
  ]);

  const totalStudents = directoryStats.error ? 0 : directoryStats.result.totalCount;
  const totalResearchers = directoryStats.error
    ? 0
    : directoryStats.result.items.filter((item) => item.isResearcher).length;

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero */}
      <section aria-labelledby="hero-heading" className="space-y-6 pb-12 sm:pb-16">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
          GRADES 9–12 RESEARCH DIRECTORY
        </p>
        <h1
          id="hero-heading"
          className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl"
        >
          Meet the next generation of researchers.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          School students in Grades 9–12 exploring independent research with PhD
          mentors.
        </p>

        <HomeSearchForm />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button href="/students" variant="primary" size="md">
            Explore students
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          {isAuthenticated ? (
            <Button href="/dashboard" variant="secondary" size="md">
              Go to dashboard
            </Button>
          ) : (
            <Button href="/login" variant="secondary" size="md">
              Create profile
            </Button>
          )}
        </div>

        {!directoryStats.error ? (
          <p className="text-sm text-muted">
            {totalStudents} {totalStudents === 1 ? "student" : "students"} ·{" "}
            {totalResearchers}{" "}
            {totalResearchers === 1 ? "Researcher" : "Researchers"}
          </p>
        ) : null}
      </section>

      {/* Featured students (hidden when empty) */}
      <Suspense fallback={<FeaturedStudentsSkeleton />}>
        <FeaturedStudentsSection />
      </Suspense>

      {/* 3-line How it works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="border-t border-border py-12 sm:py-16"
      >
        <div className="space-y-6">
          <h2
            id="how-it-works-heading"
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
          >
            How it works
          </h2>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <li className="space-y-1">
              <p className="text-sm font-semibold text-ink">1. Sign in</p>
              <p className="text-sm text-muted">
                Create an account to open your private profile workspace.
              </p>
            </li>
            <li className="space-y-1">
              <p className="text-sm font-semibold text-ink">2. Give consent</p>
              <p className="text-sm text-muted">
                Opt in explicitly before any profile field can become public.
              </p>
            </li>
            <li className="space-y-1">
              <p className="text-sm font-semibold text-ink">3. Publish</p>
              <p className="text-sm text-muted">
                Upload a resume or edit your research, then publish to the
                directory.
              </p>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
