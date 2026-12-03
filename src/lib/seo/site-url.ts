const DEFAULT_PRODUCTION_ORIGIN =
  "https://buildemics-student-directory-three.vercel.app";

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw || typeof raw !== "string") {
    return null;
  }

  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getSiteUrl(): string {
  const configured = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  if (configured) {
    return configured;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    const prod = normalizeOrigin(
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    );
    if (prod) {
      return prod;
    }
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return DEFAULT_PRODUCTION_ORIGIN;
}

