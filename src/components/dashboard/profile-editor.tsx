"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  FileText,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  publishProfileAction,
  saveProfileDraftAction,
  unpublishProfileAction,
} from "@/app/dashboard/profile/actions";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  cloneEditableProfile,
  mergeAiSuggestionsIntoProfile,
  summarizeMergeDiff,
} from "@/lib/profile/merge";
import {
  ALLOWED_HIDDEN_FIELDS,
  MAX_PROJECT_ENTRIES,
  MAX_PROJECT_NOTES_CHARS,
  MAX_RESEARCH_ENTRIES,
  MAX_RESUME_SIZE_BYTES,
  MAX_SKILLS,
  type AiExtractedProfile,
  type EditableProfileData,
  type HiddenFieldKey,
  type ProfileStatus,
  type ProjectEntry,
  type ResearchEntry,
} from "@/lib/profile/schema";

interface ProfileEditorProps {
  initialProfile: EditableProfileData;
  initialStatus: ProfileStatus;
  initialIsPublic: boolean;
  initialPublicConsent: boolean;
  initialHasResume: boolean;
  initialSlug: string | null;
  initialAiGeneratedAt: string | null;
  initialPublishedAt: string | null;
}

const INPUT_CLASS =
  "h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:bg-chalk disabled:opacity-60";

const TEXTAREA_CLASS =
  "w-full rounded-input border border-border bg-white px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark disabled:bg-chalk disabled:opacity-60";

const HIDDEN_FIELD_LABELS: Record<HiddenFieldKey, string> = {
  school: "School name",
  grade: "Grade level",
  skills: "Skills list",
  research: "Research entries",
  projects: "Project entries",
  links: "External links",
};

function formatStatusLabel(status: ProfileStatus): string {
  switch (status) {
    case "published":
      return "Published";
    case "draft":
      return "Draft";
    case "empty":
    default:
      return "Empty";
  }
}

export function ProfileEditor({
  initialProfile,
  initialStatus,
  initialIsPublic,
  initialPublicConsent,
  initialHasResume,
  initialSlug,
  initialAiGeneratedAt,
  initialPublishedAt,
}: ProfileEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<EditableProfileData>(() =>
    cloneEditableProfile(initialProfile)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<EditableProfileData>(() =>
    cloneEditableProfile(initialProfile)
  );
  const [status, setStatus] = useState<ProfileStatus>(initialStatus);
  const [isPublic, setIsPublic] = useState<boolean>(initialIsPublic);
  const [hasResume, setHasResume] = useState<boolean>(initialHasResume);
  const [slug, setSlug] = useState<string | null>(initialSlug);
  const [aiGeneratedAt, setAiGeneratedAt] = useState<string | null>(
    initialAiGeneratedAt
  );
  const [publishedAt, setPublishedAt] = useState<string | null>(
    initialPublishedAt
  );

  const [projectNotes, setProjectNotes] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const [aiPreview, setAiPreview] = useState<{
    suggestions: AiExtractedProfile;
    generatedAt: string | null;
    applied: boolean;
  } | null>(null);
  const [preGenerationForm, setPreGenerationForm] =
    useState<EditableProfileData | null>(null);
  const [preGenerationAppliedFlag, setPreGenerationAppliedFlag] =
    useState(false);
  const [hasUnsavedAiChanges, setHasUnsavedAiChanges] = useState(false);

  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isDeletingResume, setIsDeletingResume] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPendingAction, startTransition] = useTransition();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isBusy =
    isUploadingResume || isDeletingResume || isGenerating || isPendingAction;

  function clearBanners() {
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    clearBanners();

    if (file.type !== "application/pdf") {
      setErrorMessage("Only PDF files (application/pdf) are accepted.");
      return;
    }
    if (file.size <= 0 || file.size > MAX_RESUME_SIZE_BYTES) {
      setErrorMessage("Resume PDF must be 5 MB or smaller.");
      return;
    }

    setIsUploadingResume(true);
    try {
      const body = new FormData();
      body.append("file", file);

      const response = await fetch("/api/profile/resume", {
        method: "POST",
        body,
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        hasResume?: boolean;
      };

      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error ?? "Unable to upload PDF resume.");
        return;
      }

      setHasResume(true);
      setSuccessMessage(
        "Resume PDF uploaded privately to your account storage."
      );
    } catch {
      setErrorMessage("Unable to upload resume right now. Please try again.");
    } finally {
      setIsUploadingResume(false);
    }
  }

  async function handleRemoveResume() {
    clearBanners();
    setIsDeletingResume(true);

    try {
      const response = await fetch("/api/profile/resume", {
        method: "DELETE",
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error ?? "Unable to remove resume.");
        return;
      }

      setHasResume(false);
      setSuccessMessage("Uploaded resume removed from your account.");
    } catch {
      setErrorMessage("Unable to remove resume right now. Please try again.");
    } finally {
      setIsDeletingResume(false);
    }
  }

  async function handleGenerateWithAi() {
    clearBanners();

    const trimmedNotes = projectNotes.trim();
    if (!hasResume && trimmedNotes.length === 0) {
      setErrorMessage(
        "Upload a PDF resume or enter project notes before generating suggestions."
      );
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/profile/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: trimmedNotes,
          useStoredResume: hasResume,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        savedAsDraft?: boolean;
        isPublished?: boolean;
        suggestions?: AiExtractedProfile;
        generatedAt?: string | null;
      };

      if (!response.ok || !payload.ok || !payload.suggestions) {
        setErrorMessage(
          payload.error ?? "Unable to generate profile suggestions with AI."
        );
        return;
      }

      if (!aiPreview || aiPreview.applied) {
        setPreGenerationForm(cloneEditableProfile(form));
        setPreGenerationAppliedFlag(hasUnsavedAiChanges);
      }

      setAiPreview({
        suggestions: payload.suggestions,
        generatedAt: payload.generatedAt ?? null,
        applied: false,
      });

      setSuccessMessage(
        isPublic || payload.isPublished
          ? "AI suggestions ready. Your live published profile has not changed—review below to apply or discard."
          : "AI suggestions ready. Your saved profile and editor values have not changed—review below to apply or discard."
      );
    } catch {
      setErrorMessage(
        "Unable to reach AI extraction service. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApplySuggestions() {
    if (!aiPreview || aiPreview.applied) return;
    clearBanners();

    const merged = mergeAiSuggestionsIntoProfile(form, aiPreview.suggestions);
    setForm(merged);
    setHasUnsavedAiChanges(true);
    setAiPreview({
      ...aiPreview,
      applied: true,
    });

    setSuccessMessage(
      isPublic
        ? "AI suggestions merged into empty fields in the editor (unsaved). Your live published profile has not changed—click Save draft or Update & keep published to save."
        : "AI suggestions merged into empty fields in the editor (not saved yet). Existing values were kept—click Save draft when ready to save."
    );
  }

  function handleDiscardAiPreview() {
    clearBanners();
    if (preGenerationForm) {
      setForm(cloneEditableProfile(preGenerationForm));
    } else {
      setForm(cloneEditableProfile(savedSnapshot));
    }
    setHasUnsavedAiChanges(preGenerationAppliedFlag);
    setAiPreview(null);
    setPreGenerationForm(null);
    setPreGenerationAppliedFlag(false);
    setSuccessMessage(
      "Discarded AI preview and restored the editor to its pre-generation state."
    );
  }

  function handleSaveDraft() {
    clearBanners();

    startTransition(async () => {
      const result = await saveProfileDraftAction({
        profile: form,
        fromAiPreview: hasUnsavedAiChanges,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to save draft.");
        return;
      }

      setSavedSnapshot(cloneEditableProfile(form));
      setStatus("draft");
      setIsPublic(false);
      setAiPreview(null);
      setPreGenerationForm(null);
      setPreGenerationAppliedFlag(false);
      setHasUnsavedAiChanges(false);
      if (result.aiGeneratedAt) {
        setAiGeneratedAt(result.aiGeneratedAt);
      }
      setSuccessMessage("Profile draft saved privately.");
    });
  }

  function handlePublish() {
    clearBanners();

    startTransition(async () => {
      const result = await publishProfileAction(form, {
        fromAiPreview: hasUnsavedAiChanges,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to publish profile.");
        return;
      }

      setSavedSnapshot(cloneEditableProfile(form));
      setStatus("published");
      setIsPublic(true);
      setSlug(result.slug ?? slug);
      setPublishedAt(result.publishedAt ?? publishedAt);
      if (hasUnsavedAiChanges) {
        setAiGeneratedAt(result.publishedAt ?? new Date().toISOString());
      }
      setAiPreview(null);
      setPreGenerationForm(null);
      setPreGenerationAppliedFlag(false);
      setHasUnsavedAiChanges(false);
      setSuccessMessage(
        "Your research profile is now published to the directory."
      );
    });
  }

  function handleUnpublish() {
    clearBanners();

    startTransition(async () => {
      const result = await unpublishProfileAction();

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to unpublish profile.");
        return;
      }

      setStatus("draft");
      setIsPublic(false);
      setSuccessMessage(
        "Your profile has been unpublished and returned to private draft status."
      );
    });
  }

  function handleAddSkill() {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (form.skills.length >= MAX_SKILLS) {
      setErrorMessage(`You can add at most ${MAX_SKILLS} skills.`);
      return;
    }
    const exists = form.skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setSkillInput("");
      return;
    }
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed.slice(0, 60)],
    }));
    setSkillInput("");
  }

  function handleRemoveSkill(skillToRemove: string) {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  }

  function handleAddResearch() {
    if (form.research.length >= MAX_RESEARCH_ENTRIES) {
      setErrorMessage(
        `You can include at most ${MAX_RESEARCH_ENTRIES} research entries.`
      );
      return;
    }
    const emptyEntry: ResearchEntry = {
      title: "",
      question: "",
      description: "",
      methods: [],
    };
    setForm((prev) => ({
      ...prev,
      research: [...prev.research, emptyEntry],
    }));
  }

  function handleUpdateResearch(
    index: number,
    patch: Partial<ResearchEntry>
  ) {
    setForm((prev) => ({
      ...prev,
      research: prev.research.map((entry, idx) =>
        idx === index ? { ...entry, ...patch } : entry
      ),
    }));
  }

  function handleRemoveResearch(index: number) {
    setForm((prev) => ({
      ...prev,
      research: prev.research.filter((_, idx) => idx !== index),
    }));
  }

  function handleAddProject() {
    if (form.projects.length >= MAX_PROJECT_ENTRIES) {
      setErrorMessage(
        `You can include at most ${MAX_PROJECT_ENTRIES} projects.`
      );
      return;
    }
    const emptyProject: ProjectEntry = {
      title: "",
      description: "",
      url: null,
      role: null,
    };
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, emptyProject],
    }));
  }

  function handleUpdateProject(
    index: number,
    patch: Partial<ProjectEntry>
  ) {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.map((entry, idx) =>
        idx === index ? { ...entry, ...patch } : entry
      ),
    }));
  }

  function handleRemoveProject(index: number) {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, idx) => idx !== index),
    }));
  }

  function toggleHiddenField(field: HiddenFieldKey) {
    setForm((prev) => {
      const exists = prev.hidden_fields.includes(field);
      return {
        ...prev,
        hidden_fields: exists
          ? prev.hidden_fields.filter((f) => f !== field)
          : [...prev.hidden_fields, field],
      };
    });
  }

  const previewSummary =
    aiPreview && !aiPreview.applied
      ? summarizeMergeDiff(form, aiPreview.suggestions)
      : null;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-input text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to dashboard
          </Link>
          <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl">
            Edit your research profile
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Upload an optional PDF resume or enter project notes to generate a
            draft with AI, edit every field directly, and choose when to publish.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge>Status: {formatStatusLabel(status)}</Badge>
          <Badge>{isPublic ? "Public" : "Private"}</Badge>
          <Badge>
            {initialPublicConsent ? "Consent Granted" : "Consent Off"}
          </Badge>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-input border border-[#E5B8B8] bg-[#FDF4F4] p-4 text-sm text-[#7A1F1F]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-input border border-lilac/50 bg-lavender p-4 text-sm text-deep"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{successMessage}</span>
        </div>
      ) : null}

      {/* Resume upload & AI extraction */}
      <Card className="p-6 sm:p-8">
        <div className="space-y-6">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="text-lg font-semibold text-ink">
              1. Resume PDF &amp; AI Draft Extraction
            </h2>
            <p className="text-sm text-muted">
              Use a PDF resume, project notes, or both to generate reviewable AI
              suggestions. Suggestions never overwrite existing values or save
              automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <p className="text-sm font-medium text-ink">
                Resume PDF (optional · max 5 MB)
              </p>
              <div className="rounded-input border border-border bg-chalk p-4">
                <div className="flex items-start gap-3">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0 text-spark"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-medium text-ink">
                      {hasResume
                        ? "Private resume PDF stored"
                        : "No resume uploaded"}
                    </p>
                    <p className="text-xs text-muted">
                      {hasResume
                        ? "Stored privately in your account folder and never publicly linked."
                        : "PDF only, verified up to 5 MB."}
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  aria-label="Upload resume PDF"
                  onChange={handleResumeChange}
                  className="sr-only"
                />

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBusy}
                  >
                    {isUploadingResume ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isUploadingResume
                      ? "Uploading..."
                      : hasResume
                        ? "Replace PDF"
                        : "Upload PDF"}
                  </Button>

                  {hasResume ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveResume}
                      disabled={isBusy}
                    >
                      {isDeletingResume ? (
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      {isDeletingResume ? "Removing..." : "Remove"}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="ai-project-notes"
                  className="block text-sm font-medium text-ink"
                >
                  Project notes &amp; research context (optional)
                </label>
                <span className="text-xs text-muted">
                  {projectNotes.length}/{MAX_PROJECT_NOTES_CHARS}
                </span>
              </div>
              <textarea
                id="ai-project-notes"
                rows={4}
                maxLength={MAX_PROJECT_NOTES_CHARS}
                value={projectNotes}
                onChange={(e) => setProjectNotes(e.target.value)}
                disabled={isBusy}
                placeholder="Describe any experiments, independent projects, research questions, coursework, or links you want extracted into a draft..."
                className={TEXTAREA_CLASS}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  {aiGeneratedAt
                    ? `Last AI draft saved ${new Date(
                        aiGeneratedAt
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}`
                    : "Works with resume only, notes only, or both."}
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleGenerateWithAi}
                  disabled={isBusy}
                >
                  {isGenerating ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isGenerating ? "Generating draft..." : "Generate draft with AI"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {aiPreview ? (
        <Card variant="lavender" className="p-6 sm:p-8">
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-4 border-b border-lilac/40 pb-4 sm:flex-row sm:items-start">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-4 w-4 text-spark" aria-hidden="true" />
                  <h2 className="text-lg font-semibold text-deep">
                    {aiPreview.applied
                      ? "AI suggestions merged into editor (unsaved)"
                      : "AI suggestions preview"}
                  </h2>
                  <Badge>
                    {aiPreview.applied
                      ? "Merged · Not saved"
                      : "Preview only · DB unchanged"}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-ink">
                  {aiPreview.applied
                    ? isPublic
                      ? "Empty fields and unique items were merged without overwriting existing entries. Your live published profile is still unchanged—click Save draft or Update & keep published below to persist, or Discard preview to undo."
                      : "Empty fields and unique items were merged into the editor without overwriting existing values. Click Save draft below to persist these changes to your account, or Discard preview to restore pre-generation values."
                    : isPublic
                      ? "Your live published profile and editor fields have not changed. Applying merges only into empty fields and adds non-duplicate items without publishing or saving."
                      : "Your saved profile and editor values have not changed. Applying merges only into empty fields and adds non-duplicate items without saving to the database."}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {!aiPreview.applied ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleApplySuggestions}
                    disabled={isBusy}
                  >
                    Apply suggestions
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleDiscardAiPreview}
                  disabled={isBusy}
                >
                  Discard preview
                </Button>
              </div>
            </div>

            {!aiPreview.applied && previewSummary ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-input border border-lilac/40 bg-white p-3.5 text-xs">
                    <p className="font-semibold text-ink">
                      Empty fields &amp; new items to merge
                    </p>
                    <ul className="mt-1.5 space-y-1 text-muted">
                      <li>
                        Text fields:{" "}
                        {previewSummary.fieldsToFill.length > 0
                          ? previewSummary.fieldsToFill.join(", ")
                          : "None (existing text fields already populated)"}
                      </li>
                      <li>
                        New skills:{" "}
                        {previewSummary.newSkills.length > 0
                          ? previewSummary.newSkills.join(", ")
                          : "None"}
                      </li>
                      <li>
                        New research entries: {previewSummary.newResearchCount} ·
                        New projects: {previewSummary.newProjectsCount} · New
                        links: {previewSummary.newLinksCount}
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-input border border-lilac/40 bg-white p-3.5 text-xs">
                    <p className="font-semibold text-ink">
                      Protected &amp; preserved values
                    </p>
                    <ul className="mt-1.5 space-y-1 text-muted">
                      <li>
                        Manual fields kept untouched:{" "}
                        {previewSummary.fieldsPreserved.length > 0
                          ? previewSummary.fieldsPreserved.join(", ")
                          : "None yet"}
                      </li>
                      <li>
                        Existing skills, research, projects, privacy toggles, and
                        consent settings remain protected.
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-input border border-lilac/40 bg-white p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="font-medium text-muted">Name: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.name ?? "Not found"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-muted">Grade: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.grade ?? "Not found"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-medium text-muted">School: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.school ?? "Not found"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-medium text-muted">Headline: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.headline ?? "Not found"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-medium text-muted">Summary: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.summary ?? "Not found"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-medium text-muted">
                      Extracted skills:{" "}
                    </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.skills.length > 0
                        ? aiPreview.suggestions.skills.join(", ")
                        : "None"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-muted">
                      Research entries:{" "}
                    </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.research.length > 0
                        ? aiPreview.suggestions.research
                            .map((r) => r.title)
                            .join("; ")
                        : "None"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-muted">Projects: </span>
                    <span className="text-ink">
                      {aiPreview.suggestions.projects.length > 0
                        ? aiPreview.suggestions.projects
                            .map((p) => p.title)
                            .join("; ")
                        : "None"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-medium text-muted">Links: </span>
                    <span className="text-ink">
                      {[
                        aiPreview.suggestions.links.github,
                        aiPreview.suggestions.links.linkedin,
                        aiPreview.suggestions.links.portfolio,
                        aiPreview.suggestions.links.scholar,
                      ]
                        .filter(Boolean)
                        .join(", ") || "None"}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}

      {/* Edit form + live directory card preview */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
      {/* Core editable profile fields */}
      <Card className="p-6 sm:p-8">
        <div className="space-y-6">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="text-lg font-semibold text-ink">
              2. Identity &amp; Academic Background
            </h2>
            <p className="text-sm text-muted">
              Review and edit your profile details. Name, headline, and summary
              are required before publishing.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-ink"
              >
                Full name *
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={120}
                value={form.name ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    name: e.target.value || null,
                  }))
                }
                disabled={isBusy}
                placeholder="Your full name"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-grade"
                className="block text-sm font-medium text-ink"
              >
                Grade level
              </label>
              <input
                id="profile-grade"
                type="text"
                maxLength={60}
                value={form.grade ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    grade: e.target.value || null,
                  }))
                }
                disabled={isBusy}
                placeholder="e.g. 11th Grade"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-school"
                className="block text-sm font-medium text-ink"
              >
                School
              </label>
              <input
                id="profile-school"
                type="text"
                maxLength={160}
                value={form.school ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    school: e.target.value || null,
                  }))
                }
                disabled={isBusy}
                placeholder="Your high school or secondary institution"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-headline"
                className="block text-sm font-medium text-ink"
              >
                Research headline *
              </label>
              <input
                id="profile-headline"
                type="text"
                maxLength={180}
                value={form.headline ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    headline: e.target.value || null,
                  }))
                }
                disabled={isBusy}
                placeholder="e.g. Exploring computational modeling for local water quality sensing"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-summary"
                className="block text-sm font-medium text-ink"
              >
                Research summary *
              </label>
              <textarea
                id="profile-summary"
                rows={4}
                maxLength={1500}
                value={form.summary ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    summary: e.target.value || null,
                  }))
                }
                disabled={isBusy}
                placeholder="Summarize the questions you are exploring, relevant coursework or tools, and what kind of PhD mentorship you are seeking."
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Skills */}
      <Card className="p-6 sm:p-8">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">3. Skills</h2>
              <p className="text-sm text-muted">
                Add up to {MAX_SKILLS} programming, lab, or analytical skills.
              </p>
            </div>
            <span className="text-xs font-medium text-muted">
              {form.skills.length}/{MAX_SKILLS}
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              aria-label="Add a skill"
              maxLength={60}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              disabled={isBusy || form.skills.length >= MAX_SKILLS}
              placeholder="e.g. Python, Wet Lab PCR, R, CAD"
              className={INPUT_CLASS}
            />
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleAddSkill}
              disabled={
                isBusy ||
                !skillInput.trim() ||
                form.skills.length >= MAX_SKILLS
              }
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add skill
            </Button>
          </div>

          {form.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-lilac/40 bg-lavender py-1 pl-3 pr-2 text-xs font-medium text-deep"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    disabled={isBusy}
                    aria-label={`Remove ${skill}`}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-deep transition-colors hover:bg-deep hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">No skills added yet.</p>
          )}
        </div>
      </Card>

      {/* Research entries */}
      <Card className="p-6 sm:p-8">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">
                4. Research Interests &amp; Experience
              </h2>
              <p className="text-sm text-muted">
                Document up to {MAX_RESEARCH_ENTRIES} investigations, reading
                tracks, or research experiences.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleAddResearch}
              disabled={isBusy || form.research.length >= MAX_RESEARCH_ENTRIES}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add research entry
            </Button>
          </div>

          {form.research.length === 0 ? (
            <p className="text-sm text-muted">
              No research entries added yet.
            </p>
          ) : (
            <div className="space-y-4">
              {form.research.map((entry, idx) => (
                <div
                  key={`research-${idx}`}
                  className="space-y-4 rounded-input border border-border bg-chalk p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-spark">
                      Research Entry {idx + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveResearch(idx)}
                      disabled={isBusy}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={`research-title-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Title *
                      </label>
                      <input
                        id={`research-title-${idx}`}
                        type="text"
                        maxLength={160}
                        value={entry.title}
                        onChange={(e) =>
                          handleUpdateResearch(idx, { title: e.target.value })
                        }
                        disabled={isBusy}
                        placeholder="Topic or research track title"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`research-question-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Research question
                      </label>
                      <input
                        id={`research-question-${idx}`}
                        type="text"
                        maxLength={500}
                        value={entry.question}
                        onChange={(e) =>
                          handleUpdateResearch(idx, {
                            question: e.target.value,
                          })
                        }
                        disabled={isBusy}
                        placeholder="Key question you are investigating"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`research-desc-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Description
                      </label>
                      <textarea
                        id={`research-desc-${idx}`}
                        rows={3}
                        maxLength={1000}
                        value={entry.description}
                        onChange={(e) =>
                          handleUpdateResearch(idx, {
                            description: e.target.value,
                          })
                        }
                        disabled={isBusy}
                        placeholder="Context, findings, or literature notes"
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`research-methods-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Methods (comma-separated)
                      </label>
                      <input
                        id={`research-methods-${idx}`}
                        type="text"
                        value={(entry.methods ?? []).join(", ")}
                        onChange={(e) =>
                          handleUpdateResearch(idx, {
                            methods: e.target.value
                              .split(",")
                              .map((m) => m.trim())
                              .filter(Boolean)
                              .slice(0, 10),
                          })
                        }
                        disabled={isBusy}
                        placeholder="e.g. Regression analysis, PyTorch, Spectrophotometry"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Projects */}
      <Card className="p-6 sm:p-8">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">5. Projects</h2>
              <p className="text-sm text-muted">
                Add up to {MAX_PROJECT_ENTRIES} independent builds, prototypes,
                or lab projects.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleAddProject}
              disabled={isBusy || form.projects.length >= MAX_PROJECT_ENTRIES}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add project
            </Button>
          </div>

          {form.projects.length === 0 ? (
            <p className="text-sm text-muted">No projects added yet.</p>
          ) : (
            <div className="space-y-4">
              {form.projects.map((project, idx) => (
                <div
                  key={`project-${idx}`}
                  className="space-y-4 rounded-input border border-border bg-chalk p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.06em] text-spark">
                      Project {idx + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveProject(idx)}
                      disabled={isBusy}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={`project-title-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Project title *
                      </label>
                      <input
                        id={`project-title-${idx}`}
                        type="text"
                        maxLength={160}
                        value={project.title}
                        onChange={(e) =>
                          handleUpdateProject(idx, { title: e.target.value })
                        }
                        disabled={isBusy}
                        placeholder="Project name"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`project-role-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Role (optional)
                      </label>
                      <input
                        id={`project-role-${idx}`}
                        type="text"
                        maxLength={80}
                        value={project.role ?? ""}
                        onChange={(e) =>
                          handleUpdateProject(idx, {
                            role: e.target.value || null,
                          })
                        }
                        disabled={isBusy}
                        placeholder="e.g. Lead Developer, Researcher"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        htmlFor={`project-url-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Project URL (https:// or http://, optional)
                      </label>
                      <input
                        id={`project-url-${idx}`}
                        type="url"
                        maxLength={300}
                        value={project.url ?? ""}
                        onChange={(e) =>
                          handleUpdateProject(idx, {
                            url: e.target.value || null,
                          })
                        }
                        disabled={isBusy}
                        placeholder="https://github.com/..."
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        htmlFor={`project-desc-${idx}`}
                        className="block text-sm font-medium text-ink"
                      >
                        Description
                      </label>
                      <textarea
                        id={`project-desc-${idx}`}
                        rows={3}
                        maxLength={1000}
                        value={project.description}
                        onChange={(e) =>
                          handleUpdateProject(idx, {
                            description: e.target.value,
                          })
                        }
                        disabled={isBusy}
                        placeholder="What did you build or investigate?"
                        className={TEXTAREA_CLASS}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* External Links & Per-Field Privacy */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-5">
            <div className="space-y-1 border-b border-border pb-4">
              <h2 className="text-lg font-semibold text-ink">
                6. External Links
              </h2>
              <p className="text-sm text-muted">
                Optional http:// or https:// links to your public work.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="link-github"
                  className="block text-sm font-medium text-ink"
                >
                  GitHub
                </label>
                <input
                  id="link-github"
                  type="url"
                  maxLength={300}
                  value={form.links.github ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      links: {
                        ...prev.links,
                        github: e.target.value || null,
                      },
                    }))
                  }
                  disabled={isBusy}
                  placeholder="https://github.com/username"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="link-linkedin"
                  className="block text-sm font-medium text-ink"
                >
                  LinkedIn
                </label>
                <input
                  id="link-linkedin"
                  type="url"
                  maxLength={300}
                  value={form.links.linkedin ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      links: {
                        ...prev.links,
                        linkedin: e.target.value || null,
                      },
                    }))
                  }
                  disabled={isBusy}
                  placeholder="https://linkedin.com/in/username"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="link-portfolio"
                  className="block text-sm font-medium text-ink"
                >
                  Portfolio / Website
                </label>
                <input
                  id="link-portfolio"
                  type="url"
                  maxLength={300}
                  value={form.links.portfolio ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      links: {
                        ...prev.links,
                        portfolio: e.target.value || null,
                      },
                    }))
                  }
                  disabled={isBusy}
                  placeholder="https://example.org"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="link-scholar"
                  className="block text-sm font-medium text-ink"
                >
                  Google Scholar / Preprints
                </label>
                <input
                  id="link-scholar"
                  type="url"
                  maxLength={300}
                  value={form.links.scholar ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      links: {
                        ...prev.links,
                        scholar: e.target.value || null,
                      },
                    }))
                  }
                  disabled={isBusy}
                  placeholder="https://scholar.google.com/..."
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8 lg:col-span-5">
          <div className="space-y-5">
            <div className="space-y-1 border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <EyeOff className="h-4 w-4 text-spark" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-ink">
                  7. Field Privacy
                </h2>
              </div>
              <p className="text-sm text-muted">
                Choose fields to keep hidden if your profile is published.
              </p>
            </div>

            <div className="space-y-3">
              {ALLOWED_HIDDEN_FIELDS.map((field) => {
                const checked = form.hidden_fields.includes(field);
                return (
                  <label
                    key={field}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-input border border-border bg-chalk px-3.5 py-2.5 text-sm text-ink transition-colors hover:bg-lavender"
                  >
                    <span>Hide {HIDDEN_FIELD_LABELS[field]}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHiddenField(field)}
                      disabled={isBusy}
                      className="h-4 w-4 rounded border-border accent-spark focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Save draft & publish actions */}
      <Card variant="lavender" className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-lg font-semibold text-ink">
              Save draft or publish to directory
            </h2>
            <p className="text-sm leading-relaxed text-ink">
              {initialPublicConsent
                ? isPublic
                  ? `Currently published${
                      slug ? ` (slug: ${slug})` : ""
                    }. Saving as a draft will unpublish your profile until you publish again.`
                  : "Public directory consent is granted. Save your changes privately as a draft or publish when your profile is ready."
                : "Public directory consent is currently off. You can save drafts anytime, and enable consent on your dashboard when ready to publish."}
            </p>
            {!initialPublicConsent ? (
              <p className="text-xs">
                <Link
                  href="/dashboard"
                  className="font-medium text-deep underline underline-offset-4 hover:text-spark"
                >
                  Enable consent on your dashboard
                </Link>
              </p>
            ) : null}
            {publishedAt && isPublic ? (
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                <span>
                  Published{" "}
                  {new Date(publishedAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                {slug ? (
                  <Link
                    href={`/students/${encodeURIComponent(slug)}`}
                    className="font-medium text-deep underline underline-offset-4 hover:text-spark"
                  >
                    View public profile
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleSaveDraft}
              disabled={isBusy}
            >
              {isPendingAction ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              Save draft
            </Button>

            {isPublic ? (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleUnpublish}
                disabled={isBusy}
              >
                Unpublish
              </Button>
            ) : null}

            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={handlePublish}
              disabled={isBusy || !initialPublicConsent}
            >
              {isPublic ? "Update & keep published" : "Publish profile"}
            </Button>
          </div>
        </div>
      </Card>
        </div>

        {/* Live directory card preview */}
        <aside className="space-y-3 lg:col-span-4 lg:sticky lg:top-8 lg:self-start">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-ink">
              Live directory card preview
            </h2>
            <p className="text-xs text-muted">
              Updates as you edit and hide fields.
            </p>
          </div>

          <div className="rounded-card border border-border bg-white p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Avatar
                  name={form.name?.trim() || "Student Researcher"}
                  size="md"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-base font-semibold tracking-tight text-ink">
                    {form.name?.trim() || "Student Researcher"}
                  </p>
                  {(() => {
                    const visibleGrade = form.hidden_fields.includes("grade")
                      ? null
                      : form.grade?.trim() || null;
                    const visibleSchool = form.hidden_fields.includes("school")
                      ? null
                      : form.school?.trim() || null;
                    const line = [visibleGrade, visibleSchool]
                      .filter(Boolean)
                      .join(" · ");
                    return line ? (
                      <p className="truncate text-xs text-muted">{line}</p>
                    ) : null;
                  })()}
                </div>
              </div>

              {form.headline?.trim() ? (
                <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
                  {form.headline.trim()}
                </p>
              ) : (
                <p className="text-sm text-muted">
                  Add a research headline to preview it here.
                </p>
              )}

              {!form.hidden_fields.includes("research") &&
              form.research[0]?.title?.trim() ? (
                <p className="truncate text-xs text-muted">
                  <span className="font-medium text-ink">Research:</span>{" "}
                  {form.research[0].title.trim()}
                </p>
              ) : null}

              {!form.hidden_fields.includes("skills") &&
              form.skills.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {form.skills.slice(0, 3).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center rounded-input bg-chalk px-2.5 py-1 text-xs text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                  {form.skills.length > 3 ? (
                    <span className="inline-flex items-center px-1.5 py-1 text-xs font-medium text-muted">
                      +{form.skills.length - 3}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

