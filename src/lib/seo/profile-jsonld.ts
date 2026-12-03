import type { PublicStudentProfile } from "@/lib/directory/types";
import { isSafeHttpUrl } from "@/lib/profile/schema";

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildProfileJsonLd(
  profile: PublicStudentProfile,
  siteUrl: string,
  safeLinks: string[]
): Record<string, unknown> {
  const displayName = profile.name ?? "Student Researcher";
  const profileUrl = `${siteUrl}/students/${encodeURIComponent(profile.slug)}`;
  const description = profile.headline || profile.summary || null;

  const knowsAbout = Array.from(
    new Set(
      [
        ...profile.skills,
        ...profile.research.map((entry) => entry.title),
      ]
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  );

  const validSameAs = safeLinks.filter((url) => isSafeHttpUrl(url));

  const personEntity: Record<string, unknown> = {
    "@type": "Person",
    name: displayName,
    url: profileUrl,
  };

  if (description) {
    personEntity.description = description;
  }

  if (profile.school) {
    personEntity.affiliation = {
      "@type": "EducationalOrganization",
      name: profile.school,
    };
  }

  if (knowsAbout.length > 0) {
    personEntity.knowsAbout = knowsAbout;
  }

  if (validSameAs.length > 0) {
    personEntity.sameAs = validSameAs;
  }

  const profilePage: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: profileUrl,
    mainEntity: personEntity,
  };

  if (profile.publishedAt) {
    profilePage.datePublished = profile.publishedAt;
  }

  return profilePage;
}

