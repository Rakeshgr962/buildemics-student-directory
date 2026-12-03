import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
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
  headline: string | null;
  summary: string | null;
  resume_path: string | null;
  status: "empty" | "draft" | "published";
  public_consent: boolean;
  consent_updated_at: string | null;
  is_public: boolean;
  is_researcher: boolean;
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
      "id, slug, name, headline, summary, resume_path, status, public_consent, consent_updated_at, is_public, is_researcher"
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
        : null;

  const displayName =
    profile?.name?.trim() ||
    metadataName ||
    user.email?.split("@")[0] ||
    "Student Researcher";

  const isPublic = profile?.is_public ?? false;
  const publicConsent = profile?.public_consent ?? false;
  const hasResume = Boolean(profile?.resume_path);
  const hasReviewedProfile =
    profile?.status === "draft" ||
    profile?.status === "published" ||
    Boolean(profile?.headline?.trim() && profile?.summary?.trim());

  const steps = [
    {
      num: 1,
      title: "Consent",
      detail: publicConsent
        ? "Public directory consent is enabled."
        : "Allow public listing before publishing.",
      done: publicConsent,
      href: "#consent-section",
      cta: "Enable consent",
    },
    {
      num: 2,
      title: "Upload",
      detail: hasResume
        ? "PDF resume stored privately."
        : "Upload a PDF resume or skip to enter details manually.",
      done: hasResume,
      href: "/dashboard/profile",
      cta: "Upload resume",
    },
    {
      num: 3,
      title: "Review and edit",
      detail: hasReviewedProfile
        ? "Profile draft saved."
        : "Generate an AI preview or fill out your research profile.",
      done: hasReviewedProfile,
      href: "/dashboard/profile",
      cta: "Edit profile",
    },
    {
      num: 4,
      title: "Publish",
      detail: isPublic
        ? "Live in the student directory."
        : "Publish when your profile and consent are ready.",
      done: isPublic,
      href: "/dashboard/profile",
      cta: "Publish profile",
    },
  ];

  const currentStep =
    steps.find((step) => !step.done) ?? steps[steps.length - 1];

  return (
    <div className="mx-auto max-w-container px-4 py-10 sm:px-6 sm:py-14">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Avatar name={displayName} size="lg" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {displayName}
                </h1>
                {profile?.is_researcher ? (
                  <Badge variant="researcher">Buildemics Researcher</Badge>
                ) : null}
              </div>
              <p className="text-sm text-muted">
                {isPublic ? "Published in directory" : "Private (unpublished)"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isPublic && profile?.slug ? (
              <Button
                href={`/students/${encodeURIComponent(profile.slug)}`}
                variant="secondary"
                size="md"
              >
                View profile
              </Button>
            ) : null}
            <Button href={currentStep.href} variant="primary" size="md">
              {isPublic ? "Edit profile" : currentStep.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <LogoutButton />
          </div>
        </div>

        {/* 4-step workflow */}
        <section aria-labelledby="steps-heading" className="space-y-4">
          <h2 id="steps-heading" className="text-base font-semibold text-ink">
            Profile checklist
          </h2>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const isCurrent =
                !step.done && step.num === currentStep.num;

              return (
                <li
                  key={step.num}
                  className={`flex flex-col justify-between rounded-card border p-5 ${
                    isCurrent
                      ? "border-spark bg-lavender"
                      : "border-border bg-white"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted">
                        Step {step.num}
                      </span>
                      {step.done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-deep">
                          <CheckCircle2 className="h-4 w-4 text-spark" aria-hidden="true" />
                          Done
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                          {isCurrent ? "Next" : "Pending"}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted">
                      {step.detail}
                    </p>
                  </div>

                  {isCurrent ? (
                    <div className="pt-4">
                      <Button
                        href={step.href}
                        variant="primary"
                        size="sm"
                        className="w-full"
                      >
                        {step.cta}
                      </Button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Consent control (Step 1) */}
        <section id="consent-section">
          <ConsentControl
            initialConsent={publicConsent}
            initialIsPublic={isPublic}
            initialConsentUpdatedAt={profile?.consent_updated_at ?? null}
          />
        </section>

        {/* Clean studio summary without nested cards */}
        <Card className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-ink">
              Profile studio
            </h2>
            <p className="text-sm text-muted">
              Upload your PDF resume, review AI-extracted fields in a preview,
              and control which fields appear publicly.
            </p>
          </div>
          <div className="shrink-0">
            <Button href="/dashboard/profile" variant="secondary" size="md">
              Open studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
