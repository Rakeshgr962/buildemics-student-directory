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

const DIRECTORY_CONTENTS = [
  {
    icon: BookOpen,
    title: "Research Questions & Disciplines",
    detail:
      "Focused problem statements paired with primary and secondary fields, from computational biology to empirical economics.",
  },
  {
    icon: Code2,
    title: "Active Projects & Written Outputs",
    detail:
      "Concise project summaries referencing prototypes, literature syntheses, curated datasets, or technical drafts.",
  },
  {
    icon: Microscope,
    title: "Methodological & Technical Preparation",
    detail:
      "Relevant coursework, analytical methods, laboratory tools, and programming environments used in practice.",
  },
  {
    icon: Compass,
    title: "PhD Mentorship Readiness",
    detail:
      "Academic standing, weekly availability, and the specific stage of inquiry where mentor guidance is most helpful.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Define a focused question",
    detail:
      "Students state the question guiding their current reading or experimentation in clear academic language, paired with concise subject tags.",
  },
  {
    step: "02",
    title: "Document concrete work",
    detail:
      "Each profile connects narrative context to real artifacts—such as a benchmark write-up, code repository, dataset, or draft manuscript.",
  },
  {
    step: "03",
    title: "Signal mentorship goals",
    detail:
      "Students specify their weekly commitment and what kind of feedback they seek from PhD researchers or faculty advisors.",
  },
];

export default function HomePage() {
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
              Discover students exploring meaningful questions, building research
              projects and preparing to work alongside PhD mentors.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                href="/directory"
                prefetch={false}
                variant="primary"
                size="lg"
              >
                Explore students
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href="/create-profile"
                prefetch={false}
                variant="secondary"
                size="lg"
              >
                Create your profile
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <h2 className="text-sm font-semibold text-ink">
                  Directory Scope
                </h2>
                <Badge>Phase 1 Preview</Badge>
              </div>
              <dl className="divide-y divide-border text-sm">
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Contributors</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    Undergraduate &amp; pre-doctoral students
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Mentors</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    PhD researchers &amp; lab advisors
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Profile format</dt>
                  <dd className="font-medium text-ink sm:text-right">
                    Questions, artifacts &amp; preparation
                  </dd>
                </div>
                <div className="flex flex-col gap-1 pt-3 sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-muted">Current stage</dt>
                  <dd className="font-medium text-deep sm:text-right">
                    Design system &amp; layout preview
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
            heading="What the directory contains"
            description="Buildemics organizes student records around active inquiry rather than generic resumes, giving mentors direct context on how a student thinks and works."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card variant="lavender" className="flex flex-col justify-between p-6 lg:col-span-4">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-ink">
                  Built for academic substance
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  Instead of broad personal taglines, every student profile
                  centers on a real investigation in progress and the methods
                  behind it.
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
                    <p className="font-medium text-deep">For students</p>
                    <p className="text-muted">
                      Present ongoing projects clearly—even before a first
                      journal publication.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <a
                  href="#sample-profile"
                  className="inline-flex items-center gap-1.5 rounded-input text-sm font-medium text-deep transition-colors hover:text-spark"
                >
                  Inspect sample profile below
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </Card>

            <Card className="divide-y divide-border lg:col-span-8">
              {DIRECTORY_CONTENTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 p-6"
                  >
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
            eyebrow="PROFILE WORKFLOW"
            heading="How student profiles work"
            description="Every entry follows a structured three-step format so mentors can review research fit quickly."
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

      {/* Sample researcher profile preview */}
      <section
        id="sample-profile"
        aria-labelledby="sample-profile-heading"
        className="border-t border-border py-14 sm:py-16"
      >
        <div className="space-y-8">
          <SectionHeading
            headingId="sample-profile-heading"
            eyebrow="DESIGN PREVIEW"
            heading="Sample researcher profile preview"
            description="A static layout mockup illustrating how a student entry will appear. All details below are fictional placeholder data rather than a real public profile."
          />

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-chalk px-6 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <Info className="h-4 w-4 shrink-0 text-spark" aria-hidden="true" />
                <span>
                  Design Preview — Fictional placeholder data (not a real public
                  profile)
                </span>
              </div>
              <span className="text-xs text-muted">
                Static Phase 1 specification
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Avatar name="Nadia Okafor" size="lg" />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-semibold tracking-tight text-ink">
                        Nadia Okafor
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
                      B.S. Candidate in Computational Biology · Class of 2027 ·
                      Northbridge University (Fictional Placeholder)
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge>Protein Structure</Badge>
                      <Badge>Graph Neural Networks</Badge>
                      <Badge>Cryo-EM Analysis</Badge>
                    </div>
                  </div>
                </div>

                <span className="self-start rounded-input border border-border bg-chalk px-3 py-1 text-xs font-medium text-muted">
                  Sample Record · #B-0142
                </span>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Primary Research Question
                    </p>
                    <p className="text-base font-medium leading-relaxed text-ink">
                      &ldquo;How can SE(3)-equivariant graph representations
                      improve side-chain packing accuracy on medium-resolution
                      cryo-EM density maps?&rdquo;
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Project Summary
                    </p>
                    <p className="text-sm leading-relaxed text-muted">
                      Developing a reproducible benchmark comparing standard
                      message-passing neural networks against
                      rotation-equivariant architectures across 1,200 curated
                      protein complexes. Current validation measures chi-1 and
                      chi-2 rotamer recovery under controlled missing-atom noise.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                      Sample Attached Artifact
                    </p>
                    <div className="flex flex-col justify-between gap-3 rounded-input border border-border bg-chalk p-4 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <FileText
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                          aria-hidden="true"
                        />
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-ink">
                            Rotamer Recovery Benchmark Note (Draft v0.3)
                          </p>
                          <p className="text-xs text-muted">
                            Placeholder artifact preview · Live document uploads
                            arrive in a later phase
                          </p>
                        </div>
                      </div>
                      <Badge className="self-start sm:self-center">
                        Technical Note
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
                          PhD candidate or postdoc in structural ML
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-muted">
                          Weekly availability
                        </dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          10–12 hours per week
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-muted">Core toolkit</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          Python, PyTorch, BioPython, ChimeraX
                        </dd>
                      </div>
                      <div className="pt-3">
                        <dt className="text-xs text-muted">Record status</dt>
                        <dd className="mt-0.5 font-medium text-deep">
                          Design preview only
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
                JOIN THE DIRECTORY
              </p>
              <h2
                id="final-cta-heading"
                className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                Ready to share your research path?
              </h2>
              <p className="text-base leading-relaxed text-muted">
                Prepare your research question, project notes, and mentorship
                goals as we build toward the live student directory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                href="/create-profile"
                prefetch={false}
                variant="primary"
                size="lg"
              >
                Create your profile
              </Button>
              <Button href="/styleguide" variant="secondary" size="lg">
                View styleguide
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
