import crypto from "node:crypto";

/**
 * Generates a clean lowercase URL slug from a student's name.
 */
export function buildBaseSlug(name: string): string {
  const ascii = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  if (ascii.length >= 3) {
    return ascii;
  }

  return ascii.length > 0 ? `${ascii}-student` : "student-researcher";
}

/**
 * Builds deterministic-first slug candidates with random hex suffixes on collision.
 */
export function buildSlugCandidate(baseSlug: string, attempt: number): string {
  if (attempt === 0) {
    return baseSlug;
  }
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${baseSlug}-${suffix}`;
}

