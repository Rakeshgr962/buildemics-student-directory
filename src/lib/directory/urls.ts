import type { DirectorySort, PublicDirectoryQuery } from "@/lib/directory/types";

export interface DirectoryHrefParams {
  query?: string | null;
  school?: string | null;
  grade?: string | null;
  skill?: string | null;
  research?: string | null;
  researchersOnly?: boolean;
  sort?: DirectorySort;
  page?: number;
}

export function buildDirectoryHref(params: DirectoryHrefParams): string {
  const sp = new URLSearchParams();

  if (params.query && params.query.trim()) {
    sp.set("q", params.query.trim());
  }
  if (params.school && params.school.trim()) {
    sp.set("school", params.school.trim());
  }
  if (params.grade && params.grade.trim()) {
    sp.set("grade", params.grade.trim());
  }
  if (params.skill && params.skill.trim()) {
    sp.set("skill", params.skill.trim());
  }
  if (params.research && params.research.trim()) {
    sp.set("research", params.research.trim());
  }
  if (params.researchersOnly) {
    sp.set("researchers", "1");
  }
  if (params.sort && params.sort !== "recent") {
    sp.set("sort", params.sort);
  }
  if (params.page && params.page > 1) {
    sp.set("page", String(params.page));
  }

  const qs = sp.toString();
  return qs ? `/students?${qs}` : "/students";
}

export function hasActiveDirectoryFilters(query: PublicDirectoryQuery): boolean {
  return Boolean(
    query.query ||
      query.school ||
      query.grade ||
      query.skill ||
      query.research ||
      query.researchersOnly ||
      query.sort !== "recent"
  );
}

