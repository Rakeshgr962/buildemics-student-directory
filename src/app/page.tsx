import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FileText,
  GraduationCap,
  Info,
  Microscope,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { createClient } from "@/lib/supabase/server";

const DIRECTORY_CONTENTS = [
  {
    icon: BookOpen,
    title: "Research Questions & Disciplines",
    detail:
      "Focused problem statements paired with primary and secondary academic interests across STEM, social sciences, and the humanities.",
  },
  {
    icon: Code2,
    title: "Active Projects & Written Outputs",
    detail:
      "Concise project summaries referencing experiments, working prototypes, essays, datasets, or technical write-ups.",
  },
  {
    icon: Microscope,
    title: "Methodological & Technical Preparation",
    detail:
      "Relevant school coursework, analytical methods, laboratory exposure, and programming skills practiced so far.",
  },
  {
    icon: Compass,
    title: "PhD Mentorship Readiness",
    detail:
      "Current grade level, weekly availability, and the specific stage of inquiry where mentor guidance helps most.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create an account & set consent",
    detail:
      "Join with email or GitHub to initialize a private, unpublished profile record. Public directory consent starts off by default.",
  },
  {
    step: "02",
    title: "Build your research profile",
    detail:
      "Guided profile authoring in the next phase will let students organize their school background, research interests, and project work.",
  },
  {
    step: "03",
    title: "Connect with PhD mentors",
    detail:
      "Once you grant consent and publish your profile, PhD researchers and academic mentors will be able to discover your work.",
  },
];

async function getIsAuthenticated(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return Boolean(user);
  } catch {
    return false;
  }
}

export default async function HomePage() {
  const isAuthenticated = await getIsAuthenticated();

  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero section */}
      <section aria-labelledby="hero-heading" className="pb-16 sm:pb-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
              THE BUILDEMICS RESEARCH COMMUNITY
            </p>
            <h1
              id="hero-heading"
              className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl"
            >
              Meet the next generation of researchers.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Buildemics connects school students exploring research with PhD
              researchers and academic mentors. Create your account now,
              configure your privacy consent, and prepare to build your research
              profile.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isAuthenticated ? (
                <>
                  <Button href="/dashboard" variant="primary" size="lg">
                    Go to dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/students" variant="secondary" size="lg">
                    Browse directory
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/register" variant="primary" size="lg">
                    Create an account
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/students" variant="secondary" size="lg">
                    Browse directory
                  </Button>
                  <Button href="/login" variant="ghost" size="lg">
                    Sign in
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <h2 className="text-sm font-semibold text-ink">
                  Platform Overview
                </h2>
                <Badge>Accounts &amp; Consent Live</Badge>
              </div>
              <dl className="divide-y divide-border text-sm">
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Students</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    School students exploring research
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Mentors</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    PhD researchers &amp; academic mentors
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Available now</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    Student accounts &amp; explicit consent
                  </dd>
                </div>
                <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Coming next</dt>
                  <dd className="font-medium text-deep sm:text-right">
                    Guided profile creation &amp; directory
                  </dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      </section>

      {/* What the directory contains */}
      <section
        id="about"
        aria-labelledby="directory-contents-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="directory-contents-heading"
            eyebrow="INSIDE THE DIRECTORY"
            heading="What student profiles will cover"
            description="Buildemics connects school students exploring research with PhD researchers and academic mentors around active inquiry rather than generic resumes."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card
              variant="lavender"
              className="flex flex-col justify-between p-6 lg:col-span-4"
            >
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">
                  Built for academic substance
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  Instead of generic social bios, every student profile centers
                  on a real question in progress, concrete projects, and clear
                  mentorship goals.
                </p>
                <div className="space-y-3 border-t border-lilac/35 pt-4 text-sm">
                  <div>
                    <p className="font-medium text-deep">For PhD mentors</p>
                    <p className="text-muted">
                      Evaluate curiosity, problem framing, and technical habits
                      in a consistent format.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-deep">For school students</p>
                    <p className="text-muted">
                      Present your curiosity and ongoing work clearly—starting
                      with your account and privacy controls today.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <a
                  href="#sample-profile"
                  className="inline-flex items-center gap-1.5 rounded-input text-sm font-medium text-deep transition-colors hover:text-spark"
                >
                  Inspect profile format below
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </Card>

            <Card className="divide-y divide-border lg:col-span-8">
              {DIRECTORY_CONTENTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4 p-6">
                    <Icon
                      className="mt-0.5 h-5 w-5 shrink-0 text-spark"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </Card>
          </div>
        </div>
      </section>

      {/* How student profiles work */}
      <section
        aria-labelledby="workflow-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="workflow-heading"
            eyebrow="HOW BUILDEMICS WORKS"
            heading="From account setup to research profile"
            description="We are launching with secure accounts and explicit privacy consent before opening guided profile creation."
          />

          <Card className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="space-y-3 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                  Step {item.step}
                </p>
                <h3 className="text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {item.detail}
                </p>
              </div>
            ))}
          </Card>
        </div>
      </section>

      {/* Profile format template preview */}
      <section
        id="sample-profile"
        aria-labelledby="sample-profile-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="sample-profile-heading"
            eyebrow="PROFILE FORMAT PREVIEW"
            heading="How a student profile is structured"
            description="An illustrative format template showing how student entries will appear once profile authoring launches. No real student or institutional records are displayed."
          />

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-chalk px-6 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <Info className="h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
                <span>
                  Illustrative Layout Template — Placeholder structure only (no
                  real member data)
                </span>
              </div>
              <span className="text-xs text-muted">
                Profile creation opening soon
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Avatar name="Student Researcher" size="lg" />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-semibold tracking-tight text-ink">
                        Student Profile Template
                      </h3>
                      <Badge variant="researcher">
                        <GraduationCap
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Researcher
                      </Badge>
                    </div>
                    <p className="text-sm text-muted">
                      School Student · Grade Level &amp; School · Primary
                      Research Area
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge>Research Topic</Badge>
                      <Badge>Methodology</Badge>
                      <Badge>Core Skill</Badge>
                    </div>
                  </div>
                </div>

                <span className="self-start rounded-input border border-border bg-chalk px-3 py-1 text-xs font-medium text-muted">
                  Format Preview
                </span>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Primary Research Question
                    </p>
                    <p className="text-base font-medium leading-relaxed text-ink">
                      &ldquo;Your central research question goes here—concise,
                      specific, and framed around what you want to investigate
                      with a PhD mentor.&rdquo;
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Project Summary
                    </p>
                    <p className="text-sm leading-relaxed text-muted">
                      A brief overview of your independent project, experiment,
                      or study: what problem you explored, which methods or
                      tools you used, and what questions you want to examine
                      next.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Attached Artifact Slot
                    </p>
                    <div className="flex flex-col justify-between gap-3 rounded-input border border-border bg-chalk p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <FileText
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                          aria-hidden="true"
                        />
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-ink">
                            Project Write-up, Code Link, or Technical Note
                          </p>
                          <p className="text-xs text-muted">
                            Optional supporting artifact or resume summary
                            (available once profile creation opens)
                          </p>
                        </div>
                      </div>
                      <Badge className="self-start sm:self-center">
                        Artifact Preview
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <Card variant="lavender" className="p-5">
                    <h4 className="text-sm font-semibold text-ink">
                      Mentorship Context
                    </h4>
                    <dl className="mt-4 divide-y divide-lilac/30 text-sm">
                      <div className="pb-3">
                        <dt className="text-xs text-muted">Seeking mentor</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          PhD researcher or academic mentor in your field
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-muted">
                          Weekly availability
                        </dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          School-term hours you specify
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-muted">Core toolkit</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          Relevant subjects, tools &amp; languages
                        </dd>
                      </div>
                      <div className="pt-3">
                        <dt className="text-xs text-muted">Privacy default</dt>
                        <dd className="mt-0.5 font-medium text-deep">
                          Private until consent &amp; publication
                        </dd>
                      </div>
                    </dl>
                  </Card>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section aria-labelledby="final-cta-heading" className="pt-4">
        <Card variant="lavender" className="p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                ACCOUNT &amp; CONSENT FOUNDATION
              </p>
              <h2
                id="final-cta-heading"
                className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                {isAuthenticated
                  ? "Manage your account and consent."
                  : "Create your Buildemics account."}
              </h2>
              <p className="text-base leading-relaxed text-muted">
                {isAuthenticated
                  ? "Your account is active and private by default. Review your status and manage directory consent from your dashboard."
                  : "Join now with email or GitHub to set your privacy preferences and get ready for guided research profile creation."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Button href="/dashboard" variant="primary" size="lg">
                    Go to dashboard
                  </Button>
                  <Button href="/styleguide" variant="secondary" size="lg">
                    View styleguide
                  </Button>
                </>
              ) : (
                <>
                  <Button href="/register" variant="primary" size="lg">
                    Create an account
                  </Button>
                  <Button href="/login" variant="secondary" size="lg">
                    Sign in
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
