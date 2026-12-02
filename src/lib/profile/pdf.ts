import { MAX_RESUME_SIZE_BYTES } from "@/lib/profile/schema";

const PDF_MAGIC_HEADER = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-

export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < PDF_MAGIC_HEADER.length) {
    return false;
  }
  for (let i = 0; i < PDF_MAGIC_HEADER.length; i += 1) {
    if (bytes[i] !== PDF_MAGIC_HEADER[i]) {
      return false;
    }
  }
  return true;
}

export function validatePdfUpload(params: {
  size: number;
  mimeType: string;
  fileName?: string;
  bytes: Uint8Array;
}): { ok: true } | { ok: false; error: string } {
  if (params.size <= 0 || params.bytes.byteLength <= 0) {
    return { ok: false, error: "The uploaded PDF file is empty." };
  }

  if (
    params.size > MAX_RESUME_SIZE_BYTES ||
    params.bytes.byteLength > MAX_RESUME_SIZE_BYTES
  ) {
    return {
      ok: false,
      error: "Resume PDF must be 5 MB or smaller.",
    };
  }

  if (params.mimeType !== "application/pdf") {
    return {
      ok: false,
      error: "Only PDF files (application/pdf) are supported.",
    };
  }

  if (
    params.fileName &&
    !params.fileName.toLowerCase().trim().endsWith(".pdf")
  ) {
    return {
      ok: false,
      error: "Please upload a file with a .pdf extension.",
    };
  }

  if (!hasPdfMagicBytes(params.bytes)) {
    return {
      ok: false,
      error: "The file does not appear to be a valid PDF document.",
    };
  }

  return { ok: true };
}

export function isOwnedResumePath(userId: string, path: string | null): boolean {
  if (!path || typeof path !== "string") {
    return false;
  }
  if (path.includes("..") || path.includes("\\")) {
    return false;
  }
  return path === `${userId}/resume.pdf` || path.startsWith(`${userId}/`);
}

