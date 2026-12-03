import { z } from "zod";
import { isSafeHttpUrl } from "@/lib/profile/schema";

export const DIRECTORY_PAGE_SIZE = 12;

export const DIRECTORY_SORT_OPTIONS = [
  "recent",
  "name_asc",
  "name_desc",
] as const;

export type DirectorySort = (typeof DIRECTORY_SORT_OPTIONS)[number];

export interface PublicDirectoryQuery {
  query: string | null;
  school: string | null;
  grade: string | null;
  skill: string | null;
  research: string | null;
  researchersOnly: boolean;
  sort: DirectorySort;
  page: number;
  pageSize: number;
}

export interface PublicDirectoryCard {
  slug: string;
  name: string | null;
  school: string | null;
  grade: string | null;
  headline: string | null;
  summary: string | null;
  skills: string[];
  researchTopics: string[];
  researchCount: number;
  projectsCount: number;
  isResearcher: boolean;
  publishedAt: string | null;
}

export interface PublicDirectoryPageResult {
  items: PublicDirectoryCard[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PublicDirectoryFilters {
  schools: string[];
  grades: string[];
  skills: string[];
}

export interface PublicResearchItem {
  title: string;
  question: string;
  description: string;
  methods: string[];
}

export interface PublicProjectItem {
  title: string;
  description: string;
  url: string | null;
  role: string | null;
}

export interface PublicProfileLinks {
  github: string | null;
  linkedin: string | null;
  portfolio: string | null;
  scholar: string | null;
}

export interface PublicStudentProfile {
  slug: string;
  name: string | null;
  school: string | null;
  grade: string | null;
  headline: string | null;
  summary: string | null;
  skills: string[];
  research: PublicResearchItem[];
  projects: PublicProjectItem[];
  links: PublicProfileLinks;
  isResearcher: boolean;
  publishedAt: string | null;
}

export interface PublicSitemapEntry {
  slug: string;
  publishedAt: string | null;
}

const nullableText = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  });

const safeUrlField = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 && isSafeHttpUrl(trimmed) ? trimmed : null;
  });

const stringListField = z
  .union([z.array(z.string()), z.null(), z.undefined()])
  .transform((arr) =>
    Array.isArray(arr)
      ? arr.map((item) => item.trim()).filter((item) => item.length > 0)
      : []
  );

export const rawDirectoryCardSchema = z.object({
  slug: z.string().trim().min(1),
  name: nullableText,
  school: nullableText,
  grade: nullableText,
  headline: nullableText,
  summary: nullableText,
  skills: stringListField,
  research_topics: stringListField,
  research_count: z.coerce.number().int().min(0).catch(0),
  projects_count: z.coerce.number().int().min(0).catch(0),
  is_researcher: z.boolean().optional().default(false),
  published_at: nullableText,
});

export const rawDirectoryRowSchema = z.object({
  items: z.unknown(),
  total_count: z.coerce.number().int().min(0).catch(0),
  page: z.coerce.number().int().min(1).catch(1),
  page_size: z.coerce.number().int().min(1).catch(DIRECTORY_PAGE_SIZE),
  total_pages: z.coerce.number().int().min(0).catch(0),
});

export const rawDirectoryFiltersSchema = z.object({
  schools: stringListField,
  grades: stringListField,
  skills: stringListField,
});

export const rawResearchItemSchema = z.object({
  title: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : "")),
  question: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : "")),
  description: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : "")),
  methods: stringListField,
});

export const rawProjectItemSchema = z.object({
  title: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : "")),
  description: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : "")),
  url: safeUrlField,
  role: nullableText,
});

export const rawProfileLinksSchema = z.object({
  github: safeUrlField,
  linkedin: safeUrlField,
  portfolio: safeUrlField,
  scholar: safeUrlField,
});

export const rawPublicProfileSchema = z.object({
  slug: z.string().trim().min(1),
  name: nullableText,
  school: nullableText,
  grade: nullableText,
  headline: nullableText,
  summary: nullableText,
  skills: stringListField,
  research: z.unknown(),
  projects: z.unknown(),
  links: z.unknown(),
  is_researcher: z.boolean().optional().default(false),
  published_at: nullableText,
});

export const rawSitemapEntrySchema = z.object({
  slug: z.string().trim().min(1),
  published_at: nullableText,
});

