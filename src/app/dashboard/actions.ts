"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ConsentUpdateResult {
  ok: boolean;
  error?: string;
  publicConsent?: boolean;
  isPublic?: boolean;
  consentUpdatedAt?: string | null;
}

export async function updatePublicConsentAction(
  nextConsent: boolean
): Promise<ConsentUpdateResult> {
  if (typeof nextConsent !== "boolean") {
    return { ok: false, error: "Invalid consent value." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return {
      ok: false,
      error: "Your session has expired. Please sign in again.",
    };
  }

  const updates = nextConsent
    ? { public_consent: true }
    : { public_consent: false, is_public: false };

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select("slug, public_consent, is_public, consent_updated_at")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: "Could not update your privacy preference. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/students");
  revalidatePath("/sitemap.xml");
  if (data.slug) {
    revalidatePath(`/students/${data.slug}`);
  }

  return {
    ok: true,
    publicConsent: data.public_consent,
    isPublic: data.is_public,
    consentUpdatedAt: data.consent_updated_at,
  };
}

