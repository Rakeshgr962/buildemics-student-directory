import { Suspense } from "react";
import type { Metadata } from "next";
import { AlertCircle, SearchX, Users } from "lucide-react";
import { DirectoryFilters } from "@/components/directory/directory-filters";
import { DirectoryPagination } from "@/components/directory/directory-pagination";
import { StudentCard } from "@/components/directory/student-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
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
  title: "Student Directory | Buildemics Student Directory",
  description:
    "Browse published school student researchers by school, grade, skills, and research interests.",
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
      <div className="h-5 w-44 animate-pulse rounded bg-border/60" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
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
            <div className="flex gap-2 pt-2">
              <div className="h-6 w-20 animate-pulse rounded-full bg-lavender" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-lavender" />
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
              Return to page 1 to browse available profiles.
            </p>
          </div>
          <Button
            href={buildDirectoryHref({
              query: query.query,
              school: query.school,
              grade: query.grade,
              skill: query.skill,
              research: query.research,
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
                : "No published profiles in the directory yet"}
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              {filtersActive
                ? "Try broadening your search terms or clearing one of the active school, grade, skill, or research filters."
                : "Student profiles only appear here after explicit public directory consent and publication from a student account."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {filtersActive ? (
              <Button href="/students" variant="primary" size="md">
                Clear all filters
              </Button>
            ) : (
              <Button href="/register" variant="primary" size="md">
                Create a student profile
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Badge>
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          {result.totalCount}{" "}
          {result.totalCount === 1
            ? "matching student"
            : "matching students"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {result.items.map((student) => (
          <StudentCard key={student.slug} student={student} />
        ))}
      </div>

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
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-8">
        <div className="border-b border-border pb-8">
          <SectionHeading
            as="h1"
            eyebrow="PUBLIC STUDENT DIRECTORY"
            heading="Discover student researchers"
            description="Browse school students who have opted in and published their research interests, projects, and academic profiles for mentor discovery."
          />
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
