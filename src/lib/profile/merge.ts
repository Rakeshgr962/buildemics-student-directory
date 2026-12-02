import {
  editableProfileSchema,
  MAX_PROJECT_ENTRIES,
  MAX_RESEARCH_ENTRIES,
  MAX_SKILLS,
  type AiExtractedProfile,
  type EditableProfileData,
  type ProjectEntry,
  type ResearchEntry,
} from "@/lib/profile/schema";

function normalizeTextKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function mergeScalarField(
  existing: string | null | undefined,
  suggested: string | null | undefined
): string | null {
  if (typeof existing === "string" && existing.trim().length > 0) {
    return existing;
  }
  if (typeof suggested === "string" && suggested.trim().length > 0) {
    return suggested.trim();
  }
  return null;
}

/**
 * Returns an independent deep copy of an EditableProfileData object so snapshot
 * restoration and state updates never share mutable array or object references.
 */
export function cloneEditableProfile(
  profile: EditableProfileData
): EditableProfileData {
  return {
    name: profile.name,
    school: profile.school,
    grade: profile.grade,
    headline: profile.headline,
    summary: profile.summary,
    skills: [...profile.skills],
    research: profile.research.map((entry) => ({
      ...entry,
      methods: [...(entry.methods ?? [])],
    })),
    projects: profile.projects.map((project) => ({ ...project })),
    links: { ...profile.links },
    hidden_fields: [...profile.hidden_fields],
  };
}

/**
 * Non-destructively merges AI suggestions into the current editor state:
 * - Preserves all existing non-empty text fields and external links verbatim.
 * - Fills only empty scalar fields and empty link slots.
 * - Appends only non-duplicate skills, research entries, and projects within limits.
 * - Preserves protected preferences such as hidden_fields unchanged.
 */
export function mergeAiSuggestionsIntoProfile(
  current: EditableProfileData,
  suggestions: AiExtractedProfile
): EditableProfileData {
  const base = cloneEditableProfile(current);

  const mergedSkills = [...base.skills];
  const seenSkills = new Set(mergedSkills.map((s) => s.trim().toLowerCase()));
  for (const rawSkill of suggestions.skills) {
    if (mergedSkills.length >= MAX_SKILLS) break;
    const skill = rawSkill.trim();
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (!seenSkills.has(key)) {
      seenSkills.add(key);
      mergedSkills.push(skill);
    }
  }

  const mergedResearch: ResearchEntry[] = [...base.research];
  const seenResearchTitles = new Set(
    mergedResearch.map((r) => normalizeTextKey(r.title)).filter(Boolean)
  );
  for (const entry of suggestions.research) {
    if (mergedResearch.length >= MAX_RESEARCH_ENTRIES) break;
    const title = entry.title.trim();
    const key = normalizeTextKey(title);
    if (!key || seenResearchTitles.has(key)) continue;
    seenResearchTitles.add(key);
    mergedResearch.push({
      title,
      question: entry.question.trim(),
      description: entry.description.trim(),
      methods: [...(entry.methods ?? [])],
    });
  }

  const mergedProjects: ProjectEntry[] = [...base.projects];
  const seenProjectTitles = new Set(
    mergedProjects.map((p) => normalizeTextKey(p.title)).filter(Boolean)
  );
  for (const project of suggestions.projects) {
    if (mergedProjects.length >= MAX_PROJECT_ENTRIES) break;
    const title = project.title.trim();
    const key = normalizeTextKey(title);
    if (!key || seenProjectTitles.has(key)) continue;
    seenProjectTitles.add(key);
    mergedProjects.push({
      title,
      description: project.description.trim(),
      url: project.url ?? null,
      role: project.role ?? null,
    });
  }

  const candidate: EditableProfileData = {
    name: mergeScalarField(base.name, suggestions.name),
    school: mergeScalarField(base.school, suggestions.school),
    grade: mergeScalarField(base.grade, suggestions.grade),
    headline: mergeScalarField(base.headline, suggestions.headline),
    summary: mergeScalarField(base.summary, suggestions.summary),
    skills: mergedSkills,
    research: mergedResearch,
    projects: mergedProjects,
    links: {
      github: mergeScalarField(base.links.github, suggestions.links.github),
      linkedin: mergeScalarField(base.links.linkedin, suggestions.links.linkedin),
      portfolio: mergeScalarField(
        base.links.portfolio,
        suggestions.links.portfolio
      ),
      scholar: mergeScalarField(base.links.scholar, suggestions.links.scholar),
    },
    hidden_fields: [...base.hidden_fields],
  };

  return editableProfileSchema.parse(candidate);
}

export interface MergeDiffSummary {
  fieldsToFill: string[];
  fieldsPreserved: string[];
  newSkills: string[];
  newResearchCount: number;
  newProjectsCount: number;
  newLinksCount: number;
  hasAnyApplicableChange: boolean;
}

/**
 * Summarizes which empty fields and unique items will be added when applying suggestions
 * versus which manually populated fields will be kept intact.
 */
export function summarizeMergeDiff(
  current: EditableProfileData,
  suggestions: AiExtractedProfile
): MergeDiffSummary {
  const fieldsToFill: string[] = [];
  const fieldsPreserved: string[] = [];

  const scalarLabels: Array<[string, string | null, string | null]> = [
    ["Full name", current.name, suggestions.name],
    ["Grade level", current.grade, suggestions.grade],
    ["School", current.school, suggestions.school],
    ["Headline", current.headline, suggestions.headline],
    ["Summary", current.summary, suggestions.summary],
  ];

  for (const [label, existing, suggested] of scalarLabels) {
    const hasExisting = typeof existing === "string" && existing.trim().length > 0;
    const hasSuggested =
      typeof suggested === "string" && suggested.trim().length > 0;
    if (hasExisting) {
      fieldsPreserved.push(label);
    } else if (hasSuggested) {
      fieldsToFill.push(label);
    }
  }

  const existingSkills = new Set(
    current.skills.map((s) => s.trim().toLowerCase())
  );
  const newSkills: string[] = [];
  let projectedSkillCount = current.skills.length;
  for (const rawSkill of suggestions.skills) {
    if (projectedSkillCount >= MAX_SKILLS) break;
    const trimmed = rawSkill.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!existingSkills.has(key)) {
      existingSkills.add(key);
      newSkills.push(trimmed);
      projectedSkillCount += 1;
    }
  }

  const existingResearch = new Set(
    current.research.map((r) => normalizeTextKey(r.title)).filter(Boolean)
  );
  let newResearchCount = 0;
  let projectedResearchCount = current.research.length;
  for (const r of suggestions.research) {
    if (projectedResearchCount >= MAX_RESEARCH_ENTRIES) break;
    const key = normalizeTextKey(r.title);
    if (key && !existingResearch.has(key)) {
      existingResearch.add(key);
      newResearchCount += 1;
      projectedResearchCount += 1;
    }
  }

  const existingProjects = new Set(
    current.projects.map((p) => normalizeTextKey(p.title)).filter(Boolean)
  );
  let newProjectsCount = 0;
  let projectedProjectCount = current.projects.length;
  for (const p of suggestions.projects) {
    if (projectedProjectCount >= MAX_PROJECT_ENTRIES) break;
    const key = normalizeTextKey(p.title);
    if (key && !existingProjects.has(key)) {
      existingProjects.add(key);
      newProjectsCount += 1;
      projectedProjectCount += 1;
    }
  }

  let newLinksCount = 0;
  const linkKeys = ["github", "linkedin", "portfolio", "scholar"] as const;
  for (const key of linkKeys) {
    const existingLink = current.links[key];
    const suggestedLink = suggestions.links[key];
    const hasExisting =
      typeof existingLink === "string" && existingLink.trim().length > 0;
    const hasSuggested =
      typeof suggestedLink === "string" && suggestedLink.trim().length > 0;
    if (!hasExisting && hasSuggested) {
      newLinksCount += 1;
    } else if (hasExisting) {
      fieldsPreserved.push(`Link (${key})`);
    }
  }

  const hasAnyApplicableChange =
    fieldsToFill.length > 0 ||
    newSkills.length > 0 ||
    newResearchCount > 0 ||
    newProjectsCount > 0 ||
    newLinksCount > 0;

  return {
    fieldsToFill,
    fieldsPreserved,
    newSkills,
    newResearchCount,
    newProjectsCount,
    newLinksCount,
    hasAnyApplicableChange,
  };
}

