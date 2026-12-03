import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  eyebrow?: string;
  heading: string;
  description?: string;
  headingId?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

const HEADING_CLASSES = {
  h1: "text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-[1.15]",
  h2: "text-2xl sm:text-3xl font-semibold tracking-tight text-ink leading-[1.2]",
  h3: "text-xl font-semibold tracking-tight text-ink leading-[1.25]",
};

export function SectionHeading({
  eyebrow,
  heading,
  description,
  headingId,
  as = "h2",
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;

  return (
    <div className={cn("space-y-2", className)}>
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-spark">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag id={headingId} className={HEADING_CLASSES[as]}>
        {heading}
      </HeadingTag>
      {description ? (
        <p className="max-w-2xl pt-1 text-base leading-relaxed text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
