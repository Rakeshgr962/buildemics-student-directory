import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicDirectoryQuery } from "@/lib/directory/types";
import { buildDirectoryHref } from "@/lib/directory/urls";

interface DirectoryPaginationProps {
  query: PublicDirectoryQuery;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  currentCount: number;
}

function getVisiblePages(currentPage: number, totalPages: number): number[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
}

export function DirectoryPagination({
  query,
  page,
  pageSize,
  totalCount,
  totalPages,
  currentCount,
}: DirectoryPaginationProps) {
  if (totalCount === 0 || totalPages <= 1) {
    return null;
  }

  const startItem = currentCount > 0 ? (page - 1) * pageSize + 1 : 0;
  const endItem = currentCount > 0 ? startItem + currentCount - 1 : 0;
  const visiblePages = getVisiblePages(page, totalPages);

  function pageHref(targetPage: number): string {
    return buildDirectoryHref({
      query: query.query,
      school: query.school,
      grade: query.grade,
      skill: query.skill,
      research: query.research,
      researchersOnly: query.researchersOnly,
      sort: query.sort,
      page: targetPage,
    });
  }

  const prevPage = page > 1 ? Math.min(page - 1, totalPages) : null;
  const nextPage = page < totalPages ? page + 1 : null;

  return (
    <nav
      aria-label="Directory pagination"
      className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
    >
      <p className="text-sm text-muted">
        {currentCount > 0
          ? `Showing ${startItem}–${endItem} of ${totalCount} published ${
              totalCount === 1 ? "student" : "students"
            }`
          : `Page ${page} of ${totalPages} (${totalCount} total)`}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {prevPage ? (
          <Link
            href={pageHref(prevPage)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-spark hover:text-deep"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-border bg-white/60 px-3 text-sm font-medium text-muted opacity-50"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </span>
        )}

        {visiblePages.map((p) =>
          p === page ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-input border border-spark bg-spark px-3 text-sm font-medium text-white"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={pageHref(p)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-input border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-spark hover:text-deep"
            >
              {p}
            </Link>
          )
        )}

        {nextPage ? (
          <Link
            href={pageHref(nextPage)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-spark hover:text-deep"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-input border border-border bg-white/60 px-3 text-sm font-medium text-muted opacity-50"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}

