"use server";

import { revalidatePath } from "next/cache";
import {
  editableProfileSchema,
  formatZodError,
  publishProfileSchema,
  type EditableProfileData,
} from "@/lib/profile/schema";
import { buildBaseSlug, buildSlugCandidate } from "@/lib/profile/slug";
import { createClient } from "@/lib/supabase/server";

export interface SaveDraftResult {
  ok: boolean;
  error?: string;
  status?: "draft";
  isPublic?: false;
  aiGeneratedAt?: string | null;
}

export interface PublishProfileResult {
  ok: boolean;
  error?: string;
  status?: "published";
  isPublic?: true;
  slug?: string;
  publishedAt?: string;
}

export interface UnpublishProfileResult {
  ok: boolean;
  error?: string;
  status?: "draft";
  isPublic?: false;
}

export async function saveProfileDraftAction(input: {
  profile: EditableProfileData;
  fromAiPreview?: boolean;
}): Promise<SaveDraftResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    };
  }

  const parsed = editableProfileSchema.safeParse(input?.profile);
  if (!parsed.success) {
    return { ok: false, error: formatZodError(parsed.error) };
  }

  const data = parsed.data;
  const aiTimestamp = input.fromAiPreview ? new Date().toISOString() : undefined;

  const updatePayload: Record<string, unknown> = {
    name: data.name,
    school: data.school,
    grade: data.grade,
    headline: data.headline,
    summary: data.summary,
    skills: data.skills,
    research: data.research,
    projects: data.projects,
    links: data.links,
    hidden_fields: data.hidden_fields,
    status: "draft",
    is_public: false,
  };

  if (aiTimestamp) {
    updatePayload.ai_generated_at = aiTimestamp;
  }

  const { data: updated, error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id)
    .select("slug")
    .maybeSingle<{ slug: string | null }>();

  if (error) {
    return {
      ok: false,
      error: "Could not save your profile draft. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  revalidatePath("/students");
  revalidatePath("/sitemap.xml");
  if (updated?.slug) {
    revalidatePath(`/students/${updated.slug}`);
  }

  return {
    ok: true,
    status: "draft",
    isPublic: false,
    aiGeneratedAt: aiTimestamp ?? null,
  };
}

export async function publishProfileAction(
  profileInput: EditableProfileData,
  options?: { fromAiPreview?: boolean }
): Promise<PublishProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    };
  }

  const { data: currentProfile, error: readError } = await supabase
    .from("profiles")
    .select("id, slug, public_consent")
    .eq("id", user.id)
    .maybeSingle<{
      id: string;
      slug: string | null;
      public_consent: boolean;
    }>();

  if (readError || !currentProfile) {
    return {
      ok: false,
      error: "Could not verify your account profile.",
    };
  }

  if (currentProfile.public_consent !== true) {
    return {
      ok: false,
      error:
        "Public directory consent is off. Enable consent on your dashboard before publishing.",
    };
  }

  const parsed = publishProfileSchema.safeParse(profileInput);
  if (!parsed.success) {
    return { ok: false, error: formatZodError(parsed.error) };
  }

  const validated = parsed.data;
  const now = new Date().toISOString();
  const existingSlug = currentProfile.slug?.trim();
  const baseSlug = buildBaseSlug(validated.name);

  const maxAttempts = existingSlug ? 1 : 6;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidateSlug =
      existingSlug || buildSlugCandidate(baseSlug, attempt);

    const updatePayload: Record<string, unknown> = {
      name: validated.name,
      school: validated.school,
      grade: validated.grade,
      headline: validated.headline,
      summary: validated.summary,
      skills: validated.skills,
      research: validated.research,
      projects: validated.projects,
      links: validated.links,
      hidden_fields: validated.hidden_fields,
      slug: candidateSlug,
      status: "published",
      is_public: true,
      published_at: now,
    };

    if (options?.fromAiPreview) {
      updatePayload.ai_generated_at = now;
    }

    const { data: updated, error: updateError } = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", user.id)
      .select("slug, published_at")
      .single<{ slug: string; published_at: string }>();

    if (!updateError && updated) {
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/profile");
      revalidatePath("/students");
      revalidatePath(`/students/${updated.slug}`);
      revalidatePath("/sitemap.xml");
      return {
        ok: true,
        status: "published",
        isPublic: true,
        slug: updated.slug,
        publishedAt: updated.published_at,
      };
    }

    // Retry with a new suffix on unique slug collision (23505)
    if (updateError?.code === "23505" && !existingSlug) {
      continue;
    }

    return {
      ok: false,
      error: "Unable to publish your profile right now. Please try again.",
    };
  }

  return {
    ok: false,
    error: "Could not assign a unique profile URL slug. Please try again.",
  };
}

export async function unpublishProfileAction(): Promise<UnpublishProfileResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    };
  }

  const { data: updated, error } = await supabase
    .from("profiles")
    .update({
      status: "draft",
      is_public: false,
    })
    .eq("id", user.id)
    .select("slug")
    .maybeSingle<{ slug: string | null }>();

  if (error) {
    return {
      ok: false,
      error: "Unable to unpublish your profile right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  revalidatePath("/students");
  revalidatePath("/sitemap.xml");
  if (updated?.slug) {
    revalidatePath(`/students/${updated.slug}`);
  }

  return {
    ok: true,
    status: "draft",
    isPublic: false,
  };
}

