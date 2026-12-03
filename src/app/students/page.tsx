import { Suspense } from "react";
import type { Metadata } from "next";
import { AlertCircle, SearchX } from "lucide-react";
import { DirectoryFilters } from "@/components/directory/directory-filters";
import { DirectoryPagination } from "@/components/directory/directory-pagination";
import { DirectorySortSelect } from "@/components/directory/directory-sort-select";
import { StudentCard } from "@/components/directory/student-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  fetchPublicDirectory,
  fetchPublicDirectoryFilters,
  parseDirectorySearchParams,
} from "@/lib/directory/public-queries";
import type { PublicDirectoryQuery } from "@/lib/directory/types";
import {
  buildDirectoryHref,
  hasActiveDirectoryFilters,
} from "@/lib/directory/urls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Student Directory | Buildemics",
  description:
    "Browse published high school student researchers by school, grade, skills, and research interests.",
  alternates: {
    canonical: "/students",
  },
  openGraph: {
    title: "Student Directory | Buildemics",
    description:
      "Discover published school students exploring research and connecting with academic mentors.",
    url: "/students",
  },
  robots: {
    index: true,
    follow: true,
  },
};

interface StudentsDirectoryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function DirectoryCardsSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading student results"
    >
      <div className="flex items-center justify-between">
        <div className="h-5 w-28 animate-pulse rounded bg-border/60" />
        <div className="h-11 w-44 animate-pulse rounded-input bg-border/60" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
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
            <div className="flex gap-2 pt-2">
              <div className="h-6 w-16 animate-pulse rounded-input bg-chalk" />
              <div className="h-6 w-20 animate-pulse rounded-input bg-chalk" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

async function DirectoryResultsSection({
  query,
}: {
  query: PublicDirectoryQuery;
}) {
  const { result, error } = await fetchPublicDirectory(query);
  const filtersActive = hasActiveDirectoryFilters(query);
  const isOutOfRange =
    !error &&
    result.totalCount > 0 &&
    result.totalPages > 0 &&
    result.items.length === 0;

  if (error) {
    return (
      <Card className="p-8 text-center">
        <div className="mx-auto max-w-md space-y-4">
          <AlertCircle
            className="mx-auto h-8 w-8 text-[#7A1F1F]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-ink">
              Unable to load directory
            </h2>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
          </div>
          <Button href="/students" variant="secondary" size="md">
            Try again
          </Button>
        </div>
      </Card>
    );
  }

  if (isOutOfRange) {
    return (
      <Card className="p-8 text-center sm:p-10">
        <div className="mx-auto max-w-md space-y-4">
          <SearchX
            className="mx-auto h-8 w-8 text-spark"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-ink">
              No results on page {result.page}
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              There are {result.totalCount} matching{" "}
              {result.totalCount === 1 ? "profile" : "profiles"} across{" "}
              {result.totalPages} {result.totalPages === 1 ? "page" : "pages"}.
            </p>
          </div>
          <Button
            href={buildDirectoryHref({
              query: query.query,
              school: query.school,
              grade: query.grade,
              skill: query.skill,
              research: query.research,
              researchersOnly: query.researchersOnly,
              sort: query.sort,
              page: 1,
            })}
            variant="primary"
            size="md"
          >
            Go to page 1
          </Button>
        </div>
      </Card>
    );
  }

  if (result.items.length === 0) {
    return (
      <Card variant="lavender" className="p-8 text-center sm:p-12">
        <div className="mx-auto max-w-lg space-y-4">
          <SearchX
            className="mx-auto h-8 w-8 text-spark"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-ink">
              {filtersActive
                ? "No matching student profiles"
                : "No published profiles yet"}
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              {filtersActive
                ? "Try broadening your search or clearing active filters."
                : "Published student profiles with public consent will appear here."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {filtersActive ? (
              <Button href="/students" variant="primary" size="md">
                Clear filters
              </Button>
            ) : (
              <Button href="/login" variant="primary" size="md">
                Create profile
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const showGroupedSections =
    !filtersActive && query.sort === "recent" && result.page === 1;
  const researchers = showGroupedSections
    ? result.items.filter((s) => s.isResearcher)
    : [];
  const otherStudents = showGroupedSections
    ? result.items.filter((s) => !s.isResearcher)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <p className="text-sm font-medium text-ink">
          {result.totalCount}{" "}
          {result.totalCount === 1 ? "student" : "students"}
        </p>
        <DirectorySortSelect currentQuery={query} />
      </div>

      {showGroupedSections && researchers.length > 0 ? (
        <div className="space-y-10">
          <section aria-labelledby="researchers-heading" className="space-y-4">
            <h2
              id="researchers-heading"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              Buildemics Researchers
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {researchers.map((student) => (
                <StudentCard key={student.slug} student={student} />
              ))}
            </div>
          </section>

          {otherStudents.length > 0 ? (
            <section aria-labelledby="all-students-heading" className="space-y-4">
              <h2
                id="all-students-heading"
                className="text-lg font-semibold tracking-tight text-ink"
              >
                All students
              </h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {otherStudents.map((student) => (
                  <StudentCard key={student.slug} student={student} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((student) => (
            <StudentCard key={student.slug} student={student} />
          ))}
        </div>
      )}

      <DirectoryPagination
        query={query}
        page={result.page}
        pageSize={result.pageSize}
        totalCount={result.totalCount}
        totalPages={result.totalPages}
        currentCount={result.items.length}
      />
    </div>
  );
}

export default async function StudentsDirectoryPage({
  searchParams,
}: StudentsDirectoryPageProps) {
  const resolvedParams = await searchParams;
  const query = parseDirectorySearchParams(resolvedParams);
  const currentHref = buildDirectoryHref(query);
  const availableFilters = await fetchPublicDirectoryFilters();

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 sm:py-14">
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            Student directory
          </h1>
          <p className="max-w-2xl text-base text-muted">
            Grades 9–12 students exploring independent research and open to PhD
            mentorship.
          </p>
        </div>

        <DirectoryFilters
          currentQuery={query}
          currentHref={currentHref}
          availableFilters={availableFilters}
        />

        <Suspense key={currentHref} fallback={<DirectoryCardsSkeleton />}>
          <DirectoryResultsSection query={query} />
        </Suspense>
      </div>
    </div>
  );
}
