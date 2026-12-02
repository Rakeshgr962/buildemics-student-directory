import { NextResponse } from "next/server";
import { isOwnedResumePath, validatePdfUpload } from "@/lib/profile/pdf";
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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form request." },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Please select a PDF file to upload." },
      { status: 400 }
    );
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  const validation = validatePdfUpload({
    size: fileEntry.size,
    mimeType: fileEntry.type,
    fileName: fileEntry.name,
    bytes,
  });

  if (!validation.ok) {
    return NextResponse.json(
      { ok: false, error: validation.error },
      { status: 400 }
    );
  }

  const storagePath = `${user.id}/resume.pdf`;

  const { error: uploadError } = await supabase.storage
    .from(RESUMES_BUCKET)
    .upload(storagePath, bytes, {
      contentType: "application/pdf",
      upsert: true,
      cacheControl: "0",
    });

  if (uploadError) {
    return NextResponse.json(
      { ok: false, error: "Unable to store your resume right now. Please try again." },
      { status: 500 }
    );
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ resume_path: storagePath })
    .eq("id", user.id);

  if (profileError) {
    return NextResponse.json(
      { ok: false, error: "Resume uploaded, but profile reference could not be updated." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    hasResume: true,
    resumePath: storagePath,
  });
}

export async function DELETE() {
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("resume_path")
    .eq("id", user.id)
    .maybeSingle<{ resume_path: string | null }>();

  const defaultPath = `${user.id}/resume.pdf`;
  const pathsToRemove = new Set<string>([defaultPath]);

  if (profile?.resume_path && isOwnedResumePath(user.id, profile.resume_path)) {
    pathsToRemove.add(profile.resume_path);
  }

  const { error: removeError } = await supabase.storage
    .from(RESUMES_BUCKET)
    .remove(Array.from(pathsToRemove));

  if (removeError && !removeError.message.toLowerCase().includes("not found")) {
    return NextResponse.json(
      { ok: false, error: "Unable to delete your resume right now. Please try again." },
      { status: 500 }
    );
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ resume_path: null })
    .eq("id", user.id);

  if (updateError) {
    return NextResponse.json(
      { ok: false, error: "Could not clear resume status on your profile." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    hasResume: false,
  });
}

