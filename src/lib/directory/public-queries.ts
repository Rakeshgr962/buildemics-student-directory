import {
  DIRECTORY_PAGE_SIZE,
  DIRECTORY_SORT_OPTIONS,
  rawDirectoryCardSchema,
  rawDirectoryFiltersSchema,
  rawDirectoryRowSchema,
  rawProfileLinksSchema,
  rawProjectItemSchema,
  rawPublicProfileSchema,
  rawResearchItemSchema,
  rawSitemapEntrySchema,
  type DirectorySort,
  type PublicDirectoryCard,
  type PublicDirectoryFilters,
  type PublicDirectoryPageResult,
  type PublicDirectoryQuery,
  type PublicProfileLinks,
  type PublicProjectItem,
  type PublicResearchItem,
  type PublicSitemapEntry,
  type PublicStudentProfile,
} from "@/lib/directory/types";
import { createPublicClient } from "@/lib/supabase/public";

function cleanFilterParam(
  value: string | string[] | undefined,
  maxLength: number
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

export function normalizeDirectorySort(
  value: string | string[] | undefined
): DirectorySort {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") {
    return "recent";
  }
  const normalized = raw.trim().toLowerCase();
  return DIRECTORY_SORT_OPTIONS.includes(normalized as DirectorySort)
    ? (normalized as DirectorySort)
    : "recent";
}

export function normalizeDirectoryPage(
  value: string | string[] | undefined
): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string") {
    return 1;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return Math.min(10000, parsed);
}

export function parseDirectorySearchParams(
  params: Record<string, string | string[] | undefined>
): PublicDirectoryQuery {
  const researchersRaw = Array.isArray(params.researchers)
    ? params.researchers[0]
    : params.researchers;
  const researchersOnly =
    researchersRaw === "1" || researchersRaw === "true";

  return {
    query: cleanFilterParam(params.q, 120),
    school: cleanFilterParam(params.school, 160),
    grade: cleanFilterParam(params.grade, 60),
    skill: cleanFilterParam(params.skill, 60),
    research: cleanFilterParam(params.research, 120),
    researchersOnly,
    sort: normalizeDirectorySort(params.sort),
    page: normalizeDirectoryPage(params.page),
    pageSize: DIRECTORY_PAGE_SIZE,
  };
}

export async function fetchPublicDirectory(
  query: PublicDirectoryQuery
): Promise<{ result: PublicDirectoryPageResult; error: string | null }> {
  const fallback: PublicDirectoryPageResult = {
    items: [],
    totalCount: 0,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: 0,
  };

  try {
    const supabase = createPublicClient();
    const effectivePage = query.researchersOnly ? 1 : query.page;
    const effectivePageSize = query.researchersOnly ? 24 : query.pageSize;

    const { data, error } = await supabase.rpc("get_public_directory", {
      p_query: query.query,
      p_school: query.school,
      p_grade: query.grade,
      p_skill: query.skill,
      p_research: query.research,
      p_sort: query.sort,
      p_page: effectivePage,
      p_page_size: effectivePageSize,
    });

    if (error) {
      return {
        result: fallback,
        error: "Unable to load the student directory right now.",
      };
    }

    const rawRow = Array.isArray(data) ? data[0] : data;
    const parsedRow = rawDirectoryRowSchema.safeParse(rawRow);
    if (!parsedRow.success) {
      return { result: fallback, error: null };
    }

    const rawItems = Array.isArray(parsedRow.data.items)
      ? parsedRow.data.items
      : [];

    const items: PublicDirectoryCard[] = [];
    for (const item of rawItems) {
      const parsedCard = rawDirectoryCardSchema.safeParse(item);
      if (parsedCard.success) {
        items.push({
          slug: parsedCard.data.slug,
          name: parsedCard.data.name,
          school: parsedCard.data.school,
          grade: parsedCard.data.grade,
          headline: parsedCard.data.headline,
          summary: parsedCard.data.summary,
          skills: parsedCard.data.skills,
          researchTopics: parsedCard.data.research_topics,
          researchCount: parsedCard.data.research_count,
          projectsCount: parsedCard.data.projects_count,
          isResearcher: parsedCard.data.is_researcher,
          publishedAt: parsedCard.data.published_at,
        });
      }
    }

    if (query.researchersOnly) {
      const researcherItems = items.filter((item) => item.isResearcher);
      const totalCount = researcherItems.length;
      const totalPages =
        totalCount === 0 ? 0 : Math.ceil(totalCount / query.pageSize);
      const start = (query.page - 1) * query.pageSize;
      return {
        result: {
          items: researcherItems.slice(start, start + query.pageSize),
          totalCount,
          page: query.page,
          pageSize: query.pageSize,
          totalPages,
        },
        error: null,
      };
    }

    return {
      result: {
        items,
        totalCount: parsedRow.data.total_count,
        page: parsedRow.data.page,
        pageSize: parsedRow.data.page_size,
        totalPages: parsedRow.data.total_pages,
      },
      error: null,
    };
  } catch {
    return {
      result: fallback,
      error: "Unable to load the student directory right now.",
    };
  }
}

export async function fetchPublicDirectoryFilters(): Promise<PublicDirectoryFilters> {
  const fallback: PublicDirectoryFilters = {
    schools: [],
    grades: [],
    skills: [],
  };

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("get_public_directory_filters");
    if (error) {
      return fallback;
    }

    const rawRow = Array.isArray(data) ? data[0] : data;
    const parsed = rawDirectoryFiltersSchema.safeParse(rawRow);
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export async function fetchPublicProfileBySlug(
  slug: string
): Promise<PublicStudentProfile | null> {
  const trimmedSlug = slug.trim();
  if (!trimmedSlug) {
    return null;
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("get_public_profile_by_slug", {
      p_slug: trimmedSlug,
    });

    if (error) {
      return null;
    }

    const rawRow = Array.isArray(data) ? data[0] : data;
    if (!rawRow) {
      return null;
    }

    const parsedProfile = rawPublicProfileSchema.safeParse(rawRow);
    if (!parsedProfile.success) {
      return null;
    }

    const research: PublicResearchItem[] = [];
    if (Array.isArray(parsedProfile.data.research)) {
      for (const entry of parsedProfile.data.research) {
        const parsedEntry = rawResearchItemSchema.safeParse(entry);
        if (parsedEntry.success) {
          research.push(parsedEntry.data);
        }
      }
    }

    const projects: PublicProjectItem[] = [];
    if (Array.isArray(parsedProfile.data.projects)) {
      for (const entry of parsedProfile.data.projects) {
        const parsedEntry = rawProjectItemSchema.safeParse(entry);
        if (parsedEntry.success) {
          projects.push(parsedEntry.data);
        }
      }
    }

    const parsedLinks = rawProfileLinksSchema.safeParse(
      parsedProfile.data.links && typeof parsedProfile.data.links === "object"
        ? parsedProfile.data.links
        : {}
    );
    const links: PublicProfileLinks = parsedLinks.success
      ? parsedLinks.data
      : {
          github: null,
          linkedin: null,
          portfolio: null,
          scholar: null,
        };

    return {
      slug: parsedProfile.data.slug,
      name: parsedProfile.data.name,
      school: parsedProfile.data.school,
      grade: parsedProfile.data.grade,
      headline: parsedProfile.data.headline,
      summary: parsedProfile.data.summary,
      skills: parsedProfile.data.skills,
      research,
      projects,
      links,
      isResearcher: parsedProfile.data.is_researcher,
      publishedAt: parsedProfile.data.published_at,
    };
  } catch {
    return null;
  }
}

export async function fetchPublicProfileSitemap(): Promise<
  PublicSitemapEntry[]
> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase.rpc("get_public_profile_sitemap");
    if (error || !Array.isArray(data)) {
      return [];
    }

    const entries: PublicSitemapEntry[] = [];
    for (const row of data) {
      const parsed = rawSitemapEntrySchema.safeParse(row);
      if (parsed.success) {
        entries.push({
          slug: parsed.data.slug,
          publishedAt: parsed.data.published_at,
        });
      }
    }
    return entries;
  } catch {
    return [];
  }
}

