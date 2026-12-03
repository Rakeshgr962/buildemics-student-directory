import Link from "next/link";
import { ResearcherBadge } from "@/components/directory/researcher-badge";
import { Avatar } from "@/components/ui/avatar";
import type { PublicDirectoryCard } from "@/lib/directory/types";

interface StudentCardProps {
  student: PublicDirectoryCard;
}

export function StudentCard({ student }: StudentCardProps) {
  const displayName = student.name ?? "Student Researcher";
  const affiliation = [student.grade, student.school]
    .filter((item): item is string => Boolean(item))
    .join(" · ");

  const firstTopic = student.researchTopics[0] ?? null;
  const visibleSkills = student.skills.slice(0, 3);
  const extraSkillsCount = Math.max(
    0,
    student.skills.length - visibleSkills.length
  );

  return (
    <Link
      href={`/students/${encodeURIComponent(student.slug)}`}
      className="group flex h-full flex-col justify-between rounded-card border border-border bg-white p-6 transition-colors hover:border-spark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar name={displayName} size="md" />
            <div className="min-w-0 space-y-0.5">
              <h2 className="truncate text-base font-semibold tracking-tight text-ink">
                {displayName}
              </h2>
              {affiliation ? (
                <p className="truncate text-xs text-muted">{affiliation}</p>
              ) : null}
            </div>
          </div>

          {student.isResearcher ? (
            <ResearcherBadge className="shrink-0" />
          ) : null}
        </div>

        {student.headline ? (
          <p className="line-clamp-2 text-sm font-medium leading-snug text-ink">
            {student.headline}
          </p>
        ) : null}

        {firstTopic ? (
          <p className="truncate text-xs text-muted">
            <span className="font-medium text-ink">Research:</span>{" "}
            {firstTopic}
          </p>
        ) : null}
      </div>

      {visibleSkills.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-1.5 pt-2">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center rounded-input bg-chalk px-2.5 py-1 text-xs text-ink"
            >
              {skill}
            </span>
          ))}
          {extraSkillsCount > 0 ? (
            <span className="inline-flex items-center px-1.5 py-1 text-xs font-medium text-muted">
              +{extraSkillsCount}
            </span>
          ) : null}
        </div>
      ) : null}
    </Link>
  );
}
