const PRODUCTION_ORIGIN =
  "https://buildemics-student-directory-three.vercel.app";

const DISALLOWED_REDIRECT_PREFIXES = ["/login", "/register", "/auth"];

function tryParseOrigin(value: string | null | undefined): string | null {
  if (!value || typeof value !== "string") {
    return null;
  }
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Explicit allowlist of trusted application origins for OAuth callback redirects.
 */
export function getAllowedCallbackOrigins(): Set<string> {
  const allowed = new Set<string>([PRODUCTION_ORIGIN]);

  const configuredSiteOrigin = tryParseOrigin(
    process.env.NEXT_PUBLIC_SITE_URL
  );
  if (configuredSiteOrigin) {
    allowed.add(configuredSiteOrigin);
  }

  if (process.env.VERCEL === "1") {
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      const prodOrigin = tryParseOrigin(
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      );
      if (prodOrigin) allowed.add(prodOrigin);
    }
    if (process.env.VERCEL_URL) {
      const previewOrigin = tryParseOrigin(`https://${process.env.VERCEL_URL}`);
      if (previewOrigin) allowed.add(previewOrigin);
    }
  } else {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
  }

  return allowed;
}

function normalizeHostHeader(rawHost: string | null): string | null {
  if (!rawHost) return null;
  const trimmed = rawHost.trim().toLowerCase();
  // Reject comma-separated proxy chains, whitespace, slashes, userinfo, or control chars.
  if (
    !trimmed ||
    /[,\s\\/@?#]/.test(trimmed) ||
    !/^[a-z0-9.-]+(?::\d{1,5})?$/.test(trimmed)
  ) {
    return null;
  }
  return trimmed;
}

/**
 * Resolves and strictly validates the callback request origin against allowed origins.
 * Rejects unexpected Host or untrusted x-forwarded-host headers by returning null.
 */
export function resolveSafeCallbackOrigin(request: Request): string | null {
  const allowedOrigins = getAllowedCallbackOrigins();
  const forwardedHostRaw = request.headers.get("x-forwarded-host");

  let requestProto = "https";
  try {
    requestProto = new URL(request.url).protocol.replace(":", "").toLowerCase();
  } catch {
    requestProto = "https";
  }

  if (forwardedHostRaw !== null) {
    const forwardedHost = normalizeHostHeader(forwardedHostRaw);
    if (!forwardedHost) {
      return null;
    }

    const forwardedProto =
      request.headers
        .get("x-forwarded-proto")
        ?.split(",")[0]
        ?.trim()
        .toLowerCase() ?? requestProto;
    const isLocalHost =
      forwardedHost.startsWith("localhost:") ||
      forwardedHost === "localhost" ||
      forwardedHost.startsWith("127.0.0.1:") ||
      forwardedHost === "127.0.0.1";

    const candidateProto =
      isLocalHost && forwardedProto === "http" ? "http" : "https";
    const candidateOrigin = `${candidateProto}://${forwardedHost}`;

    return allowedOrigins.has(candidateOrigin) ? candidateOrigin : null;
  }

  const hostHeader = normalizeHostHeader(request.headers.get("host"));
  if (!hostHeader) {
    return null;
  }

  const isLocalHost =
    hostHeader.startsWith("localhost:") ||
    hostHeader === "localhost" ||
    hostHeader.startsWith("127.0.0.1:") ||
    hostHeader === "127.0.0.1";

  const candidateOrigin = `${isLocalHost && requestProto === "http" ? "http" : "https"}://${hostHeader}`;
  return allowedOrigins.has(candidateOrigin) ? candidateOrigin : null;
}

/**
 * Validates an internal redirect target to prevent open-redirect vulnerabilities.
 */
export function getSafeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextPath || typeof nextPath !== "string") {
    return fallback;
  }

  const trimmed = nextPath.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    /[\\\r\n\0]/.test(trimmed) ||
    /%2f|%5c/i.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }

    const decodedPathname = decodeURIComponent(parsed.pathname);
    if (
      !decodedPathname.startsWith("/") ||
      decodedPathname.startsWith("//") ||
      /[\\\r\n\0]/.test(decodedPathname)
    ) {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (
      DISALLOWED_REDIRECT_PREFIXES.some(
        (prefix) =>
          decodedPathname === prefix ||
          decodedPathname.startsWith(`${prefix}/`)
      )
    ) {
      return fallback;
    }

    return normalized || fallback;
  } catch {
    return fallback;
  }
}
