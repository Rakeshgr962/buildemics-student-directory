import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Styleguide | Buildemics Student Directory",
  description:
    "Developer design system reference for Buildemics colors, typography, components, form controls, and spacing.",
  robots: {
    index: false,
    follow: false,
  },
};

const BRAND_COLORS = [
  {
    name: "Spark",
    hex: "#5C1FD0",
    token: "bg-spark",
    swatchClass: "bg-spark border-deep/20",
    usage: "Primary CTAs, eyebrows, active icons, focus rings",
  },
  {
    name: "Deep",
    hex: "#2F1AA3",
    token: "bg-deep",
    swatchClass: "bg-deep border-deep/20",
    usage: "Primary hover states, high-contrast purple text, gradient start",
  },
  {
    name: "Lilac",
    hex: "#BA8CEE",
    token: "bg-lilac",
    swatchClass: "bg-lilac border-lilac",
    usage: "Subtle borders on lavender cards, permitted gradient end",
  },
  {
    name: "Ink",
    hex: "#252829",
    token: "text-ink",
    swatchClass: "bg-ink border-ink",
    usage: "Primary headings, body copy, and interactive labels",
  },
  {
    name: "Chalk",
    hex: "#F1F5F6",
    token: "bg-chalk",
    swatchClass: "bg-chalk border-border",
    usage: "Global page canvas background and subtle sub-panels",
  },
  {
    name: "Lavender",
    hex: "#F4F2FF",
    token: "bg-lavender",
    swatchClass: "bg-lavender border-lilac/50",
    usage: "Secondary callout cards, standard badges, hover fills",
  },
  {
    name: "White",
    hex: "#FFFFFF",
    token: "bg-white",
    swatchClass: "bg-white border-border",
    usage: "Primary cards, navbar, footer, inputs, and secondary buttons",
  },
  {
    name: "Border",
    hex: "#E3E5E8",
    token: "border-border",
    swatchClass: "bg-border border-border",
    usage: "1px structural card outlines, section dividers, input borders",
  },
  {
    name: "Muted",
    hex: "#687078",
    token: "text-muted",
    swatchClass: "bg-muted border-muted",
    usage: "Descriptions, metadata captions, and secondary nav links",
  },
];

const AVATAR_SAMPLES = [
  "Student Researcher",
  "Alex Rivera",
  "Samira Khan",
  "Jordan Lee",
  "Priya Nair",
  "Taylor Brooks",
];

const SPACING_TOKENS = [
  { label: "8px", className: "w-2", tailwind: "p-2 / gap-2" },
  { label: "16px", className: "w-4", tailwind: "p-4 / gap-4" },
  { label: "24px", className: "w-6", tailwind: "p-6 / gap-6" },
  { label: "32px", className: "w-8", tailwind: "p-8 / gap-8" },
  { label: "48px", className: "w-12", tailwind: "py-12" },
  { label: "64px", className: "w-16", tailwind: "py-16" },
];

const SECTION_ANCHORS = [
  { href: "#colors", label: "Colors" },
  { href: "#typography", label: "Typography" },
  { href: "#buttons", label: "Buttons" },
  { href: "#badges", label: "Badges" },
  { href: "#avatars", label: "Avatars" },
  { href: "#cards", label: "Cards" },
  { href: "#forms", label: "Inputs & Textarea" },
  { href: "#spacing", label: "Borders & Spacing" },
  { href: "#responsive", label: "Responsive Layout" },
];

export default function StyleguidePage() {
  return (
    <div className="mx-auto max-w-container px-4 py-12 sm:px-6 sm:py-16">
      {/* Header */}
      <div className="space-y-6 border-b border-border pb-10">
        <SectionHeading
          as="h1"
          eyebrow="DESIGN SYSTEM REFERENCE"
          heading="Buildemics Styleguide"
          description="Developer reference for color tokens, typography scale, shared UI primitives, form focus states, and the 8px layout grid inside the 1120px container."
        />

        <nav
          aria-label="Styleguide sections"
          className="flex flex-wrap gap-2 pt-2"
        >
          {SECTION_ANCHORS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-input border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-lavender hover:text-deep"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="divide-y divide-border">
        {/* 1. Brand Colors */}
        <section id="colors" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="01 · TOKENS"
            heading="Brand colors"
            description="Chalk provides the primary page background while White and Lavender define card surfaces. Purple acts strictly as an accent."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_COLORS.map((color) => (
              <Card key={color.name} className="flex items-start gap-4 p-4">
                <div
                  aria-hidden="true"
                  className={`h-12 w-12 shrink-0 rounded-input border ${color.swatchClass}`}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-ink">
                      {color.name}
                    </h3>
                    <span className="rounded bg-chalk px-1.5 py-0.5 text-xs font-medium tabular-nums text-ink">
                      {color.hex}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-deep">{color.token}</p>
                  <p className="text-xs leading-relaxed text-muted">
                    {color.usage}
                  </p>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-ink">
                Permitted Gradient Policy
              </p>
              <p className="text-xs text-muted">
                Deep (#2F1AA3) to Lilac (#BA8CEE) is permitted only on the
                Researcher badge (shown in Section 04) and the global footer
                band at the bottom of the page.
              </p>
            </div>
          </Card>
        </section>

        {/* 2. Typography */}
        <section id="typography" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="02 · TYPE SCALE"
            heading="Typography hierarchy"
            description="Inter is loaded via next/font/google and mapped to --font-inter. Headings maintain tight tracking and high contrast against Chalk and White surfaces."
          />

          <Card className="divide-y divide-border">
            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">Eyebrow label</p>
                <p className="text-xs tabular-nums text-muted">
                  12px · 600 · uppercase · tracking-[0.08em]
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
                  THE BUILDEMICS RESEARCH COMMUNITY
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">Display H1</p>
                <p className="text-xs tabular-nums text-muted">
                  30px / 48px · 600 · leading-[1.12]
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl">
                  Meet the next generation of researchers.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">Section H2</p>
                <p className="text-xs tabular-nums text-muted">
                  24px / 30px · 600 · leading-[1.2]
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-2xl font-semibold leading-[1.2] tracking-tight text-ink">
                  What the directory contains
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">Card Title H3</p>
                <p className="text-xs tabular-nums text-muted">
                  18px / 20px · 600 · text-ink
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-lg font-semibold text-ink">
                  Computational Biology &amp; Structural Modeling
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">Body Copy</p>
                <p className="text-xs tabular-nums text-muted">
                  16px · 400 · leading-relaxed
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-base leading-relaxed text-ink">
                  Student profiles focus on specific research questions, active
                  artifacts, and academic preparation for faculty review.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-12 md:items-baseline">
              <div className="md:col-span-4">
                <p className="text-sm font-semibold text-ink">
                  Muted Metadata
                </p>
                <p className="text-xs tabular-nums text-muted">
                  14px · 400 · text-muted (#687078)
                </p>
              </div>
              <div className="md:col-span-8">
                <p className="text-sm text-muted">
                  School Student · Academic term metadata reference
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* 3. Buttons */}
        <section id="buttons" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="03 · ACTIONS"
            heading="Buttons"
            description="Three semantic variants (primary, secondary, ghost) supporting both native buttons and internal Next.js links with an explicit Spark keyboard focus ring."
          />

          <Card className="divide-y divide-border">
            <div className="space-y-4 p-6">
              <p className="text-sm font-semibold text-ink">
                Standard Size (md · 40px height)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary Action</Button>
                <Button variant="ghost">Ghost Action</Button>
                <Button variant="primary" disabled>
                  Disabled Primary
                </Button>
              </div>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-sm font-semibold text-ink">
                Compact &amp; Large Sizes + Link Rendering
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="sm">
                  Small Primary
                </Button>
                <Button variant="secondary" size="sm">
                  Small Secondary
                </Button>
                <Button variant="primary" size="lg" href="/">
                  Large Internal Link
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* 4. Badges */}
        <section id="badges" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="04 · LABELS"
            heading="Badges"
            description="Standard Lavender badges tag research topics and record types. The Researcher badge carries the permitted Deep-to-Lilac gradient."
          />

          <Card className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="space-y-3 p-6">
              <p className="text-sm font-semibold text-ink">
                Standard Lavender Badge
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge>Machine Learning</Badge>
                <Badge>Bioinformatics</Badge>
                <Badge>Quantitative Economics</Badge>
              </div>
              <p className="text-xs font-medium text-muted">
                variant=&quot;lavender&quot;
              </p>
            </div>

            <div className="space-y-3 p-6">
              <p className="text-sm font-semibold text-ink">
                Researcher Badge (Deep to Lilac)
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="researcher">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Researcher
                </Badge>
              </div>
              <p className="text-xs font-medium text-muted">
                variant=&quot;researcher&quot;
              </p>
            </div>
          </Card>
        </section>

        {/* 5. Avatars */}
        <section id="avatars" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="05 · IDENTITY"
            heading="Avatars"
            description="Initials are extracted from the person's full name and paired with a deterministic, high-contrast tint."
          />

          <Card className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="space-y-4 p-6 lg:col-span-5">
              <p className="text-sm font-semibold text-ink">
                Size Scale (sm 32px · md 40px · lg 64px)
              </p>
              <div className="flex flex-wrap items-end gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Avatar name="Student Researcher" size="sm" />
                  <span className="text-xs font-medium text-muted">sm</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Avatar name="Student Researcher" size="md" />
                  <span className="text-xs font-medium text-muted">md</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Avatar name="Student Researcher" size="lg" />
                  <span className="text-xs font-medium text-muted">lg</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-6 lg:col-span-7">
              <p className="text-sm font-semibold text-ink">
                Deterministic Name Hashing
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {AVATAR_SAMPLES.map((person) => (
                  <div key={person} className="flex min-w-0 items-center gap-3">
                    <Avatar name={person} size="md" />
                    <span className="truncate text-sm text-ink">{person}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </section>

        {/* 6. Cards */}
        <section id="cards" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="06 · SURFACES"
            heading="White and Lavender cards"
            description="Cards rely on 1px hairline borders and 12px radius instead of drop shadows."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card variant="white" className="space-y-2 p-6">
              <p className="text-xs font-medium text-spark">
                Card variant=&quot;white&quot;
              </p>
              <h3 className="text-lg font-semibold text-ink">
                Primary White Surface
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Background #FFFFFF with a 1px #E3E5E8 border and 12px corner
                radius. Used for primary content blocks, forms, and profile
                entries.
              </p>
            </Card>

            <Card variant="lavender" className="space-y-2 p-6">
              <p className="text-xs font-medium text-deep">
                Card variant=&quot;lavender&quot;
              </p>
              <h3 className="text-lg font-semibold text-ink">
                Secondary Lavender Surface
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Background #F4F2FF with a subtle 1px Lilac border and 12px
                radius. Used sparingly for mentorship sidebars and featured
                callouts.
              </p>
            </Card>
          </div>
        </section>

        {/* 7. Inputs & Textarea */}
        <section id="forms" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="07 · FORM CONTROLS"
            heading="Inputs and textarea"
            description="Form controls use an 8px radius, 1px #E3E5E8 border, and high-visibility Spark (#5C1FD0) focus states. Controls below are static visual references."
          />

          <Card className="p-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="sg-full-name"
                  className="block text-sm font-medium text-ink"
                >
                  Student full name
                </label>
                <input
                  id="sg-full-name"
                  type="text"
                  placeholder="e.g. Student Name"
                  className="h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark"
                />
                <p className="text-xs text-muted">
                  8px radius · 1px border · Spark focus ring
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sg-academic-email"
                  className="block text-sm font-medium text-ink"
                >
                  Email address
                </label>
                <input
                  id="sg-academic-email"
                  type="email"
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-input border border-border bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark"
                />
                <p className="text-xs text-muted">
                  Static form control reference (preview only)
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label
                  htmlFor="sg-research-question"
                  className="block text-sm font-medium text-ink"
                >
                  Primary research question
                </label>
                <textarea
                  id="sg-research-question"
                  rows={4}
                  placeholder="Describe the central question or technical problem you are investigating..."
                  className="w-full rounded-input border border-border bg-white px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-spark focus:outline-none focus:ring-2 focus:ring-spark/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark"
                />
              </div>
            </div>
          </Card>
        </section>

        {/* 8. Borders & Spacing */}
        <section id="spacing" className="space-y-6 py-12">
          <SectionHeading
            eyebrow="08 · GEOMETRY"
            heading="Borders, radii, and 8px spacing grid"
            description="Layout geometry uses multiples of 8px alongside thin 1px structural borders."
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="space-y-4 p-6 lg:col-span-5">
              <h3 className="text-sm font-semibold text-ink">
                Radii &amp; 1px Borders
              </h3>
              <div className="space-y-4">
                <div className="rounded-input border border-border bg-chalk p-4">
                  <p className="text-sm font-medium text-ink">
                    Input radius · 8px
                  </p>
                  <p className="text-xs text-muted">
                    rounded-input · border border-border
                  </p>
                </div>
                <div className="rounded-card border border-border bg-white p-4">
                  <p className="text-sm font-medium text-ink">
                    Card radius · 12px
                  </p>
                  <p className="text-xs text-muted">
                    rounded-card · border border-border
                  </p>
                </div>
              </div>
            </Card>

            <Card className="space-y-4 p-6 lg:col-span-7">
              <h3 className="text-sm font-semibold text-ink">
                8px Spacing Scale
              </h3>
              <div className="divide-y divide-border">
                {SPACING_TOKENS.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-12 items-center gap-4 py-2.5 text-xs"
                  >
                    <span className="col-span-3 font-medium tabular-nums text-ink">
                      {item.label}
                    </span>
                    <div className="col-span-4">
                      <div
                        aria-hidden="true"
                        className={`h-3 rounded-sm bg-spark ${item.className}`}
                      />
                    </div>
                    <span className="col-span-5 text-right text-muted">
                      {item.tailwind}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* 9. Responsive Layout */}
        <section id="responsive" className="space-y-6 pt-12">
          <SectionHeading
            eyebrow="09 · GRID"
            heading="Responsive layout"
            description="Content sits inside a centered 1120px container (max-w-container) with mobile-first grids expanding at sm (640px) and lg (1024px) breakpoints."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((slot) => (
              <Card key={slot} className="p-4">
                <p className="text-xs font-medium text-spark">Column 0{slot}</p>
                <p className="mt-1 text-sm font-medium text-ink">
                  1 col → 2 col → 4 col
                </p>
                <p className="mt-1 text-xs text-muted">
                  grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
                </p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

