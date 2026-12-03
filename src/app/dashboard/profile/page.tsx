import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileEditor } from "@/components/dashboard/profile-editor";
import {
  editableProfileSchema,
  type EditableProfileData,
  type ProfileStatus,
} from "@/lib/profile/schema";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profile Studio | Buildemics Student Directory",
  description:
    "Upload a PDF resume, generate a draft with AI, edit your research details, and publish with explicit consent.",
  robots: {
    index: false,
    follow: false,
  },
};

interface ProfileRow {
  id: string;
  slug: string | null;
  name: string | null;
  school: string | null;
  grade: string | null;
  headline: string | null;
  summary: string | null;
  skills: string[] | null;
  research: unknown;
  projects: unknown;
  links: unknown;
  resume_path: string | null;
  status: ProfileStatus;
  public_consent: boolean;
  is_public: boolean;
  hidden_fields: string[] | null;
  ai_generated_at: string | null;
  published_at: string | null;
}

export default async function DashboardProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/profile");
  }

  const { data: row } = await supabase
    .from("profiles")
    .select(
      "id, slug, name, school, grade, headline, summary, skills, research, projects, links, resume_path, status, public_consent, is_public, hidden_fields, ai_generated_at, published_at"
    )
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  const fallbackProfile: EditableProfileData = {
    name: null,
    school: null,
    grade: null,
    headline: null,
    summary: null,
    skills: [],
    research: [],
    projects: [],
    links: {
      github: null,
      linkedin: null,
      portfolio: null,
      scholar: null,
    },
    hidden_fields: [],
  };

  let initialProfile = fallbackProfile;
  if (row) {
    const parsed = editableProfileSchema.safeParse({
      name: row.name,
      school: row.school,
      grade: row.grade,
      headline: row.headline,
      summary: row.summary,
      skills: row.skills ?? [],
      research: Array.isArray(row.research) ? row.research : [],
      projects: Array.isArray(row.projects) ? row.projects : [],
      links:
        row.links && typeof row.links === "object"
          ? row.links
          : fallbackProfile.links,
      hidden_fields: row.hidden_fields ?? [],
    });

    if (parsed.success) {
      initialProfile = parsed.data;
    } else {
      initialProfile = {
        ...fallbackProfile,
        name: row.name,
      };
    }
  }

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      <ProfileEditor
        initialProfile={initialProfile}
        initialStatus={row?.status ?? "empty"}
        initialIsPublic={row?.is_public ?? false}
        initialPublicConsent={row?.public_consent ?? false}
        initialHasResume={Boolean(row?.resume_path)}
        initialSlug={row?.slug ?? null}
        initialAiGeneratedAt={row?.ai_generated_at ?? null}
        initialPublishedAt={row?.published_at ?? null}
      />
    </div>
  );
}

