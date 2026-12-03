import Link from "next/link";
import { ArrowRight, BookOpen, FolderGit2 } from "lucide-react";
import { ResearcherBadge } from "@/components/directory/researcher-badge";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { PublicDirectoryCard } from "@/lib/directory/types";

interface StudentCardProps {
  student: PublicDirectoryCard;
}

export function StudentCard({ student }: StudentCardProps) {
  const displayName = student.name ?? "Student Researcher";
  const affiliation = [student.school, student.grade]
    .filter((item): item is string => Boolean(item))
    .join(" · ");

  const visibleTopics = student.researchTopics.slice(0, 3);
  const extraTopicsCount = Math.max(
    0,
    student.researchTopics.length - visibleTopics.length
  );

  const visibleSkills = student.skills.slice(0, 4);
  const extraSkillsCount = Math.max(
    0,
    student.skills.length - visibleSkills.length
  );

  return (
    <Card className="flex h-full flex-col justify-between p-6 transition-colors hover:border-lilac">
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          <Avatar name={displayName} size="md" />
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="truncate text-base font-semibold tracking-tight text-ink">
              <Link
                href={`/students/${encodeURIComponent(student.slug)}`}
                className="rounded-input hover:text-deep"
              >
                {displayName}
              </Link>
            </h2>
            {affiliation ? (
              <p className="truncate text-xs text-muted">{affiliation}</p>
            ) : null}
            {student.isResearcher ? (
              <div className="pt-1">
                <ResearcherBadge />
              </div>
            ) : null}
          </div>
        </div>

        {student.headline ? (
          <p className="text-sm font-medium leading-snug text-ink">
            {student.headline}
          </p>
        ) : null}

        {student.summary ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted">
            {student.summary}
          </p>
        ) : null}

        {visibleTopics.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Research focus
            </p>
            <div className="flex flex-wrap gap-1.5">
              {visibleTopics.map((topic, index) => (
                <Badge key={`${topic}-${index}`}>{topic}</Badge>
              ))}
              {extraTopicsCount > 0 ? (
                <span className="inline-flex items-center px-1.5 py-0.5 text-xs text-muted">
                  +{extraTopicsCount} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {visibleSkills.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center rounded-input border border-border bg-chalk px-2.5 py-0.5 text-xs text-ink"
              >
                {skill}
              </span>
            ))}
            {extraSkillsCount > 0 ? (
              <span className="inline-flex items-center px-1.5 py-0.5 text-xs text-muted">
                +{extraSkillsCount}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-muted">
          {student.researchCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-spark" aria-hidden="true" />
              {student.researchCount}{" "}
              {student.researchCount === 1 ? "topic" : "topics"}
            </span>
          ) : null}
          {student.projectsCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <FolderGit2
                className="h-3.5 w-3.5 text-spark"
                aria-hidden="true"
              />
              {student.projectsCount}{" "}
              {student.projectsCount === 1 ? "project" : "projects"}
            </span>
          ) : null}
        </div>

        <Link
          href={`/students/${encodeURIComponent(student.slug)}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-input font-medium text-deep transition-colors hover:text-spark"
        >
          View profile
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}

