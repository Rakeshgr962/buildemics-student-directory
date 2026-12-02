import { NextResponse } from "next/server";
import {
  extractProfileWithGemini,
  GeminiExtractionError,
} from "@/lib/ai/gemini";
import { hasPdfMagicBytes, isOwnedResumePath } from "@/lib/profile/pdf";
import {
  formatZodError,
  generateProfileRequestSchema,
  MAX_RESUME_SIZE_BYTES,
} from "@/lib/profile/schema";
import { createClient } from "@/lib/supabase/server";

const RESUMES_BUCKET = "resumes";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedRequest = generateProfileRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { ok: false, error: formatZodError(parsedRequest.error) },
      { status: 400 }
    );
  }

  const { notes, useStoredResume } = parsedRequest.data;

  const { data: profile, error: profileReadError } = await supabase
    .from("profiles")
    .select("id, status, is_public, resume_path")
    .eq("id", user.id)
    .maybeSingle<{
      id: string;
      status: "empty" | "draft" | "published";
      is_public: boolean;
      resume_path: string | null;
    }>();

  if (profileReadError || !profile) {
    return NextResponse.json(
      { ok: false, error: "Unable to load your profile record." },
      { status: 500 }
    );
  }

  let pdfBase64: string | null = null;

  if (useStoredResume && profile.resume_path) {
    if (!isOwnedResumePath(user.id, profile.resume_path)) {
      return NextResponse.json(
        { ok: false, error: "Invalid resume storage reference." },
        { status: 400 }
      );
    }

    const { data: fileBlob, error: downloadError } = await supabase.storage
      .from(RESUMES_BUCKET)
      .download(
        profile.resume_path,
        { cacheNonce: String(Date.now()) },
        { cache: "no-store" }
      );

    if (downloadError || !fileBlob) {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not read your uploaded PDF resume. Try re-uploading it.",
        },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await fileBlob.arrayBuffer());
    if (
      bytes.byteLength === 0 ||
      bytes.byteLength > MAX_RESUME_SIZE_BYTES ||
      !hasPdfMagicBytes(bytes)
    ) {
      return NextResponse.json(
        { ok: false, error: "Stored resume failed PDF validation." },
        { status: 400 }
      );
    }

    pdfBase64 = Buffer.from(bytes).toString("base64");
  }

  if (!pdfBase64 && notes.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Upload a PDF resume or enter project notes before generating a draft.",
      },
      { status: 400 }
    );
  }

  try {
    const extracted = await extractProfileWithGemini({
      pdfBase64,
      projectNotes: notes,
    });

    const isCurrentlyPublished =
      profile.status === "published" || profile.is_public === true;

    // Preview-first invariant: AI generation never mutates public.profiles in any state.
    return NextResponse.json({
      ok: true,
      savedAsDraft: false,
      isPublished: isCurrentlyPublished,
      suggestions: extracted,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof GeminiExtractionError) {
      const status =
        error.code === "invalid_output" ? 422 : 502;
      return NextResponse.json(
        { ok: false, error: error.message },
        { status }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unexpected error during AI extraction." },
      { status: 500 }
    );
  }
}

