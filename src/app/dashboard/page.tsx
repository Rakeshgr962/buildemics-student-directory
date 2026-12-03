import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, FilePlus2, GraduationCap } from "lucide-react";
import { ConsentControl } from "@/components/dashboard/consent-control";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard | Buildemics Student Directory",
  description:
    "Manage your Buildemics account, review profile publication status, and control directory consent.",
  robots: {
    index: false,
    follow: false,
  },
};

interface ProfileSummary {
  id: string;
  slug: string | null;
  name: string | null;
  status: "empty" | "draft" | "published";
  public_consent: boolean;
  consent_updated_at: string | null;
  is_public: boolean;
  is_researcher: boolean;
  created_at: string;
  updated_at: string;
}

function getCompletionLabel(status: ProfileSummary["status"] | undefined): string {
  switch (status) {
    case "published":
      return "Published";
    case "draft":
      return "Draft";
    case "empty":
    default:
      return "Empty";
  }
}

function getProfileCardContent(status: ProfileSummary["status"] | undefined): {
  heading: string;
  description: string;
  ctaLabel: string;
} {
  switch (status) {
    case "published":
      return {
        heading: "Your profile is published",
        description:
          "Your student research profile is live in the directory. Open the studio to update details, test an AI preview, or unpublish anytime.",
        ctaLabel: "Manage published profile",
      };
    case "draft":
      return {
        heading: "Continue your profile draft",
        description:
          "Your draft is saved privately. Review your research summary, skills, projects, and field visibility before publishing.",
        ctaLabel: "Continue editing draft",
      };
    case "empty":
    default:
      return {
        heading: "Build your research profile",
        description:
          "Upload a PDF resume for an AI-assisted draft preview or enter your school background, research questions, and projects directly. Review every field before publishing.",
        ctaLabel: "Build your profile",
      };
  }
}

function getProviderLabel(
  provider: unknown,
  identities?: Array<{ provider?: string }>
): string {
  const primary =
    typeof provider === "string"
      ? provider
      : identities?.[0]?.provider ?? "email";

  if (primary === "github") return "GitHub OAuth";
  if (primary === "email") return "Email & password";
  return primary;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, slug, name, status, public_consent, consent_updated_at, is_public, is_researcher, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle<ProfileSummary>();

  const metadataName =
    typeof user.user_metadata?.full_name === "string" &&
    user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === "string" &&
          user.user_metadata.name.trim()
        ? user.user_metadata.name.trim()
        : typeof user.user_metadata?.preferred_username === "string" &&
            user.user_metadata.preferred_username.trim()
          ? user.user_metadata.preferred_username.trim()
          : typeof user.user_metadata?.user_name === "string" &&
              user.user_metadata.user_name.trim()
            ? user.user_metadata.user_name.trim()
            : null;

  const displayName =
    profile?.name?.trim() ||
    metadataName ||
    user.email?.split("@")[0] ||
    "Student Researcher";

  const providerLabel = getProviderLabel(
    user.app_metadata?.provider,
    user.identities
  );

  const profileStatus = profile?.status ?? "empty";
  const completionLabel = getCompletionLabel(profileStatus);
  const profileCard = getProfileCardContent(profileStatus);
  const isPublic = profile?.is_public ?? false;
  const publicConsent = profile?.public_consent ?? false;
  const isResearcher = profile?.is_researcher ?? false;

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
            PRIVATE STUDENT WORKSPACE
          </p>
          <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl">
            Welcome back, {displayName}.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted">
            Review your account details, profile status, and public directory
            consent for connecting with PhD researchers and academic mentors.
          </p>
        </div>

        <div className="shrink-0">
          <LogoutButton />
        </div>
      </div>

      {/* Main workspace grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <div className="flex items-start gap-4 border-b border-border pb-5">
              <Avatar name={displayName} size="lg" />
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold text-ink">
                    {displayName}
                  </h2>
                  {isResearcher ? (
                    <Badge variant="researcher">
                      <GraduationCap
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Researcher
                    </Badge>
                  ) : (
                    <Badge>Student Member</Badge>
                  )}
                </div>
                <p className="truncate text-sm text-muted">
                  {user.email ?? "Authenticated account"}
                </p>
              </div>
            </div>

            <dl className="divide-y divide-border text-sm">
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Authentication</dt>
                <dd className="font-medium text-ink sm:text-right">
                  {providerLabel}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Profile completion</dt>
                <dd className="font-medium text-ink sm:text-right">
                  {completionLabel}
                </dd>
              </div>
              <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:justify-between sm:gap-4">
                <dt className="text-muted">Directory visibility</dt>
                <dd className="font-medium text-deep sm:text-right">
                  {isPublic ? "Public" : "Private (unpublished)"}
                </dd>
              </div>
            </dl>
          </Card>

          <Card variant="lavender" className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Profile studio</span>
              </div>
              <Badge>{completionLabel}</Badge>
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-ink">
                {profileCard.heading}
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                {profileCard.description}
              </p>
              {profile?.slug && isPublic ? (
                <p className="text-xs font-medium text-deep">
                  Directory slug: {profile.slug}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button href="/dashboard/profile" variant="primary" size="sm">
                {profileCard.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              {profile?.slug && isPublic ? (
                <Button
                  href={`/students/${encodeURIComponent(profile.slug)}`}
                  variant="secondary"
                  size="sm"
                >
                  View public profile
                </Button>
              ) : (
                <Button href="/students" variant="secondary" size="sm">
                  Browse directory
                </Button>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <ConsentControl
            initialConsent={publicConsent}
            initialIsPublic={isPublic}
            initialConsentUpdatedAt={profile?.consent_updated_at ?? null}
          />
        </div>
      </div>
    </div>
  );
}

