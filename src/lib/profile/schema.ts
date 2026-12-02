import { z } from "zod";

export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SKILLS = 20;
export const MAX_RESEARCH_ENTRIES = 8;
export const MAX_PROJECT_ENTRIES = 8;
export const MAX_PROJECT_NOTES_CHARS = 4000;

export const ALLOWED_HIDDEN_FIELDS = [
  "school",
  "grade",
  "skills",
  "research",
  "projects",
  "links",
] as const;

export type HiddenFieldKey = (typeof ALLOWED_HIDDEN_FIELDS)[number];

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function nullableTrimmedString(maxLength: number, label: string) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (typeof val !== "string") return null;
      const trimmed = val.trim();
      return trimmed.length > 0 ? trimmed : null;
    })
    .refine((val) => val === null || val.length <= maxLength, {
      message: `${label} must be at most ${maxLength} characters.`,
    });
}

export const optionalSafeUrlSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((val) => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    return trimmed.length > 0 ? trimmed : null;
  })
  .refine((val) => val === null || val.length <= 300, {
    message: "Links must be at most 300 characters.",
  })
  .refine((val) => val === null || isSafeHttpUrl(val), {
    message: "Links must use http:// or https://.",
  });

const trimmedSkillSchema = z
  .string()
  .trim()
  .min(1, "Skill cannot be empty.")
  .max(60, "Each skill must be at most 60 characters.");

export const skillsSchema = z
  .array(trimmedSkillSchema)
  .max(MAX_SKILLS, `You can add at most ${MAX_SKILLS} skills.`)
  .transform((items) => {
    const seen = new Set<string>();
    const deduped: string[] = [];
    for (const item of items) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
    }
    return deduped;
  });

export const researchEntrySchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, "Research title is required.")
    .max(160, "Research title must be at most 160 characters."),
  question: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : ""))
    .refine((v) => v.length <= 500, {
      message: "Research question must be at most 500 characters.",
    }),
  description: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : ""))
    .refine((v) => v.length <= 1000, {
      message: "Research description must be at most 1000 characters.",
    }),
  methods: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Method cannot be empty.")
        .max(60, "Each method must be at most 60 characters.")
    )
    .max(10, "Each research entry can include at most 10 methods.")
    .optional()
    .default([]),
});

export const projectEntrySchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, "Project title is required.")
    .max(160, "Project title must be at most 160 characters."),
  description: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => (typeof v === "string" ? v.trim() : ""))
    .refine((v) => v.length <= 1000, {
      message: "Project description must be at most 1000 characters.",
    }),
  url: optionalSafeUrlSchema,
  role: nullableTrimmedString(80, "Project role"),
});

export const linksSchema = z.strictObject({
  github: optionalSafeUrlSchema,
  linkedin: optionalSafeUrlSchema,
  portfolio: optionalSafeUrlSchema,
  scholar: optionalSafeUrlSchema,
});

export const hiddenFieldsSchema = z
  .array(z.enum(ALLOWED_HIDDEN_FIELDS))
  .max(ALLOWED_HIDDEN_FIELDS.length)
  .transform((items) => Array.from(new Set(items)));

export const aiExtractedProfileSchema = z.strictObject({
  name: nullableTrimmedString(120, "Name"),
  school: nullableTrimmedString(160, "School"),
  grade: nullableTrimmedString(60, "Grade"),
  headline: nullableTrimmedString(180, "Headline"),
  summary: nullableTrimmedString(1500, "Summary"),
  skills: skillsSchema.default([]),
  research: z
    .array(researchEntrySchema)
    .max(
      MAX_RESEARCH_ENTRIES,
      `You can include at most ${MAX_RESEARCH_ENTRIES} research entries.`
    )
    .default([]),
  projects: z
    .array(projectEntrySchema)
    .max(
      MAX_PROJECT_ENTRIES,
      `You can include at most ${MAX_PROJECT_ENTRIES} projects.`
    )
    .default([]),
  links: linksSchema.default({
    github: null,
    linkedin: null,
    portfolio: null,
    scholar: null,
  }),
});

export const editableProfileSchema = aiExtractedProfileSchema.extend({
  hidden_fields: hiddenFieldsSchema.default([]),
});

export const publishProfileSchema = editableProfileSchema
  .extend({
    name: z
      .string()
      .trim()
      .min(2, "Your full name is required (at least 2 characters) before publishing.")
      .max(120, "Name must be at most 120 characters."),
    headline: z
      .string()
      .trim()
      .min(5, "Please add a short research headline (at least 5 characters) before publishing.")
      .max(180, "Headline must be at most 180 characters."),
    summary: z
      .string()
      .trim()
      .min(20, "Please provide a research summary (at least 20 characters) before publishing.")
      .max(1500, "Summary must be at most 1500 characters."),
  })
  .refine(
    (data) =>
      data.skills.length > 0 ||
      data.research.length > 0 ||
      data.projects.length > 0,
    {
      message:
        "Add at least one skill, research interest, or project before publishing.",
      path: ["projects"],
    }
  );

export const generateProfileRequestSchema = z.strictObject({
  notes: z
    .union([z.string(), z.undefined()])
    .transform((val) => (typeof val === "string" ? val.trim() : ""))
    .refine((val) => val.length <= MAX_PROJECT_NOTES_CHARS, {
      message: `Project notes must be at most ${MAX_PROJECT_NOTES_CHARS} characters.`,
    }),
  useStoredResume: z.boolean().optional().default(true),
});

export type ResearchEntry = z.infer<typeof researchEntrySchema>;
export type ProjectEntry = z.infer<typeof projectEntrySchema>;
export type ProfileLinks = z.infer<typeof linksSchema>;
export type AiExtractedProfile = z.infer<typeof aiExtractedProfileSchema>;
export type EditableProfileData = z.infer<typeof editableProfileSchema>;
export type ProfileStatus = "empty" | "draft" | "published";

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  return first?.message ?? "Invalid profile data.";
}

